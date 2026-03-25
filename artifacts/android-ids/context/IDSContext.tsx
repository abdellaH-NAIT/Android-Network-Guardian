import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { THREAT_INTEL_DB, lookupIp, type ThreatEntry } from "@/data/threatIntelDB";

export type Severity = "low" | "medium" | "high" | "critical";

export type ThreatIntelMatch = {
  ip: string;
  category: string;
  description: string;
  riskScore: number;
  country: string;
  tags: string[];
};

export type AlertItem = {
  id: number;
  srcIp: string;
  dstIp: string;
  dstPort: number;
  protocol: string;
  reason: string;
  score: number;
  severity: Severity;
  timestamp: string;
  packetSize: number;
  threatIntel?: ThreatIntelMatch;
};

export type IDSStats = {
  packetsProcessed: number;
  alertsGenerated: number;
  packetsPerSecond: number;
  alertsPerSecond: number;
  lastPacketTime: string;
  isRunning: boolean;
  uptime: number;
  threatIntelHits: number;
};

export type ThreatIntelEntry = ThreatEntry & { hitCount: number; lastSeen: string };

type IDSContextType = {
  alerts: AlertItem[];
  stats: IDSStats;
  isEngineRunning: boolean;
  threatIntelList: ThreatIntelEntry[];
  threatIntelStats: { totalEntries: number; totalHits: number; categoryCounts: Record<string, number> };
  startEngine: () => void;
  stopEngine: () => void;
  clearAlerts: () => void;
  removeAlert: (id: number) => void;
};

const defaultStats: IDSStats = {
  packetsProcessed: 0,
  alertsGenerated: 0,
  packetsPerSecond: 0,
  alertsPerSecond: 0,
  lastPacketTime: new Date().toISOString(),
  isRunning: false,
  uptime: 0,
  threatIntelHits: 0,
};

const IDSContext = createContext<IDSContextType | null>(null);

const PROTOCOLS = ["TCP", "UDP", "ICMP", "DNS", "HTTP", "TLS", "SSH"];
const REASONS = [
  "Port scan detected",
  "SYN flood attempt",
  "DNS exfiltration",
  "Unusual TLS fingerprint",
  "High frequency connection",
  "Blacklisted IP",
  "ARP spoofing",
  "Brute force attempt",
  "Data exfiltration",
  "Malformed packet",
];

const THREAT_IPS = THREAT_INTEL_DB.map((e) => e.ip);

function randomIp() {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

function randomThreatIp(): string {
  return THREAT_IPS[Math.floor(Math.random() * THREAT_IPS.length)];
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function scoreToSeverity(score: number): Severity {
  if (score >= 0.9) return "critical";
  if (score >= 0.7) return "high";
  if (score >= 0.5) return "medium";
  return "low";
}

function buildThreatIntelHitCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const e of THREAT_INTEL_DB) {
    counts[e.ip] = 0;
  }
  return counts;
}

let alertIdCounter = Date.now();

export function IDSProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [stats, setStats] = useState<IDSStats>(defaultStats);
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const [threatHitCounts, setThreatHitCounts] = useState<Record<string, number>>(buildThreatIntelHitCounts);
  const engineRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const threatHitCountsRef = useRef(threatHitCounts);
  threatHitCountsRef.current = threatHitCounts;

  useEffect(() => {
    AsyncStorage.getItem("ids_alerts").then((raw) => {
      if (raw) {
        try { setAlerts(JSON.parse(raw)); } catch {}
      }
    });
    AsyncStorage.getItem("ids_running").then((raw) => {
      if (raw === "true") startEngine();
    });
    AsyncStorage.getItem("ids_threat_hits").then((raw) => {
      if (raw) {
        try { setThreatHitCounts(JSON.parse(raw)); } catch {}
      }
    });
  }, []);

  const saveAlerts = useCallback((a: AlertItem[]) => {
    AsyncStorage.setItem("ids_alerts", JSON.stringify(a.slice(0, 500)));
  }, []);

  const saveThreatHits = useCallback((counts: Record<string, number>) => {
    AsyncStorage.setItem("ids_threat_hits", JSON.stringify(counts));
  }, []);

  const startEngine = useCallback(() => {
    if (engineRef.current) return;
    setIsEngineRunning(true);
    AsyncStorage.setItem("ids_running", "true");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    engineRef.current = setInterval(() => {
      const packetsThisTick = randomInt(5, 30);
      const shouldAlert = Math.random() < 0.25;
      const shouldUseThreatIp = Math.random() < 0.30;

      let newAlerts: AlertItem[] = [];

      if (shouldAlert) {
        const useThreatIp = shouldUseThreatIp;
        const srcIp = useThreatIp ? randomThreatIp() : randomIp();
        const dstIp = randomIp();

        const threatMatch = lookupIp(srcIp);

        let baseScore = Math.random() * 0.6 + 0.4;
        let reason = REASONS[randomInt(0, REASONS.length - 1)];

        if (threatMatch) {
          baseScore = Math.min(1.0, threatMatch.riskScore / 100 + Math.random() * 0.1);
          reason = `Threat Intel Match: ${threatMatch.category}`;
        }

        const score = parseFloat(baseScore.toFixed(2));

        const alert: AlertItem = {
          id: ++alertIdCounter,
          srcIp,
          dstIp,
          dstPort: randomInt(1, 65535),
          protocol: PROTOCOLS[randomInt(0, PROTOCOLS.length - 1)],
          reason,
          score,
          severity: scoreToSeverity(score),
          timestamp: new Date().toISOString(),
          packetSize: randomInt(64, 1500),
          threatIntel: threatMatch
            ? {
                ip: threatMatch.ip,
                category: threatMatch.category,
                description: threatMatch.description,
                riskScore: threatMatch.riskScore,
                country: threatMatch.country,
                tags: threatMatch.tags,
              }
            : undefined,
        };
        newAlerts = [alert];

        if (threatMatch) {
          setThreatHitCounts((prev) => {
            const next = { ...prev, [srcIp]: (prev[srcIp] ?? 0) + 1 };
            saveThreatHits(next);
            return next;
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } else if (score >= 0.7) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
      }

      setAlerts((prev) => {
        const merged = [...newAlerts, ...prev].slice(0, 500);
        saveAlerts(merged);
        return merged;
      });

      setStats((prev) => {
        const hits = newAlerts.filter((a) => a.threatIntel).length;
        return {
          packetsProcessed: prev.packetsProcessed + packetsThisTick,
          alertsGenerated: prev.alertsGenerated + newAlerts.length,
          packetsPerSecond: packetsThisTick,
          alertsPerSecond: newAlerts.length,
          lastPacketTime: new Date().toISOString(),
          isRunning: true,
          uptime: prev.uptime + 1,
          threatIntelHits: prev.threatIntelHits + hits,
        };
      });
    }, 1000);
  }, [saveAlerts, saveThreatHits]);

  const stopEngine = useCallback(() => {
    if (engineRef.current) {
      clearInterval(engineRef.current);
      engineRef.current = null;
    }
    setIsEngineRunning(false);
    AsyncStorage.setItem("ids_running", "false");
    setStats((prev) => ({ ...prev, isRunning: false, packetsPerSecond: 0, alertsPerSecond: 0 }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    saveAlerts([]);
    setStats((prev) => ({ ...prev, alertsGenerated: 0, threatIntelHits: 0 }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [saveAlerts]);

  const removeAlert = useCallback((id: number) => {
    setAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveAlerts(next);
      return next;
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [saveAlerts]);

  useEffect(() => {
    return () => { if (engineRef.current) clearInterval(engineRef.current); };
  }, []);

  const threatIntelList: ThreatIntelEntry[] = THREAT_INTEL_DB.map((e) => ({
    ...e,
    hitCount: threatHitCounts[e.ip] ?? 0,
    lastSeen: new Date().toISOString(),
  })).sort((a, b) => b.riskScore - a.riskScore);

  const categoryCounts: Record<string, number> = {};
  for (const e of threatIntelList) {
    categoryCounts[e.category] = (categoryCounts[e.category] ?? 0) + 1;
  }
  const totalHits = Object.values(threatHitCounts).reduce((s, v) => s + v, 0);

  const threatIntelStats = {
    totalEntries: THREAT_INTEL_DB.length,
    totalHits,
    categoryCounts,
  };

  return (
    <IDSContext.Provider
      value={{
        alerts,
        stats,
        isEngineRunning,
        threatIntelList,
        threatIntelStats,
        startEngine,
        stopEngine,
        clearAlerts,
        removeAlert,
      }}
    >
      {children}
    </IDSContext.Provider>
  );
}

export function useIDS() {
  const ctx = useContext(IDSContext);
  if (!ctx) throw new Error("useIDS must be used within IDSProvider");
  return ctx;
}

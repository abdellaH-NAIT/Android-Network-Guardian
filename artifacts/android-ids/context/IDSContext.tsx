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

export type Severity = "low" | "medium" | "high" | "critical";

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
};

export type IDSStats = {
  packetsProcessed: number;
  alertsGenerated: number;
  packetsPerSecond: number;
  alertsPerSecond: number;
  lastPacketTime: string;
  isRunning: boolean;
  uptime: number;
};

type IDSContextType = {
  alerts: AlertItem[];
  stats: IDSStats;
  isEngineRunning: boolean;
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

function randomIp() {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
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

let alertIdCounter = Date.now();

export function IDSProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [stats, setStats] = useState<IDSStats>(defaultStats);
  const [isEngineRunning, setIsEngineRunning] = useState(false);
  const engineRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  useEffect(() => {
    AsyncStorage.getItem("ids_alerts").then((raw) => {
      if (raw) {
        try {
          setAlerts(JSON.parse(raw));
        } catch {}
      }
    });
    AsyncStorage.getItem("ids_running").then((raw) => {
      if (raw === "true") startEngine();
    });
  }, []);

  const saveAlerts = useCallback((a: AlertItem[]) => {
    AsyncStorage.setItem("ids_alerts", JSON.stringify(a.slice(0, 500)));
  }, []);

  const startEngine = useCallback(() => {
    if (engineRef.current) return;
    setIsEngineRunning(true);
    AsyncStorage.setItem("ids_running", "true");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    engineRef.current = setInterval(() => {
      const prev = statsRef.current;
      const packetsThisTick = randomInt(5, 30);
      const shouldAlert = Math.random() < 0.25;

      let newAlerts: AlertItem[] = [];

      if (shouldAlert) {
        const score = Math.random() * 0.6 + 0.4;
        const alert: AlertItem = {
          id: ++alertIdCounter,
          srcIp: randomIp(),
          dstIp: randomIp(),
          dstPort: randomInt(1, 65535),
          protocol: PROTOCOLS[randomInt(0, PROTOCOLS.length - 1)],
          reason: REASONS[randomInt(0, REASONS.length - 1)],
          score: parseFloat(score.toFixed(2)),
          severity: scoreToSeverity(score),
          timestamp: new Date().toISOString(),
          packetSize: randomInt(64, 1500),
        };
        newAlerts = [alert];

        if (score >= 0.7) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
      }

      setAlerts((prev) => {
        const merged = [...newAlerts, ...prev].slice(0, 500);
        saveAlerts(merged);
        return merged;
      });

      setStats((prev) => ({
        packetsProcessed: prev.packetsProcessed + packetsThisTick,
        alertsGenerated: prev.alertsGenerated + newAlerts.length,
        packetsPerSecond: packetsThisTick,
        alertsPerSecond: newAlerts.length,
        lastPacketTime: new Date().toISOString(),
        isRunning: true,
        uptime: prev.uptime + 1,
      }));
    }, 1000);
  }, [saveAlerts]);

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
    setStats((prev) => ({ ...prev, alertsGenerated: 0 }));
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
    return () => {
      if (engineRef.current) clearInterval(engineRef.current);
    };
  }, []);

  return (
    <IDSContext.Provider
      value={{ alerts, stats, isEngineRunning, startEngine, stopEngine, clearAlerts, removeAlert }}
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

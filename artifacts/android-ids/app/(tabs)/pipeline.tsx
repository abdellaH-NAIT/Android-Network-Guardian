import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { useIDS } from "@/context/IDSContext";
import { PulseIndicator } from "@/components/ui/PulseIndicator";
import { useTheme } from "@/hooks/useTheme";

type PipelineStage = {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  status: "active" | "idle" | "standby";
};

export default function PipelineScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { isEngineRunning, stats } = useIDS();
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const stages: PipelineStage[] = [
    {
      id: "vpn",
      name: "VPN Interface",
      description: "Foreground VPN service routes all network traffic through a TUN interface for inspection.",
      icon: <Ionicons name="shield" size={18} color={theme.accent} />,
      color: theme.accent,
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "capture",
      name: "Packet Capture Loop",
      description: "Raw packets are read from the TUN file descriptor at up to 32KB per frame.",
      icon: <MaterialCommunityIcons name="package-variant" size={18} color={theme.info} />,
      color: theme.info,
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "parser",
      name: "Packet Parser",
      description: "Decodes IPv4/IPv6 headers, extracts source IP, destination IP, port, and protocol.",
      icon: <Feather name="code" size={18} color="#A78BFA" />,
      color: "#A78BFA",
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "features",
      name: "Feature Extraction",
      description: "Builds a normalized feature vector: packet size, port entropy, connection frequency.",
      icon: <MaterialCommunityIcons name="vector-arrange-below" size={18} color="#34D399" />,
      color: "#34D399",
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "ml",
      name: "TFLite ML Model",
      description: "On-device anomaly scoring using a lightweight TensorFlow Lite binary classification model.",
      icon: <MaterialCommunityIcons name="brain" size={18} color="#FBBF24" />,
      color: "#FBBF24",
      status: isEngineRunning ? "active" : "standby",
    },
    {
      id: "rules",
      name: "Rule Engine",
      description: "Applies signature-based rules: known bad IPs, port ranges, protocol anomalies.",
      icon: <Ionicons name="list" size={18} color="#F87171" />,
      color: "#F87171",
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "correlation",
      name: "Correlation Engine",
      description: "Tracks behavior over a 10-second sliding window. Detects port scans, DDoS patterns, and connection floods.",
      icon: <MaterialCommunityIcons name="graph" size={18} color="#60A5FA" />,
      color: "#60A5FA",
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "storage",
      name: "Alert Storage",
      description: "Persists alerts to PostgreSQL via Drizzle ORM with Room-style reactive queries.",
      icon: <MaterialCommunityIcons name="database" size={18} color="#F472B6" />,
      color: "#F472B6",
      status: isEngineRunning ? "active" : "idle",
    },
    {
      id: "notify",
      name: "Notification & UI",
      description: "Foreground notification keeps the service alive. Real-time alerts flow to the monitoring UI.",
      icon: <Ionicons name="notifications" size={18} color={theme.warning} />,
      color: theme.warning,
      status: isEngineRunning ? "active" : "idle",
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Detection Pipeline</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {stats.packetsProcessed.toLocaleString()} packets analyzed
            </Text>
          </View>
          <PulseIndicator active={isEngineRunning} size={8} />
        </View>

        {/* Architecture note */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: theme.accentFaint,
              borderColor: theme.accent,
            },
          ]}
        >
          <Ionicons name="information-circle" size={16} color={theme.accent} />
          <Text style={[styles.infoText, { color: theme.accent }]}>
            Full packet inspection pipeline — VPN → Parse → Extract → Score → Correlate → Alert
          </Text>
        </View>

        {/* Pipeline Stages */}
        {stages.map((stage, index) => (
          <View key={stage.id}>
            <View
              style={[
                styles.stageCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <View style={styles.stageHeader}>
                <View style={[styles.iconWrap, { backgroundColor: `${stage.color}20` }]}>
                  {stage.icon}
                </View>
                <View style={styles.stageMeta}>
                  <Text style={[styles.stageName, { color: theme.text }]}>{stage.name}</Text>
                  <View style={styles.statusRow}>
                    <PulseIndicator
                      active={stage.status === "active"}
                      color={
                        stage.status === "active"
                          ? stage.color
                          : stage.status === "standby"
                          ? theme.warning
                          : theme.textMuted
                      }
                      size={5}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            stage.status === "active"
                              ? stage.color
                              : stage.status === "standby"
                              ? theme.warning
                              : theme.textMuted,
                        },
                      ]}
                    >
                      {stage.status === "active"
                        ? "RUNNING"
                        : stage.status === "standby"
                        ? "STANDBY"
                        : "IDLE"}
                    </Text>
                  </View>
                </View>
              </View>
              <Text style={[styles.stageDesc, { color: theme.textSecondary }]}>
                {stage.description}
              </Text>
            </View>

            {/* Connector arrow */}
            {index < stages.length - 1 && (
              <View style={styles.connector}>
                <View style={[styles.connectorLine, { backgroundColor: theme.surfaceBorder }]} />
                <Ionicons name="chevron-down" size={12} color={theme.textMuted} />
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    gap: 0,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  infoCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
    lineHeight: 18,
  },
  stageCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  stageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  stageMeta: {
    flex: 1,
    gap: 4,
  },
  stageName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  stageDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  connector: {
    alignItems: "center",
    gap: 0,
    paddingVertical: 4,
  },
  connectorLine: {
    width: 1,
    height: 8,
  },
});

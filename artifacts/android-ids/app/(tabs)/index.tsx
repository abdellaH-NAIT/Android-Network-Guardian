import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useIDS } from "@/context/IDSContext";
import { MetricCard } from "@/components/ui/MetricCard";
import { PulseIndicator } from "@/components/ui/PulseIndicator";
import { AlertCard } from "@/components/AlertCard";
import { LiveGraph } from "@/components/LiveGraph";
import { useTheme } from "@/hooks/useTheme";

export default function MonitorScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { alerts, stats, isEngineRunning, startEngine, stopEngine, threatIntelStats } = useIDS();
  const recentAlerts = alerts.slice(0, 3);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.appTitle, { color: theme.text }]}>AndroidIDS</Text>
            <Text style={[styles.appSubtitle, { color: theme.textSecondary }]}>
              Network Intrusion Detection
            </Text>
          </View>
          <PulseIndicator active={isEngineRunning} size={8} />
        </View>

        {/* Status Banner */}
        <View
          style={[
            styles.statusBanner,
            {
              backgroundColor: isEngineRunning
                ? theme.accentFaint
                : "rgba(100,100,120,0.12)",
              borderColor: isEngineRunning
                ? theme.accent
                : theme.surfaceBorder,
            },
          ]}
        >
          <View style={styles.statusLeft}>
            <Ionicons
              name={isEngineRunning ? "shield-checkmark" : "shield-outline"}
              size={20}
              color={isEngineRunning ? theme.accent : theme.textSecondary}
            />
            <View>
              <Text
                style={[
                  styles.statusTitle,
                  { color: isEngineRunning ? theme.accent : theme.textSecondary },
                ]}
              >
                {isEngineRunning ? "VPN Active — Monitoring" : "VPN Inactive"}
              </Text>
              <Text style={[styles.statusSub, { color: theme.textMuted }]}>
                {isEngineRunning
                  ? `Uptime: ${stats.uptime}s`
                  : "Tap START to begin packet capture"}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={isEngineRunning ? stopEngine : startEngine}
            style={[
              styles.toggleBtn,
              {
                backgroundColor: isEngineRunning ? theme.dangerFaint : theme.accentFaint,
                borderColor: isEngineRunning ? theme.danger : theme.accent,
              },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                { color: isEngineRunning ? theme.danger : theme.accent },
              ]}
            >
              {isEngineRunning ? "STOP" : "START"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Metrics Row 1 */}
        <View style={styles.metricsRow}>
          <MetricCard
            label="Packets Captured"
            value={stats.packetsProcessed.toLocaleString()}
            color={theme.accent}
            icon={
              <MaterialCommunityIcons name="package-variant" size={16} color={theme.accent} />
            }
          />
          <MetricCard
            label="Alerts Triggered"
            value={stats.alertsGenerated}
            color={stats.alertsGenerated > 0 ? theme.warning : theme.textMuted}
            icon={
              <Ionicons
                name="warning"
                size={16}
                color={stats.alertsGenerated > 0 ? theme.warning : theme.textMuted}
              />
            }
          />
        </View>

        {/* Metrics Row 2 */}
        <View style={styles.metricsRow}>
          <MetricCard
            label="Packets/sec"
            value={stats.packetsPerSecond.toFixed(0)}
            unit="pkt/s"
            color={theme.info}
            icon={<Ionicons name="pulse" size={16} color={theme.info} />}
          />
          <MetricCard
            label="Alerts/sec"
            value={stats.alertsPerSecond.toFixed(1)}
            unit="alt/s"
            color={
              stats.alertsPerSecond > 0 ? theme.danger : theme.textMuted
            }
            icon={
              <Ionicons
                name="alert-circle"
                size={16}
                color={stats.alertsPerSecond > 0 ? theme.danger : theme.textMuted}
              />
            }
          />
        </View>

        {/* Metrics Row 3 — Threat Intel */}
        <View style={styles.metricsRow}>
          <MetricCard
            label="IOC Hits"
            value={stats.threatIntelHits}
            color={stats.threatIntelHits > 0 ? "#FF3B30" : theme.textMuted}
            icon={
              <MaterialCommunityIcons
                name="shield-alert"
                size={16}
                color={stats.threatIntelHits > 0 ? "#FF3B30" : theme.textMuted}
              />
            }
          />
          <MetricCard
            label="Intel Indicators"
            value={threatIntelStats.totalEntries}
            color={theme.accent}
            icon={
              <MaterialCommunityIcons name="database-alert" size={16} color={theme.accent} />
            }
          />
        </View>

        {/* Live Activity Graph */}
        <View
          style={[
            styles.graphCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <View style={styles.graphHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Live Activity
            </Text>
            <Text style={[styles.graphLegend, { color: theme.textMuted }]}>
              Packets/sec
            </Text>
          </View>
          <LiveGraph value={stats.packetsPerSecond} color={theme.accent} height={60} />
        </View>

        {/* Alert Graph */}
        <View
          style={[
            styles.graphCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <View style={styles.graphHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Alert Rate
            </Text>
            <Text style={[styles.graphLegend, { color: theme.textMuted }]}>
              Alerts/sec
            </Text>
          </View>
          <LiveGraph value={stats.alertsPerSecond} color={theme.danger} height={40} />
        </View>

        {/* Recent Alerts */}
        {recentAlerts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text, paddingHorizontal: 16 }]}>
              Recent Alerts
            </Text>
            {recentAlerts.map((a) => (
              <AlertCard key={a.id} alert={a} />
            ))}
          </View>
        )}

        {/* Empty State */}
        {!isEngineRunning && alerts.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="shield-outline" size={48} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
              No activity detected
            </Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              Start the VPN engine to begin monitoring your network traffic
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    gap: 12,
    paddingHorizontal: 0,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  appTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statusBanner: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  statusTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  statusSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  toggleBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 68,
    alignItems: "center",
  },
  toggleText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
  },
  graphCard: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  graphHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  graphLegend: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  section: {
    gap: 0,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 32,
    paddingTop: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});

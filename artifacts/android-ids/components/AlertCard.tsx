import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AlertItem } from "@/context/IDSContext";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useTheme } from "@/hooks/useTheme";

type AlertCardProps = {
  alert: AlertItem;
  onDismiss?: () => void;
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function AlertCard({ alert, onDismiss }: AlertCardProps) {
  const theme = useTheme();

  const borderColors: Record<string, string> = {
    critical: theme.danger,
    high: "#FF6B35",
    medium: theme.warning,
    low: theme.info,
  };

  const borderColor = borderColors[alert.severity] ?? theme.accent;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.surfaceBorder,
          borderLeftColor: borderColor,
        },
      ]}
    >
      <View style={styles.header}>
        <StatusBadge severity={alert.severity} />
        <View style={styles.headerRight}>
          <Text style={[styles.time, { color: theme.textMuted }]}>
            {formatTime(alert.timestamp)}
          </Text>
          {onDismiss && (
            <TouchableOpacity onPress={onDismiss} style={styles.dismiss} hitSlop={8}>
              <Ionicons name="close" size={14} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={[styles.reason, { color: theme.text }]}>{alert.reason}</Text>

      <View style={styles.row}>
        <View style={styles.ipBlock}>
          <Text style={[styles.label, { color: theme.textMuted }]}>SRC</Text>
          <Text style={[styles.ip, { color: theme.textSecondary }]}>{alert.srcIp}</Text>
        </View>
        <Ionicons name="arrow-forward" size={12} color={theme.textMuted} />
        <View style={styles.ipBlock}>
          <Text style={[styles.label, { color: theme.textMuted }]}>DST</Text>
          <Text style={[styles.ip, { color: theme.textSecondary }]}>
            {alert.dstIp}:{alert.dstPort}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
          <Text style={[styles.chipText, { color: theme.textSecondary }]}>{alert.protocol}</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
          <Text style={[styles.chipText, { color: theme.textSecondary }]}>{alert.packetSize}B</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.surfaceElevated }]}>
          <Text style={[styles.chipText, { color: theme.accent }]}>
            {(alert.score * 100).toFixed(0)}% confidence
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 14,
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  dismiss: {
    padding: 2,
  },
  reason: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ipBlock: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 9,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.8,
  },
  ip: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  chipText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});

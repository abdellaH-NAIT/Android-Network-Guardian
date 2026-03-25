import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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

const CATEGORY_COLORS: Record<string, string> = {
  "C2 Server": "#FF3B30",
  "Ransomware": "#FF2D55",
  "Botnet": "#FF6B35",
  "Phishing": "#FF9F0A",
  "Brute Force": "#FFD60A",
  "DDoS": "#BF5AF2",
  "Scanner": "#64D2FF",
  "Tor Exit Node": "#30D158",
  "Cryptominer": "#34C759",
};

export function AlertCard({ alert, onDismiss }: AlertCardProps) {
  const theme = useTheme();
  const isThreatIntel = !!alert.threatIntel;

  const borderColors: Record<string, string> = {
    critical: theme.danger,
    high: "#FF6B35",
    medium: theme.warning,
    low: theme.info,
  };

  const borderColor = isThreatIntel
    ? (CATEGORY_COLORS[alert.threatIntel!.category] ?? theme.danger)
    : (borderColors[alert.severity] ?? theme.accent);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isThreatIntel
            ? `${borderColor}14`
            : theme.surface,
          borderColor: isThreatIntel ? `${borderColor}40` : theme.surfaceBorder,
          borderLeftColor: borderColor,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <StatusBadge severity={alert.severity} />
          {isThreatIntel && (
            <View style={[styles.threatBadge, { backgroundColor: `${borderColor}25`, borderColor: `${borderColor}60` }]}>
              <MaterialCommunityIcons name="shield-alert" size={11} color={borderColor} />
              <Text style={[styles.threatBadgeText, { color: borderColor }]}>
                {alert.threatIntel!.category}
              </Text>
            </View>
          )}
        </View>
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

      <Text style={[styles.reason, { color: isThreatIntel ? borderColor : theme.text }]}>
        {alert.reason}
      </Text>

      {isThreatIntel && (
        <Text style={[styles.threatDesc, { color: theme.textSecondary }]} numberOfLines={2}>
          {alert.threatIntel!.description}
        </Text>
      )}

      <View style={styles.row}>
        <View style={styles.ipBlock}>
          <Text style={[styles.label, { color: theme.textMuted }]}>SRC</Text>
          <Text
            style={[
              styles.ip,
              {
                color: isThreatIntel ? borderColor : theme.textSecondary,
                fontFamily: isThreatIntel ? "Inter_600SemiBold" : "Inter_400Regular",
              },
            ]}
          >
            {alert.srcIp}
          </Text>
          {isThreatIntel && (
            <Text style={[styles.countryTag, { color: theme.textMuted }]}>
              {alert.threatIntel!.country}
            </Text>
          )}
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
          <Text style={[styles.chipText, { color: isThreatIntel ? borderColor : theme.accent }]}>
            {isThreatIntel
              ? `Risk ${alert.threatIntel!.riskScore}/100`
              : `${(alert.score * 100).toFixed(0)}% confidence`}
          </Text>
        </View>
        {isThreatIntel && alert.threatIntel!.tags.slice(0, 2).map((tag) => (
          <View key={tag} style={[styles.chip, { backgroundColor: `${borderColor}18` }]}>
            <Text style={[styles.chipText, { color: `${borderColor}CC` }]}>#{tag}</Text>
          </View>
        ))}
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
    flexWrap: "wrap",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  threatBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  threatBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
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
  threatDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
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
  countryTag: {
    fontSize: 10,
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

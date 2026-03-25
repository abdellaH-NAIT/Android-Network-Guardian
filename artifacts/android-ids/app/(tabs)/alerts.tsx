import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useIDS, Severity } from "@/context/IDSContext";
import { AlertCard } from "@/components/AlertCard";
import { useTheme } from "@/hooks/useTheme";

const SEVERITY_FILTERS: Array<{ label: string; value: Severity | "all" }> = [
  { label: "All", value: "all" },
  { label: "Critical", value: "critical" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

export default function AlertsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { alerts, removeAlert, clearAlerts } = useIDS();
  const [filter, setFilter] = useState<Severity | "all">("all");

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const filtered =
    filter === "all" ? alerts : alerts.filter((a) => a.severity === filter);

  const criticalCount = alerts.filter((a) => a.severity === "critical").length;
  const highCount = alerts.filter((a) => a.severity === "high").length;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 16, borderBottomColor: theme.surfaceBorder },
        ]}
      >
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Alerts</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {alerts.length} total ·{" "}
            <Text style={{ color: theme.danger }}>{criticalCount} critical</Text>
            {" · "}
            <Text style={{ color: "#FF6B35" }}>{highCount} high</Text>
          </Text>
        </View>
        {alerts.length > 0 && (
          <TouchableOpacity
            onPress={clearAlerts}
            style={[styles.clearBtn, { borderColor: theme.surfaceBorder }]}
          >
            <Ionicons name="trash-outline" size={14} color={theme.textSecondary} />
            <Text style={[styles.clearText, { color: theme.textSecondary }]}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Chips */}
      <View style={[styles.filterRow, { borderBottomColor: theme.surfaceBorder }]}>
        {SEVERITY_FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <TouchableOpacity
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? theme.accent : theme.surfaceElevated,
                  borderColor: active ? theme.accent : theme.surfaceBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? theme.background : theme.textSecondary },
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <AlertCard alert={item} onDismiss={() => removeAlert(item.id)} />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={48} color={theme.accent} />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
              {filter === "all" ? "No alerts yet" : `No ${filter} alerts`}
            </Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {filter === "all"
                ? "The IDS engine is watching. Threats will appear here."
                : "Try switching to a different severity filter."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottomWidth: 1,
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
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: {
    paddingTop: 12,
  },
  empty: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 32,
    paddingTop: 60,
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

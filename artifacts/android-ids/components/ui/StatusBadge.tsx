import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Severity } from "@/context/IDSContext";
import { useTheme } from "@/hooks/useTheme";

type StatusBadgeProps = {
  severity: Severity;
  label?: string;
  size?: "sm" | "md";
};

export function StatusBadge({ severity, label, size = "md" }: StatusBadgeProps) {
  const theme = useTheme();

  const config: Record<Severity, { color: string; bg: string; text: string }> = {
    critical: { color: theme.danger, bg: theme.dangerFaint, text: "CRITICAL" },
    high: { color: "#FF6B35", bg: "rgba(255,107,53,0.12)", text: "HIGH" },
    medium: { color: theme.warning, bg: theme.warningFaint, text: "MEDIUM" },
    low: { color: theme.info, bg: theme.infoFaint, text: "LOW" },
  };

  const c = config[severity];

  return (
    <View style={[styles.badge, { backgroundColor: c.bg }, size === "sm" && styles.sm]}>
      <View style={[styles.dot, { backgroundColor: c.color }]} />
      <Text style={[styles.text, { color: c.color }, size === "sm" && styles.textSm]}>
        {label ?? c.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  text: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  textSm: {
    fontSize: 9,
  },
});

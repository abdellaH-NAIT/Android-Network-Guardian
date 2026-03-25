import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useIDS } from "@/context/IDSContext";
import { useTheme } from "@/hooks/useTheme";

type SettingRowProps = {
  icon: React.ReactNode;
  label: string;
  description?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
};

function SettingRow({ icon, label, description, right, onPress, danger }: SettingRowProps) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: theme.surfaceBorder }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.rowIcon, { backgroundColor: danger ? theme.dangerFaint : theme.surfaceElevated }]}>
        {icon}
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: danger ? theme.danger : theme.text }]}>{label}</Text>
        {description && (
          <Text style={[styles.rowDesc, { color: theme.textMuted }]}>{description}</Text>
        )}
      </View>
      {right && <View style={styles.rowRight}>{right}</View>}
      {onPress && !right && (
        <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
      )}
    </TouchableOpacity>
  );
}

type SectionProps = {
  title: string;
  children: React.ReactNode;
};

function Section({ title, children }: SectionProps) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>{title}</Text>
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { alerts, stats, isEngineRunning, startEngine, stopEngine, clearAlerts } = useIDS();

  const [bootAutostart, setBootAutostart] = useState(true);
  const [mlEnabled, setMlEnabled] = useState(true);
  const [correlationEnabled, setCorrelationEnabled] = useState(true);
  const [alertsNotify, setAlertsNotify] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : 0;

  const toggle = (setter: (v: boolean) => void, value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter(!value);
  };

  const handleClearAlerts = () => {
    if (Platform.OS === "web") {
      clearAlerts();
      return;
    }
    Alert.alert("Clear All Alerts", "This will remove all alerts from storage.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: clearAlerts },
    ]);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>

        {/* Engine Status */}
        <Section title="VPN ENGINE">
          <SettingRow
            icon={
              <Ionicons
                name={isEngineRunning ? "shield-checkmark" : "shield-outline"}
                size={18}
                color={isEngineRunning ? theme.accent : theme.textSecondary}
              />
            }
            label={isEngineRunning ? "Engine Running" : "Engine Stopped"}
            description={
              isEngineRunning
                ? `${stats.uptime}s uptime · ${stats.packetsProcessed.toLocaleString()} packets`
                : "Tap to start monitoring"
            }
            right={
              <TouchableOpacity
                onPress={isEngineRunning ? stopEngine : startEngine}
                style={[
                  styles.engineBtn,
                  {
                    backgroundColor: isEngineRunning ? theme.dangerFaint : theme.accentFaint,
                    borderColor: isEngineRunning ? theme.danger : theme.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.engineBtnText,
                    { color: isEngineRunning ? theme.danger : theme.accent },
                  ]}
                >
                  {isEngineRunning ? "Stop" : "Start"}
                </Text>
              </TouchableOpacity>
            }
          />
          <SettingRow
            icon={<Ionicons name="power" size={18} color={theme.textSecondary} />}
            label="Auto-start on Boot"
            description="Start IDS engine automatically after device boot"
            right={
              <Switch
                value={bootAutostart}
                onValueChange={(v) => toggle(setBootAutostart, bootAutostart)}
                trackColor={{ false: theme.surfaceBorder, true: theme.accent }}
                thumbColor={theme.surface}
              />
            }
          />
        </Section>

        {/* Detection Modules */}
        <Section title="DETECTION MODULES">
          <SettingRow
            icon={<MaterialCommunityIcons name="brain" size={18} color="#FBBF24" />}
            label="TFLite ML Model"
            description="On-device machine learning anomaly detection"
            right={
              <Switch
                value={mlEnabled}
                onValueChange={(v) => toggle(setMlEnabled, mlEnabled)}
                trackColor={{ false: theme.surfaceBorder, true: "#FBBF24" }}
                thumbColor={theme.surface}
              />
            }
          />
          <SettingRow
            icon={<MaterialCommunityIcons name="graph" size={18} color="#60A5FA" />}
            label="Correlation Engine"
            description="Behavioral detection over 10-second sliding window"
            right={
              <Switch
                value={correlationEnabled}
                onValueChange={(v) => toggle(setCorrelationEnabled, correlationEnabled)}
                trackColor={{ false: theme.surfaceBorder, true: "#60A5FA" }}
                thumbColor={theme.surface}
              />
            }
          />
        </Section>

        {/* Notifications */}
        <Section title="NOTIFICATIONS">
          <SettingRow
            icon={<Ionicons name="notifications" size={18} color={theme.warning} />}
            label="Alert Notifications"
            description="Show system notifications for detected threats"
            right={
              <Switch
                value={alertsNotify}
                onValueChange={(v) => toggle(setAlertsNotify, alertsNotify)}
                trackColor={{ false: theme.surfaceBorder, true: theme.warning }}
                thumbColor={theme.surface}
              />
            }
          />
          <SettingRow
            icon={<Ionicons name="alert-circle" size={18} color={theme.danger} />}
            label="Critical Only"
            description="Only notify for critical and high severity alerts"
            right={
              <Switch
                value={criticalOnly}
                onValueChange={(v) => toggle(setCriticalOnly, criticalOnly)}
                trackColor={{ false: theme.surfaceBorder, true: theme.danger }}
                thumbColor={theme.surface}
              />
            }
          />
        </Section>

        {/* Stats */}
        <Section title="STATISTICS">
          <SettingRow
            icon={<MaterialCommunityIcons name="package-variant" size={18} color={theme.accent} />}
            label="Total Packets"
            right={
              <Text style={[styles.statVal, { color: theme.textSecondary }]}>
                {stats.packetsProcessed.toLocaleString()}
              </Text>
            }
          />
          <SettingRow
            icon={<Ionicons name="warning" size={18} color={theme.warning} />}
            label="Total Alerts"
            right={
              <Text style={[styles.statVal, { color: theme.textSecondary }]}>
                {stats.alertsGenerated}
              </Text>
            }
          />
          <SettingRow
            icon={<Ionicons name="shield" size={18} color={theme.info} />}
            label="Stored Alerts"
            right={
              <Text style={[styles.statVal, { color: theme.textSecondary }]}>
                {alerts.length}
              </Text>
            }
          />
        </Section>

        {/* Danger Zone */}
        <Section title="DATA">
          <SettingRow
            icon={<Ionicons name="trash" size={18} color={theme.danger} />}
            label="Clear All Alerts"
            description="Remove all stored alerts from the database"
            onPress={handleClearAlerts}
            danger
          />
        </Section>

        {/* About */}
        <Section title="ABOUT">
          <SettingRow
            icon={<Ionicons name="information-circle" size={18} color={theme.info} />}
            label="AndroidIDS"
            description="v1.0.0 · Production-grade mobile IDS prototype"
          />
          <SettingRow
            icon={<Feather name="layers" size={18} color={theme.textSecondary} />}
            label="Architecture"
            description="VPN → PacketParser → TFLite → RuleEngine → Correlation → DB"
          />
        </Section>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    gap: 8,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.8,
    paddingHorizontal: 4,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  rowDesc: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    lineHeight: 16,
  },
  rowRight: {
    alignItems: "flex-end",
  },
  engineBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  engineBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  statVal: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
});

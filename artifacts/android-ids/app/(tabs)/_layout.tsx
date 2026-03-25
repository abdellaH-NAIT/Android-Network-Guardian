import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, Badge, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { useIDS } from "@/context/IDSContext";

function NativeTabLayout() {
  const { alerts, threatIntelStats } = useIDS();
  const criticalCount = alerts.filter((a) => a.severity === "critical" || a.severity === "high").length;
  const threatHits = threatIntelStats.totalHits;

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "shield", selected: "shield.fill" }} />
        <Label>Monitor</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="alerts">
        <Icon sf={{ default: "exclamationmark.triangle", selected: "exclamationmark.triangle.fill" }} />
        <Label>Alerts</Label>
        {criticalCount > 0 && <Badge>{criticalCount}</Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="intel">
        <Icon sf={{ default: "shield.lefthalf.filled", selected: "shield.lefthalf.filled.badge.checkmark" }} />
        <Label>Intel</Label>
        {threatHits > 0 && <Badge>{threatHits}</Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pipeline">
        <Icon sf={{ default: "cpu", selected: "cpu.fill" }} />
        <Label>Pipeline</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon sf={{ default: "gearshape", selected: "gearshape.fill" }} />
        <Label>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const theme = useTheme();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";
  const { alerts, threatIntelStats } = useIDS();
  const criticalCount = alerts.filter((a) => a.severity === "critical" || a.severity === "high").length;
  const threatHits = threatIntelStats.totalHits;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.tabIconDefault,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : theme.surface,
          borderTopWidth: 0,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={90}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.surface }]} />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Monitor",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="shield.fill" tintColor={color} size={24} />
            ) : (
              <Ionicons name="shield" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: "Alerts",
          tabBarBadge: criticalCount > 0 ? criticalCount : undefined,
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="exclamationmark.triangle.fill" tintColor={color} size={24} />
            ) : (
              <Ionicons name="warning" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="intel"
        options={{
          title: "Intel",
          tabBarBadge: threatHits > 0 ? threatHits : undefined,
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="shield.lefthalf.filled" tintColor={color} size={24} />
            ) : (
              <MaterialCommunityIcons name="database-alert" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="pipeline"
        options={{
          title: "Pipeline",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="cpu" tintColor={color} size={24} />
            ) : (
              <MaterialCommunityIcons name="cpu-64-bit" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) =>
            isIOS ? (
              <SymbolView name="gearshape.fill" tintColor={color} size={24} />
            ) : (
              <Ionicons name="settings" size={22} color={color} />
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}

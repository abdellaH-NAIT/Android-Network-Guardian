import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useIDS } from "@/context/IDSContext";
import type { ThreatIntelEntry } from "@/context/IDSContext";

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

const CATEGORY_ICONS: Record<string, string> = {
  "C2 Server": "server-network",
  "Ransomware": "lock-alert",
  "Botnet": "robot-confused",
  "Phishing": "fish",
  "Brute Force": "hammer",
  "DDoS": "server-off",
  "Scanner": "magnify-scan",
  "Tor Exit Node": "eye-off",
  "Cryptominer": "bitcoin",
};

const ALL_CATEGORIES = [
  "All",
  "C2 Server",
  "Ransomware",
  "Botnet",
  "Phishing",
  "Brute Force",
  "DDoS",
  "Scanner",
  "Tor Exit Node",
  "Cryptominer",
];

function ThreatCard({ entry }: { entry: ThreatIntelEntry }) {
  const theme = useTheme();
  const color = CATEGORY_COLORS[entry.category] ?? theme.accent;
  const icon = CATEGORY_ICONS[entry.category] ?? "alert-circle";
  const isHit = entry.hitCount > 0;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isHit ? `${color}12` : theme.surface,
          borderColor: isHit ? `${color}35` : theme.surfaceBorder,
          borderLeftColor: color,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconBox, { backgroundColor: `${color}20` }]}>
          <MaterialCommunityIcons name={icon as any} size={18} color={color} />
        </View>
        <View style={styles.cardMeta}>
          <View style={styles.cardTitleRow}>
            <Text style={[styles.cardIp, { color: isHit ? color : theme.text }]}>
              {entry.ip}
            </Text>
            <View style={[styles.countryBadge, { backgroundColor: theme.surfaceElevated }]}>
              <Text style={[styles.countryText, { color: theme.textMuted }]}>{entry.country}</Text>
            </View>
            {isHit && (
              <View style={[styles.hitBadge, { backgroundColor: `${color}25` }]}>
                <Text style={[styles.hitText, { color }]}>{entry.hitCount} hit{entry.hitCount !== 1 ? "s" : ""}</Text>
              </View>
            )}
          </View>
          <View style={[styles.categoryRow]}>
            <Text style={[styles.categoryText, { color }]}>{entry.category}</Text>
            <View style={[styles.riskBar]}>
              <View
                style={[
                  styles.riskFill,
                  { width: `${entry.riskScore}%` as any, backgroundColor: color },
                ]}
              />
            </View>
            <Text style={[styles.riskScore, { color: theme.textMuted }]}>{entry.riskScore}</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
        {entry.description}
      </Text>

      <Text style={[styles.isp, { color: theme.textMuted }]}>
        {entry.isp}
      </Text>

      <View style={styles.tags}>
        {entry.tags.slice(0, 4).map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: `${color}15` }]}>
            <Text style={[styles.tagText, { color: `${color}CC` }]}>#{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function StatsHeader() {
  const theme = useTheme();
  const { threatIntelStats, alerts } = useIDS();
  const threatAlerts = alerts.filter((a) => a.threatIntel).length;

  return (
    <View style={[styles.statsRow, { backgroundColor: theme.surface, borderBottomColor: theme.surfaceBorder }]}>
      <View style={styles.statItem}>
        <Text style={[styles.statValue, { color: theme.accent }]}>
          {threatIntelStats.totalEntries}
        </Text>
        <Text style={[styles.statLabel, { color: theme.textMuted }]}>Indicators</Text>
      </View>
      <View style={[styles.statDivider, { backgroundColor: theme.surfaceBorder }]} />
      <View style={styles.statItem}>
        <Text style={[styles.statValue, { color: threatIntelStats.totalHits > 0 ? "#FF3B30" : theme.textSecondary }]}>
          {threatIntelStats.totalHits}
        </Text>
        <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total Hits</Text>
      </View>
      <View style={[styles.statDivider, { backgroundColor: theme.surfaceBorder }]} />
      <View style={styles.statItem}>
        <Text style={[styles.statValue, { color: threatAlerts > 0 ? "#FF6B35" : theme.textSecondary }]}>
          {threatAlerts}
        </Text>
        <Text style={[styles.statLabel, { color: theme.textMuted }]}>IOC Alerts</Text>
      </View>
      <View style={[styles.statDivider, { backgroundColor: theme.surfaceBorder }]} />
      <View style={styles.statItem}>
        <Text style={[styles.statValue, { color: theme.textSecondary }]}>
          {Object.keys(threatIntelStats.categoryCounts).length}
        </Text>
        <Text style={[styles.statLabel, { color: theme.textMuted }]}>Categories</Text>
      </View>
    </View>
  );
}

export default function IntelScreen() {
  const theme = useTheme();
  const { threatIntelList } = useIDS();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered = useMemo(() => {
    let list = threatIntelList;
    if (selectedCategory !== "All") {
      list = list.filter((e) => e.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.ip.includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.isp.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q) ||
          e.tags.some((t) => t.includes(q))
      );
    }
    return list;
  }, [threatIntelList, search, selectedCategory]);

  const hitEntries = useMemo(
    () => filtered.filter((e) => e.hitCount > 0).length,
    [filtered]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.titleRow}>
        <MaterialCommunityIcons name="database-alert" size={22} color={theme.accent} />
        <Text style={[styles.title, { color: theme.text }]}>Threat Intelligence</Text>
        {hitEntries > 0 && (
          <View style={[styles.liveBadge, { backgroundColor: "#FF3B3025", borderColor: "#FF3B3060" }]}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{hitEntries} ACTIVE</Text>
          </View>
        )}
      </View>

      <StatsHeader />

      <View style={[styles.searchBar, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
        <Ionicons name="search" size={16} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search IPs, categories, ISPs..."
          placeholderTextColor={theme.textMuted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={ALL_CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        keyExtractor={(item) => item}
        renderItem={({ item }) => {
          const isActive = selectedCategory === item;
          const color = CATEGORY_COLORS[item] ?? theme.accent;
          return (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                {
                  backgroundColor: isActive
                    ? item === "All" ? `${theme.accent}25` : `${color}25`
                    : theme.surface,
                  borderColor: isActive
                    ? item === "All" ? theme.accent : color
                    : theme.surfaceBorder,
                },
              ]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  {
                    color: isActive
                      ? item === "All" ? theme.accent : color
                      : theme.textMuted,
                    fontFamily: isActive ? "Inter_700Bold" : "Inter_400Regular",
                  },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.ip}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={[styles.countLabel, { color: theme.textMuted }]}>
            {filtered.length} indicator{filtered.length !== 1 ? "s" : ""}
            {hitEntries > 0 ? ` · ${hitEntries} matched` : ""}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="shield-search" size={40} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>No indicators found</Text>
          </View>
        }
        renderItem={({ item }) => <ThreatCard entry={item} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF3B30",
  },
  liveText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: "#FF3B30",
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 12,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  statItem: { alignItems: "center", flex: 1 },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 6,
    paddingBottom: 10,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 4,
  },
  categoryChipText: {
    fontSize: 12,
  },
  list: {
    paddingBottom: Platform.OS === "ios" ? 100 : 80,
  },
  countLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 14,
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  cardMeta: {
    flex: 1,
    gap: 4,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  cardIp: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  countryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  countryText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  hitBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hitText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    minWidth: 80,
  },
  riskBar: {
    flex: 1,
    height: 4,
    backgroundColor: "#FFFFFF15",
    borderRadius: 2,
    overflow: "hidden",
  },
  riskFill: {
    height: "100%",
    borderRadius: 2,
    opacity: 0.85,
  },
  riskScore: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    minWidth: 22,
    textAlign: "right",
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  isp: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  tagText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
});

import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, Search, PlusSquare, Film, User } from "lucide-react-native";

type TabId = "feed" | "search" | "create" | "reels" | "profile";

interface BottomTabBarProps {
  activeTab: TabId;
  onTabPress: (tab: TabId) => void;
}

const tabs: Array<{ id: TabId; icon: any }> = [
  { id: "feed", icon: Home },
  { id: "search", icon: Search },
  { id: "create", icon: PlusSquare },
  { id: "reels", icon: Film },
  { id: "profile", icon: User },
];

export default function BottomTabBar({
  activeTab,
  onTabPress,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeTab;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabButton}
            activeOpacity={0.7}
            onPress={() => onTabPress(tab.id)}
          >
            <Icon size={28} color={isActive ? "#6C47FF" : "#999"} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 0.5,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
  },
});

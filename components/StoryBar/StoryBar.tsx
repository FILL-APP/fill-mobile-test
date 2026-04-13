import { View, Text, FlatList, Image, StyleSheet } from "react-native";

const stories = [
  {
    id: "you",
    name: "Você",
    avatar: "https://i.pravatar.cc/120?u=you",
    isYou: true,
  },
  {
    id: "maria",
    name: "Maria Clara",
    avatar: "https://i.pravatar.cc/120?u=maria",
  },
  {
    id: "pedro",
    name: "Pedro Silva",
    avatar: "https://i.pravatar.cc/120?u=pedro",
  },
  { id: "ana", name: "Ana Beatriz", avatar: "https://i.pravatar.cc/120?u=ana" },
  {
    id: "joao",
    name: "João Pereira",
    avatar: "https://i.pravatar.cc/120?u=joao",
  },
  {
    id: "luiza",
    name: "Luiza Ferreira",
    avatar: "https://i.pravatar.cc/120?u=luiza",
  },
  {
    id: "carlos",
    name: "Carlos Alberto",
    avatar: "https://i.pravatar.cc/120?u=carlos",
  },
  {
    id: "bianca",
    name: "Bianca Gomes",
    avatar: "https://i.pravatar.cc/120?u=bianca",
  },
];

export default function StoryBar() {
  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={stories}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        renderItem={({ item: story }) => (
          <View style={styles.storyItem}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarBorder}>
                <Image source={{ uri: story.avatar }} style={styles.avatar} />
              </View>
              {story.isYou ? (
                <View style={styles.plusBadge}>
                  <Text style={styles.plusText}>+</Text>
                </View>
              ) : null}
            </View>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={styles.storyName}
            >
              {story.name}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingLeft: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingRight: 16,
    alignItems: "center",
  },
  storyItem: {
    width: 72,
    marginRight: 12,
    alignItems: "center",
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#6C47FF",
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  plusBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#6C47FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  plusText: {
    color: "#fff",
    fontSize: 16,
    lineHeight: 18,
    fontWeight: "700",
  },
  storyName: {
    marginTop: 8,
    fontSize: 12,
    color: "#111",
    fontWeight: "600",
    width: "100%",
    textAlign: "center",
  },
});

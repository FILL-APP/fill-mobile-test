import React from "react";
import { FlatList } from "react-native";
import Avatar from "../avatar";
import { getStoryBarUsers } from "../mock/stories.mock";

export default function StoriesBar() {
  const stories = getStoryBarUsers();
  return (
    <FlatList
      data={stories}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Avatar name={item.name} image={item.avatar} />}
      horizontal
      showsHorizontalScrollIndicator={false}
    />
  );
}

import { PlusIcon } from 'lucide-react-native';
import {
  View,
  Text,
  Image,
  StyleSheet,
} from 'react-native';

export function StoryItem({ item }: { item: any }) {
  const isCurrentUser = item.id === 0;

  return (
    <View style={styles.storyItem}>
      <View>
        <Image source={{ uri: item.mediaUrl }} style={styles.storyImage} />
        {isCurrentUser && <PlusIcon style={styles.plusIcon} />}
      </View>
      <Text
        style={styles.storyUsername}
        ellipsizeMode="tail"
        numberOfLines={1}
      >{isCurrentUser ? 'Você' : item.profileUsername}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  storyItem: {
    width: 60,
    alignItems: 'center',
  },
  storyImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 4,
  },
  storyUsername: {
    fontSize: 12,
    textAlign: 'center',
  },
  plusIcon: {
    width: 16,
    height: 16,
    bottom: -2,
    right: -2,
    padding: 2,
    borderRadius: '50%',
    borderColor: '#000',
    position: 'absolute',
    backgroundColor: '#fff',
  },
});

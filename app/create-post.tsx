import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

type CreatePostInput = {
  caption: string;
  imageUri: string;
};

async function createPost(input: CreatePostInput): Promise<{ id: string }> {
  await new Promise((r) => setTimeout(r, 1200));
  console.log('[createPost] payload:', input);
  return { id: `post - ${Date.now()}` };
}

export default function CreatePostScreen() {
  const [caption, setCaption] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const publishDisabled = useMemo(() => !imageUri || submitting, [imageUri, submitting]);

  const handleCancel = useCallback(() => {
    if (submitting) return;
    router.replace('/feed');
  }, [submitting]);

  const handlePickImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita acesso à galeria para escolher uma imagem.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  }, [submitting]);

  const handlePublish = useCallback(async () => {
    if (!imageUri || submitting) return;

    setSubmitting(true);
    try {
      await createPost({
        caption: caption.trim(),
        imageUri,
      });
      router.replace('/feed');
    } catch {
      Alert.alert('Erro', 'Erro ao publicar post. Tente novamente!');
    } finally {
      setSubmitting(false);
    }
  }, [caption, imageUri, submitting]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} hitSlop={12} disabled={submitting}>
          <Text style={styles.btnText}>Cancelar</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Novo post</Text>

        <TouchableOpacity onPress={handlePublish} hitSlop={12} disabled={publishDisabled} style={styles.publishButton} >
          {submitting ? (
            <ActivityIndicator size="small" />
          ) : (
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/create-post')}>
              <Text style={styles.btnText}>Publicar</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Pressable style={styles.imagePicker} onPress={handlePickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderContent}>
              <Camera size={28} />
              <Text style={styles.placeholderText}>Selecionar imagem</Text>
            </View>
          )}
        </Pressable>

        <TextInput value={caption} onChangeText={setCaption} placeholder="Escreva uma legenda..." placeholderTextColor="#9a9a9a" multiline textAlignVertical="top" style={styles.captionInput} editable={!submitting} maxLength={2200} />
      </View>
    </SafeAreaView>
  );
}

const COLOR_PURPLE = '#6C47FF';
const COLOR_LIGHT_GRAY = '#e0e0e0';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLOR_LIGHT_GRAY,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLOR_PURPLE,
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLOR_PURPLE,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLOR_PURPLE
  },
  publishButton: {
    minWidth: 68,
    alignItems: 'flex-end',
  },
  content: {
    flex: 1,
    padding: 16,
    gap: 14,
  },
  imagePicker: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLOR_LIGHT_GRAY,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  placeholderContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  placeholderText: {
    fontSize: 14,
  },
  captionInput: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 20,
  }
});

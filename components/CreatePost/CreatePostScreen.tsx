import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Camera, X } from "lucide-react-native";
import BottomTabBar from "../../components/BottomTabBar/BottomTabBar";

const galleryImages = [
  "https://picsum.photos/seed/gallery-1/600/600",
  "https://picsum.photos/seed/gallery-2/600/600",
  "https://picsum.photos/seed/gallery-3/600/600",
  "https://picsum.photos/seed/gallery-4/600/600",
];

export async function createPost(post: {
  image: string;
  caption: string;
}): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  console.log("[createPost]", post);
}

export default function CreatePostScreen() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const canPublish = Boolean(imageUri);

  const handlePublish = useCallback(async () => {
    if (!imageUri) return;
    setLoading(true);
    try {
      await createPost({ image: imageUri, caption });
      router.back();
    } finally {
      setLoading(false);
    }
  }, [caption, imageUri, router]);

  const handleSelectImage = useCallback((uri: string) => {
    setImageUri(uri);
    setGalleryOpen(false);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Criar post</Text>
        <TouchableOpacity
          onPress={handlePublish}
          disabled={!canPublish || loading}
        >
          <Text
            style={[
              styles.publishText,
              (!canPublish || loading) && styles.publishDisabled,
            ]}
          >
            Publicar
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.imagePicker}
          activeOpacity={0.75}
          onPress={() => setGalleryOpen(true)}
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.selectedImage} />
          ) : (
            <View style={styles.placeholderContent}>
              <View style={styles.placeholderIcon}>
                <Camera size={28} color="#6C47FF" />
              </View>
              <Text style={styles.placeholderText}>Selecionar imagem</Text>
            </View>
          )}
        </TouchableOpacity>

        <TextInput
          style={styles.captionInput}
          placeholder="Escreva uma legenda..."
          placeholderTextColor="#999"
          multiline
          value={caption}
          onChangeText={setCaption}
          editable={!loading}
        />
      </ScrollView>

      {loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#6C47FF" />
        </View>
      ) : null}

      <Modal visible={galleryOpen} transparent animationType="slide">
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setGalleryOpen(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Escolha uma imagem</Text>
            <View style={styles.imageGrid}>
              {galleryImages.map((uri) => (
                <TouchableOpacity
                  key={uri}
                  onPress={() => handleSelectImage(uri)}
                  activeOpacity={0.8}
                >
                  <Image source={{ uri }} style={styles.galleryImage} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setGalleryOpen(false)}
            >
              <X size={20} color="#111" />
              <Text style={styles.modalCloseText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
      <BottomTabBar
        activeTab="create"
        onTabPress={(tab) => {
          if (tab === "feed") {
            router.push("/");
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e0e0e0",
  },
  cancelText: {
    color: "#111",
    fontSize: 15,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  publishText: {
    color: "#6C47FF",
    fontSize: 15,
    fontWeight: "700",
  },
  publishDisabled: {
    color: "#ccc",
  },
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  imagePicker: {
    height: 280,
    borderRadius: 18,
    backgroundColor: "#f2f2f2",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  placeholderContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  placeholderText: {
    color: "#777",
    fontSize: 14,
    fontWeight: "600",
  },
  selectedImage: {
    width: "100%",
    height: "100%",
  },
  captionInput: {
    marginTop: 18,
    minHeight: 120,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 14,
    textAlignVertical: "top",
    fontSize: 14,
    color: "#111",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e0e0e0",
    alignSelf: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  galleryImage: {
    width: (320 - 48) / 2,
    height: 140,
    borderRadius: 14,
    marginBottom: 12,
  },
  modalClose: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderTopWidth: 0.5,
    borderTopColor: "#e0e0e0",
    marginTop: 8,
  },
  modalCloseText: {
    marginLeft: 8,
    fontSize: 15,
    color: "#111",
    fontWeight: "600",
  },
});

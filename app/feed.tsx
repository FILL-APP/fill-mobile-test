import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Heart,
  Bookmark,
  MoreHorizontal,
  Flag,
  ThumbsDown,
  X,
  MessageCircle,
  Send,
  House,
  Search,
  SquarePlus,
  Film,
  User,
} from 'lucide-react-native';
import { create } from 'zustand';
import { StoryItem } from '@/components/stories/StoryItem';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

// ─── Auth store ──────────────────────────────────────────────────────────────

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  setTokens: (t: { accessToken: string; refreshToken: string }) => void;
}

const useAuthStore = create<AuthState>((set) => ({
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token-v1',
  setTokens: (t) => set(t),
}));

// ─── API mock ─────────────────────────────────────────────────────────────────

async function getFeed(page: number) {
  await new Promise((r) => setTimeout(r, 800));
  return {
    items: Array.from({ length: 10 }, (_, i) => ({
      id: `post-${page}-${i}`,
      profileUsername: `user_${i}`,
      profileId: `profile-${i}`,
      mediaUrl: `https://picsum.photos/seed/${page * 100 + i}/400/400`,
      caption: `Conteúdo da página ${page}, item ${i + 1}. #fill #test`,
      likeCount: Math.floor(Math.random() * 1000),
      commentCount: Math.floor(Math.random() * 50),
      createdAt: new Date(Date.now() - i * 3_600_000).toISOString(),
      liked: false,
      saved: false,
    })),
    hasMore: page < 3,
  };
}

async function getStories() {
  await new Promise((r) => setTimeout(r, 800));
  return {
    items: Array.from({ length: 10 }, (_, i) => ({
      id: i,
      profileUsername: `user_${i}`,
      profileId: `profile-${i}`,
      mediaUrl: `https://picsum.photos/seed/${i * 100 + i}/80/80`,
      caption: `Conteúdo da página ${i}, item ${i + 1}. #fill #test`,
      createdAt: new Date(Date.now() - i * 3_600_000).toISOString(),
    }))
  };
}

async function toggleLike(liked: boolean): Promise<{ liked: boolean }> {
  await new Promise((r) => setTimeout(r, 350));
  return { liked: !liked };
}

async function toggleSave(contentId: string): Promise<{ saved: boolean }> {
  await new Promise((r) => setTimeout(r, 350));
  return { saved: true };
}

async function fakeRefresh(token: string): Promise<{ accessToken: string; refreshToken: string }> {
  await new Promise((r) => setTimeout(r, 500));
  console.log('[fakeRefresh] called with token:', token);
  return {
    accessToken: 'new-access-token',
    refreshToken: `new-refresh-token-${Date.now()}`,
  };
}

function PostItem({ item }: { item: any }) {
  const [liked, setLiked] = useState<boolean>(item.liked);
  const [saved, setSaved] = useState<boolean>(item.saved);
  const [likes, setLikes] = useState<number>(item.likeCount);
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLike() {
    const prev = liked;
    setLiked(!prev);
    try {
      const res = await toggleLike(prev);
      setLiked(res.liked);
    } catch {
      setSaved(prev);
    }
  }

  async function handleSave() {
    const prev = saved;
    setSaved(!prev);
    try {
      const res = await toggleSave(item.id);
      setSaved(res.saved);
    } catch {
      setSaved(prev);
    }
  }

  return (
    <View style={styles.post}>
      {/* Menu de opções */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => { }}>
            <View style={styles.sheetHandle} />
            <TouchableOpacity style={styles.menuOption} onPress={() => setMenuOpen(false)}>
              <ThumbsDown size={20} color="#111" />
              <Text style={styles.menuOptionText}>Não me interessa</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuOption} onPress={() => setMenuOpen(false)}>
              <Flag size={20} color="#e74c3c" />
              <Text style={[styles.menuOptionText, { color: '#e74c3c' }]}>Reportar conteúdo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.menuOption, { borderBottomWidth: 0 }]}
              onPress={() => setMenuOpen(false)}
            >
              <X size={20} color="#888" />
              <Text style={[styles.menuOptionText, { color: '#888' }]}>Cancelar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Header */}
      <View style={styles.postHeader}>
        <Image
          source={{ uri: `https://i.pravatar.cc/80?u=${item.profileId}` }}
          style={styles.avatar}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.username}>{item.profileUsername}</Text>
          <Text style={styles.postTime}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <TouchableOpacity onPress={() => setMenuOpen(true)} hitSlop={12}>
          <MoreHorizontal size={20} color="#111" />
        </TouchableOpacity>
      </View>

      {/* Imagem */}
      <Image source={{ uri: item.mediaUrl }} style={styles.image} resizeMode="cover" />

      {/* Ações */}
      <View style={styles.actions}>
        <View style={styles.actionsLeft}>
          <TouchableOpacity onPress={handleLike} style={styles.actionBtn}>
            <Heart
              size={26}
              color={liked ? '#e74c3c' : '#111'}
              fill={liked ? '#e74c3c' : 'none'}
            />
            <Text style={[styles.actionCount, liked && { color: '#e74c3c' }]}>{likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <MessageCircle size={26} color="#111" />
            <Text style={styles.actionCount}>{item.commentCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Send size={26} color="#111" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleSave}>
          <Bookmark size={26} color="#111" fill={saved ? '#111' : 'none'} />
        </TouchableOpacity>
      </View>

      {/* Legenda */}
      <Text style={styles.caption}>
        <Text style={styles.username}>{item.profileUsername} </Text>
        {item.caption}
      </Text>
    </View>
  );
}

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = 56 + insets.bottom;
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const setTokens = useAuthStore((s) => s.setTokens);

  const [posts, setPosts] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadFeed = useCallback(async (p = 1) => {
    try {
      const res = await getFeed(p);
      setPosts((prev) => (p === 1 ? res.items : [...prev, ...res.items]));
      setHasMore(res.hasMore);
      setPage(p);
    } catch (err: any) {
      console.error('[loadFeed] error:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStories = useCallback(async (p = 1) => {
    try {
      const res = await getStories();
      setStories((prev) => (p === 1 ? res.items : [...prev, ...res.items]));
    } catch (err: any) {
      console.error('[loadStories] error:', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReauthenticate = useCallback(async () => {
    const currentRefreshToken = useAuthStore.getState().refreshToken;

    if (!currentRefreshToken) return;
    console.log('[handleReauthenticate] using token:', currentRefreshToken);
    const newTokens = await fakeRefresh(currentRefreshToken);

    console.log(newTokens);

    setTokens(newTokens);
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadFeed(1);
    setRefreshing(false);
  }, [loadFeed]);

  const tabs = [
    { key: 'feed', Icon: House, active: true, onPress: () => { } },
    { key: 'search', Icon: Search, active: false, onPress: () => { } },
    { key: 'create', Icon: SquarePlus, active: false, onPress: () => router.push('/create-post') },
    { key: 'reels', Icon: Film, active: false, onPress: () => { } },
    { key: 'profile', Icon: User, active: false, onPress: () => { } },
  ];

  useEffect(() => {
    loadFeed(1);
    loadStories();
  }, [loadFeed]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Fill</Text>
        <TouchableOpacity style={styles.reAuthBtn} onPress={handleReauthenticate}>
          <Text style={styles.reAuthText}>Re-auth</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostItem item={item} />}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onEndReached={() => {
          if (hasMore && !loading) loadFeed(page + 1);
        }}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <FlatList
            data={stories}
            keyExtractor={(item) => `stories-${item.id}`}
            renderItem={({ item }) => <StoryItem item={item} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 12, paddingVertical: 8 }}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum conteúdo por aqui ainda.</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          loading && !refreshing ? (
            <ActivityIndicator style={{ margin: 20 }} color="#6C47FF" />
          ) : null
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT }}
      />

      <View style={[styles.tabBar, { height: TAB_BAR_HEIGHT, paddingBottom: insets.bottom }]}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab.key} style={styles.tabItem} onPress={tab.onPress} activeOpacity={0.8}>
            <tab.Icon size={24} color={tab.active ? '#111' : '#9e9e9e'} />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatRelativeTime(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h`;
  return `${Math.floor(diff / 86400)} d`;
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#6C47FF' },
  reAuthBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#6C47FF',
  },
  reAuthText: { fontSize: 12, fontWeight: '600', color: '#6C47FF' },

  post: { marginBottom: 8 },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  username: { fontSize: 13, fontWeight: '700', color: '#111' },
  postTime: { fontSize: 11, color: '#999', marginTop: 1 },
  image: { width, height: width },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionsLeft: { flexDirection: 'row', gap: 4, flex: 1 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 4 },
  actionCount: { fontSize: 13, fontWeight: '600', color: '#111' },
  caption: { paddingHorizontal: 12, fontSize: 13, color: '#111', marginBottom: 10, lineHeight: 18 },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e0e0e0',
    alignSelf: 'center',
    marginBottom: 16,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0',
  },
  menuOptionText: { fontSize: 16, fontWeight: '500', color: '#111' },

  emptyContainer: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 14, color: '#999' },

  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    borderTopWidth: 0.5,
    borderTopColor: '#e0e0e0',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

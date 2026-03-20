import { create } from 'zustand';

interface PostStore {
  post: any[];
  setPost: (p: any[]) => void;
  get: (id: string) => any;
}

export const postStore = create<PostStore>((set, get) => ({
  post: [] as any[],
  setPost: (p: any[]) => set({ post: p }),
  get: (id: string) => get().post.find((p) => p.id === id),
}));

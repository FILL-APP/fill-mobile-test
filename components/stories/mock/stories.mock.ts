export interface StoryUser {
  id: string;
  name: string;
  avatar: string;
  isMe: boolean;
}

const myProfile: StoryUser = {
  id: "me",
  name: "Meu Story",
  avatar: "https://i.pravatar.cc/150?img=68",
  isMe: true,
};

const allContacts: StoryUser[] = [
  { id: "1", name: "Ana Silva", avatar: "https://i.pravatar.cc/150?img=1", isMe: false },
  { id: "2", name: "Carlos Lima", avatar: "https://i.pravatar.cc/150?img=2", isMe: false },
  { id: "3", name: "Fernanda Costa", avatar: "https://i.pravatar.cc/150?img=3", isMe: false },
  { id: "4", name: "João Pedro", avatar: "https://i.pravatar.cc/150?img=4", isMe: false },
  { id: "5", name: "Mariana Souza", avatar: "https://i.pravatar.cc/150?img=5", isMe: false },
  { id: "6", name: "Rafael Mendes", avatar: "https://i.pravatar.cc/150?img=6", isMe: false },
  { id: "7", name: "Beatriz Rocha", avatar: "https://i.pravatar.cc/150?img=7", isMe: false },
  { id: "8", name: "Lucas Oliveira", avatar: "https://i.pravatar.cc/150?img=8", isMe: false },
  { id: "9", name: "Juliana Alves", avatar: "https://i.pravatar.cc/150?img=9", isMe: false },
  { id: "10", name: "Thiago Santos", avatar: "https://i.pravatar.cc/150?img=10", isMe: false },
  { id: "11", name: "Camila Ferreira", avatar: "https://i.pravatar.cc/150?img=11", isMe: false },
  { id: "12", name: "Bruno Martins", avatar: "https://i.pravatar.cc/150?img=12", isMe: false },
  { id: "13", name: "Larissa Dias", avatar: "https://i.pravatar.cc/150?img=13", isMe: false },
  { id: "14", name: "Diego Ribeiro", avatar: "https://i.pravatar.cc/150?img=14", isMe: false },
  { id: "15", name: "Patrícia Nunes", avatar: "https://i.pravatar.cc/150?img=15", isMe: false },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getStoryBarUsers(count: number = 8): StoryUser[] {
  const shuffledContacts = shuffleArray(allContacts);
  const selectedContacts = shuffledContacts.slice(0, Math.min(count, allContacts.length));
  return [myProfile, ...selectedContacts];
}

export const storyBarMock: StoryUser[] = getStoryBarUsers();

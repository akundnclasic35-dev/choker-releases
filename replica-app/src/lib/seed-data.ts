/**
 * Seed data for vertical slice demo
 * Provides realistic demo data for all 16 screens
 */

export interface SeedUser {
  id: string;
  nickname: string;
  avatarUrl?: string;
  gender: 'M' | 'F' | 'O';
  bio: string;
  followersCount: number;
  followingCount: number;
  roomsHostedCount: number;
  giftsReceivedCount: number;
  coinsBalance: number;
  isPrivate: boolean;
  isOnline: boolean;
  lastActiveAt: string;
}

export interface SeedRoom {
  id: string;
  hostId: string;
  title: string;
  coverUrl?: string;
  tags: string[];
  privacy: 'public' | 'friends' | 'private';
  maxListeners: number;
  currentListeners: number;
  status: 'live' | 'ended' | 'scheduled';
  startedAt?: string;
  createdAt: string;
}

export interface SeedParticipant {
  id: string;
  roomId: string;
  userId: string;
  role: 'host' | 'cohost' | 'listener';
  isSpeaking: boolean;
  isMuted: boolean;
  joinedAt: string;
}

export interface SeedMessage {
  id: string;
  roomId?: string;
  senderId: string;
  recipientId?: string;
  type: 'text' | 'voice' | 'gift' | 'system';
  content: string;
  createdAt: string;
}

export interface SeedGift {
  id: string;
  name: string;
  iconUrl: string;
  coinPrice: number;
  animationUrl?: string;
  category: 'fun' | 'romance' | 'celebration' | 'support';
  isActive: boolean;
}

export interface SeedCoinPackage {
  id: string;
  name: string;
  coinAmount: number;
  priceUsd: number;
  bonusCoins: number;
  platformProductId: string;
  isActive: boolean;
}

export interface SeedNotification {
  id: string;
  userId: string;
  type: 'follow' | 'gift' | 'mention' | 'invite' | 'system';
  title: string;
  body: string;
  data: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

// Demo Users
export const seedUsers: SeedUser[] = [
  {
    id: 'user-1',
    nickname: 'Alex Chen',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    gender: 'M',
    bio: 'Music lover 🎵 | Gamer 🎮 | Let\'s chat!',
    followersCount: 1247,
    followingCount: 342,
    roomsHostedCount: 89,
    giftsReceivedCount: 567,
    coinsBalance: 15420,
    isPrivate: false,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'user-2',
    nickname: 'Maya Rodriguez',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maya',
    gender: 'F',
    bio: 'Artist 🎨 | Coffee addict ☕ | Good vibes only',
    followersCount: 892,
    followingCount: 215,
    roomsHostedCount: 45,
    giftsReceivedCount: 423,
    coinsBalance: 8930,
    isPrivate: false,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'user-3',
    nickname: 'Jordan Kim',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jordan',
    gender: 'O',
    bio: 'Tech enthusiast 💻 | Late night talks 🌙',
    followersCount: 2156,
    followingCount: 567,
    roomsHostedCount: 134,
    giftsReceivedCount: 1205,
    coinsBalance: 28750,
    isPrivate: false,
    isOnline: false,
    lastActiveAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'user-4',
    nickname: 'Sam Taylor',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam',
    gender: 'M',
    bio: 'Musician 🎸 | Songwriter | Open to collabs',
    followersCount: 567,
    followingCount: 189,
    roomsHostedCount: 23,
    giftsReceivedCount: 189,
    coinsBalance: 4560,
    isPrivate: true,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'user-5',
    nickname: 'Casey Morgan',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=casey',
    gender: 'F',
    bio: 'Traveler ✈️ | Foodie 🍜 | Stories to share',
    followersCount: 3421,
    followingCount: 892,
    roomsHostedCount: 201,
    giftsReceivedCount: 2345,
    coinsBalance: 45210,
    isPrivate: false,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'user-6',
    nickname: 'Riley Brooks',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=riley',
    gender: 'O',
    bio: 'Gamer 🎮 | Streamer | Join the squad!',
    followersCount: 1892,
    followingCount: 445,
    roomsHostedCount: 156,
    giftsReceivedCount: 1567,
    coinsBalance: 18930,
    isPrivate: false,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: 'user-7',
    nickname: 'Dakota Reed',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dakota',
    gender: 'M',
    bio: 'Comedian 😄 | Improv | Laughter guaranteed',
    followersCount: 756,
    followingCount: 234,
    roomsHostedCount: 67,
    giftsReceivedCount: 543,
    coinsBalance: 7890,
    isPrivate: false,
    isOnline: false,
    lastActiveAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'user-8',
    nickname: 'Quinn Foster',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=quinn',
    gender: 'F',
    bio: 'Poet ✍️ | Dreamer | Words have power',
    followersCount: 432,
    followingCount: 167,
    roomsHostedCount: 34,
    giftsReceivedCount: 234,
    coinsBalance: 3450,
    isPrivate: true,
    isOnline: true,
    lastActiveAt: new Date().toISOString(),
  },
];

// Demo Rooms
export const seedRooms: SeedRoom[] = [
  {
    id: 'room-1',
    hostId: 'user-1',
    title: 'Chill Vibes Only 🎵',
    coverUrl: 'https://picsum.photos/seed/room1/400/500',
    tags: ['Music', 'Chill', 'Lo-fi'],
    privacy: 'public',
    maxListeners: 50,
    currentListeners: 23,
    status: 'live',
    startedAt: new Date(Date.now() - 1800000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'room-2',
    hostId: 'user-2',
    title: 'Art & Chill Session 🎨',
    coverUrl: 'https://picsum.photos/seed/room2/400/500',
    tags: ['Art', 'Creative', 'Relaxing'],
    privacy: 'public',
    maxListeners: 30,
    currentListeners: 12,
    status: 'live',
    startedAt: new Date(Date.now() - 900000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'room-3',
    hostId: 'user-3',
    title: 'Gaming Night 🎮',
    coverUrl: 'https://picsum.photos/seed/room3/400/500',
    tags: ['Games', 'Multiplayer', 'Fun'],
    privacy: 'friends',
    maxListeners: 20,
    currentListeners: 8,
    status: 'live',
    startedAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 'room-4',
    hostId: 'user-4',
    title: 'Acoustic Jams 🎸',
    coverUrl: 'https://picsum.photos/seed/room4/400/500',
    tags: ['Music', 'Live', 'Acoustic'],
    privacy: 'public',
    maxListeners: 40,
    currentListeners: 31,
    status: 'live',
    startedAt: new Date(Date.now() - 2700000).toISOString(),
    createdAt: new Date(Date.now() - 345600000).toISOString(),
  },
  {
    id: 'room-5',
    hostId: 'user-5',
    title: 'Travel Stories ✈️',
    coverUrl: 'https://picsum.photos/seed/room5/400/500',
    tags: ['Travel', 'Stories', 'Culture'],
    privacy: 'public',
    maxListeners: 60,
    currentListeners: 45,
    status: 'live',
    startedAt: new Date(Date.now() - 5400000).toISOString(),
    createdAt: new Date(Date.now() - 432000000).toISOString(),
  },
  {
    id: 'room-6',
    hostId: 'user-6',
    title: 'Squad Up - Ranked Games',
    coverUrl: 'https://picsum.photos/seed/room6/400/500',
    tags: ['Games', 'Competitive', 'Team'],
    privacy: 'private',
    maxListeners: 10,
    currentListeners: 6,
    status: 'live',
    startedAt: new Date(Date.now() - 1200000).toISOString(),
    createdAt: new Date(Date.now() - 518400000).toISOString(),
  },
  {
    id: 'room-7',
    hostId: 'user-7',
    title: 'Comedy Open Mic 😄',
    coverUrl: 'https://picsum.photos/seed/room7/400/500',
    tags: ['Comedy', 'Entertainment', 'Open Mic'],
    privacy: 'public',
    maxListeners: 80,
    currentListeners: 52,
    status: 'live',
    startedAt: new Date(Date.now() - 300000).toISOString(),
    createdAt: new Date(Date.now() - 604800000).toISOString(),
  },
  {
    id: 'room-8',
    hostId: 'user-8',
    title: 'Poetry & Prose ✍️',
    coverUrl: 'https://picsum.photos/seed/room8/400/500',
    tags: ['Poetry', 'Writing', 'Creative'],
    privacy: 'friends',
    maxListeners: 25,
    currentListeners: 14,
    status: 'live',
    startedAt: new Date(Date.now() - 4200000).toISOString(),
    createdAt: new Date(Date.now() - 691200000).toISOString(),
  },
  {
    id: 'room-9',
    hostId: 'user-1',
    title: 'Late Night Chats 🌙',
    coverUrl: 'https://picsum.photos/seed/room9/400/500',
    tags: ['Chill', 'Talk', 'Deep'],
    privacy: 'public',
    maxListeners: 35,
    currentListeners: 0,
    status: 'ended',
    startedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 777600000).toISOString(),
  },
  {
    id: 'room-10',
    hostId: 'user-2',
    title: 'Digital Art Showcase',
    coverUrl: 'https://picsum.photos/seed/room10/400/500',
    tags: ['Art', 'Digital', 'Showcase'],
    privacy: 'public',
    maxListeners: 40,
    currentListeners: 0,
    status: 'ended',
    startedAt: new Date(Date.now() - 172800000).toISOString(),
    createdAt: new Date(Date.now() - 864000000).toISOString(),
  },
];

// Demo Participants
export const seedParticipants: SeedParticipant[] = [
  // Room 1 participants
  { id: 'part-1', roomId: 'room-1', userId: 'user-1', role: 'host', isSpeaking: true, isMuted: false, joinedAt: new Date(Date.now() - 1800000).toISOString() },
  { id: 'part-2', roomId: 'room-1', userId: 'user-2', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1700000).toISOString() },
  { id: 'part-3', roomId: 'room-1', userId: 'user-3', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1600000).toISOString() },
  { id: 'part-4', roomId: 'room-1', userId: 'user-4', role: 'cohost', isSpeaking: false, isMuted: false, joinedAt: new Date(Date.now() - 1500000).toISOString() },
  { id: 'part-5', roomId: 'room-1', userId: 'user-5', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1400000).toISOString() },
  { id: 'part-6', roomId: 'room-1', userId: 'user-6', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1300000).toISOString() },
  { id: 'part-7', roomId: 'room-1', userId: 'user-7', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1200000).toISOString() },
  { id: 'part-8', roomId: 'room-1', userId: 'user-8', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 1100000).toISOString() },

  // Room 2 participants
  { id: 'part-9', roomId: 'room-2', userId: 'user-2', role: 'host', isSpeaking: true, isMuted: false, joinedAt: new Date(Date.now() - 900000).toISOString() },
  { id: 'part-10', roomId: 'room-2', userId: 'user-1', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 850000).toISOString() },
  { id: 'part-11', roomId: 'room-2', userId: 'user-4', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 800000).toISOString() },
  { id: 'part-12', roomId: 'room-2', userId: 'user-7', role: 'cohost', isSpeaking: false, isMuted: false, joinedAt: new Date(Date.now() - 750000).toISOString() },

  // Room 4 participants
  { id: 'part-13', roomId: 'room-4', userId: 'user-4', role: 'host', isSpeaking: true, isMuted: false, joinedAt: new Date(Date.now() - 2700000).toISOString() },
  { id: 'part-14', roomId: 'room-4', userId: 'user-1', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 2650000).toISOString() },
  { id: 'part-15', roomId: 'room-4', userId: 'user-3', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 2600000).toISOString() },
  { id: 'part-16', roomId: 'room-4', userId: 'user-5', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 2550000).toISOString() },
  { id: 'part-17', roomId: 'room-4', userId: 'user-6', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 2500000).toISOString() },

  // Room 5 participants
  { id: 'part-18', roomId: 'room-5', userId: 'user-5', role: 'host', isSpeaking: true, isMuted: false, joinedAt: new Date(Date.now() - 5400000).toISOString() },
  { id: 'part-19', roomId: 'room-5', userId: 'user-1', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5350000).toISOString() },
  { id: 'part-20', roomId: 'room-5', userId: 'user-2', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5300000).toISOString() },
  { id: 'part-21', roomId: 'room-5', userId: 'user-3', role: 'cohost', isSpeaking: false, isMuted: false, joinedAt: new Date(Date.now() - 5250000).toISOString() },
  { id: 'part-22', roomId: 'room-5', userId: 'user-4', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5200000).toISOString() },
  { id: 'part-23', roomId: 'room-5', userId: 'user-6', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5150000).toISOString() },
  { id: 'part-24', roomId: 'room-5', userId: 'user-7', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5100000).toISOString() },
  { id: 'part-25', roomId: 'room-5', userId: 'user-8', role: 'listener', isSpeaking: false, isMuted: true, joinedAt: new Date(Date.now() - 5050000).toISOString() },
];

// Demo Messages
export const seedMessages: SeedMessage[] = [
  // Room 1 messages
  { id: 'msg-1', roomId: 'room-1', senderId: 'user-1', type: 'system', content: 'Welcome to Chill Vibes Only! 🎵', createdAt: new Date(Date.now() - 1800000).toISOString() },
  { id: 'msg-2', roomId: 'room-1', senderId: 'user-2', type: 'text', content: 'Love this playlist!', createdAt: new Date(Date.now() - 1750000).toISOString() },
  { id: 'msg-3', roomId: 'room-1', senderId: 'user-3', type: 'text', content: 'Perfect for studying', createdAt: new Date(Date.now() - 1700000).toISOString() },
  { id: 'msg-4', roomId: 'room-1', senderId: 'user-4', type: 'text', content: 'Can you play that one track again?', createdAt: new Date(Date.now() - 1650000).toISOString() },
  { id: 'msg-5', roomId: 'room-1', senderId: 'user-5', type: 'gift', content: 'gift-1', createdAt: new Date(Date.now() - 1600000).toISOString() },
  { id: 'msg-6', roomId: 'room-1', senderId: 'user-6', type: 'text', content: 'Just joined, sounds great!', createdAt: new Date(Date.now() - 1550000).toISOString() },
  { id: 'msg-7', roomId: 'room-1', senderId: 'user-7', type: 'text', content: 'Same here, loving the vibe', createdAt: new Date(Date.now() - 1500000).toISOString() },

  // Room 2 messages
  { id: 'msg-8', roomId: 'room-2', senderId: 'user-2', type: 'system', content: 'Starting a new piece! 🎨', createdAt: new Date(Date.now() - 900000).toISOString() },
  { id: 'msg-9', roomId: 'room-2', senderId: 'user-1', type: 'text', content: 'Excited to watch!', createdAt: new Date(Date.now() - 880000).toISOString() },
  { id: 'msg-10', roomId: 'room-2', senderId: 'user-4', type: 'text', content: 'Your art is always inspiring', createdAt: new Date(Date.now() - 860000).toISOString() },
  { id: 'msg-11', roomId: 'room-2', senderId: 'user-7', type: 'gift', content: 'gift-3', createdAt: new Date(Date.now() - 840000).toISOString() },

  // Room 4 messages
  { id: 'msg-12', roomId: 'room-4', senderId: 'user-4', type: 'system', content: 'Acoustic session starting now 🎸', createdAt: new Date(Date.now() - 2700000).toISOString() },
  { id: 'msg-13', roomId: 'room-4', senderId: 'user-1', type: 'text', content: 'Your voice is amazing!', createdAt: new Date(Date.now() - 2680000).toISOString() },
  { id: 'msg-14', roomId: 'room-4', senderId: 'user-3', type: 'text', content: 'Request: Wonderwall?', createdAt: new Date(Date.now() - 2660000).toISOString() },
  { id: 'msg-15', roomId: 'room-4', senderId: 'user-5', type: 'gift', content: 'gift-2', createdAt: new Date(Date.now() - 2640000).toISOString() },

  // Room 5 messages
  { id: 'msg-16', roomId: 'room-5', senderId: 'user-5', type: 'system', content: 'Sharing my Japan trip stories! ✈️', createdAt: new Date(Date.now() - 5400000).toISOString() },
  { id: 'msg-17', roomId: 'room-5', senderId: 'user-1', type: 'text', content: 'Japan is on my bucket list!', createdAt: new Date(Date.now() - 5380000).toISOString() },
  { id: 'msg-18', roomId: 'room-5', senderId: 'user-2', type: 'text', content: 'The food looks incredible', createdAt: new Date(Date.now() - 5360000).toISOString() },
  { id: 'msg-19', roomId: 'room-5', senderId: 'user-3', type: 'gift', content: 'gift-4', createdAt: new Date(Date.now() - 5340000).toISOString() },
  { id: 'msg-20', roomId: 'room-5', senderId: 'user-4', type: 'text', content: 'Did you visit Kyoto?', createdAt: new Date(Date.now() - 5320000).toISOString() },

  // 1-on-1 chat messages (roomId undefined)
  { id: 'msg-21', senderId: 'user-1', recipientId: 'user-2', type: 'text', content: 'Hey! Great room earlier 🎵', createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 'msg-22', senderId: 'user-2', recipientId: 'user-1', type: 'text', content: 'Thanks! Glad you enjoyed it', createdAt: new Date(Date.now() - 3550000).toISOString() },
  { id: 'msg-23', senderId: 'user-1', recipientId: 'user-2', type: 'text', content: 'Your art room was amazing too', createdAt: new Date(Date.now() - 3500000).toISOString() },
  { id: 'msg-24', senderId: 'user-2', recipientId: 'user-1', type: 'voice', content: 'voice-note-1.opus', createdAt: new Date(Date.now() - 3450000).toISOString() },
  { id: 'msg-25', senderId: 'user-1', recipientId: 'user-2', type: 'gift', content: 'gift-5', createdAt: new Date(Date.now() - 3400000).toISOString() },
];

// Demo Gifts
export const seedGifts: SeedGift[] = [
  {
    id: 'gift-1',
    name: 'Heart',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=heart',
    coinPrice: 10,
    category: 'romance',
    isActive: true,
  },
  {
    id: 'gift-2',
    name: 'Rose',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=rose',
    coinPrice: 50,
    category: 'romance',
    isActive: true,
  },
  {
    id: 'gift-3',
    name: 'Coffee',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=coffee',
    coinPrice: 20,
    category: 'support',
    isActive: true,
  },
  {
    id: 'gift-4',
    name: 'Trophy',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=trophy',
    coinPrice: 100,
    category: 'celebration',
    isActive: true,
  },
  {
    id: 'gift-5',
    name: 'Sparkles',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=sparkles',
    coinPrice: 5,
    category: 'fun',
    isActive: true,
  },
  {
    id: 'gift-6',
    name: 'Crown',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=crown',
    coinPrice: 500,
    category: 'celebration',
    isActive: true,
  },
  {
    id: 'gift-7',
    name: 'Balloon',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=balloon',
    coinPrice: 15,
    category: 'celebration',
    isActive: true,
  },
  {
    id: 'gift-8',
    name: 'Cake',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=cake',
    coinPrice: 30,
    category: 'celebration',
    isActive: true,
  },
  {
    id: 'gift-9',
    name: 'Fire',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=fire',
    coinPrice: 25,
    category: 'fun',
    isActive: true,
  },
  {
    id: 'gift-10',
    name: 'Star',
    iconUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=star',
    coinPrice: 40,
    category: 'support',
    isActive: true,
  },
];

// Demo Coin Packages
export const seedCoinPackages: SeedCoinPackage[] = [
  {
    id: 'pkg-1',
    name: 'Starter Pack',
    coinAmount: 100,
    priceUsd: 0.99,
    bonusCoins: 10,
    platformProductId: 'coins_100',
    isActive: true,
  },
  {
    id: 'pkg-2',
    name: 'Popular Pack',
    coinAmount: 500,
    priceUsd: 4.99,
    bonusCoins: 75,
    platformProductId: 'coins_500',
    isActive: true,
  },
  {
    id: 'pkg-3',
    name: 'Pro Pack',
    coinAmount: 1200,
    priceUsd: 9.99,
    bonusCoins: 200,
    platformProductId: 'coins_1200',
    isActive: true,
  },
  {
    id: 'pkg-4',
    name: 'Mega Pack',
    coinAmount: 3000,
    priceUsd: 24.99,
    bonusCoins: 600,
    platformProductId: 'coins_3000',
    isActive: true,
  },
  {
    id: 'pkg-5',
    name: 'Ultra Pack',
    coinAmount: 7500,
    priceUsd: 49.99,
    bonusCoins: 1500,
    platformProductId: 'coins_7500',
    isActive: true,
  },
  {
    id: 'pkg-6',
    name: 'Legendary Pack',
    coinAmount: 20000,
    priceUsd: 99.99,
    bonusCoins: 5000,
    platformProductId: 'coins_20000',
    isActive: true,
  },
];

// Demo Notifications
export const seedNotifications: SeedNotification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'follow',
    title: 'New Follower',
    body: 'Maya Rodriguez started following you',
    data: { followerId: 'user-2' },
    isRead: false,
    createdAt: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'gift',
    title: 'Gift Received',
    body: 'Jordan Kim sent you a Trophy! 🏆',
    data: { giftId: 'gift-4', senderId: 'user-3' },
    isRead: false,
    createdAt: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    type: 'mention',
    title: 'Mention',
    body: 'Sam Taylor mentioned you in "Acoustic Jams"',
    data: { roomId: 'room-4' },
    isRead: true,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'notif-4',
    userId: 'user-1',
    type: 'invite',
    title: 'Room Invite',
    body: 'Casey Morgan invited you to "Travel Stories"',
    data: { roomId: 'room-5' },
    isRead: false,
    createdAt: new Date(Date.now() - 2700000).toISOString(),
  },
  {
    id: 'notif-5',
    userId: 'user-1',
    type: 'system',
    title: 'Welcome!',
    body: 'Welcome to VoiceChat! Start exploring rooms.',
    data: {},
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'notif-6',
    userId: 'user-1',
    type: 'follow',
    title: 'New Follower',
    body: 'Riley Brooks started following you',
    data: { followerId: 'user-6' },
    isRead: true,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'notif-7',
    userId: 'user-1',
    type: 'gift',
    title: 'Gift Received',
    body: 'Dakota Reed sent you a Rose! 🌹',
    data: { giftId: 'gift-2', senderId: 'user-8' },
    isRead: true,
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
];

// Helper functions
export function getUserById(id: string): SeedUser | undefined {
  return seedUsers.find(u => u.id === id);
}

export function getRoomById(id: string): SeedRoom | undefined {
  return seedRooms.find(r => r.id === id);
}

export function getRoomsByHost(hostId: string): SeedRoom[] {
  return seedRooms.filter(r => r.hostId === hostId);
}

export function getLiveRooms(): SeedRoom[] {
  return seedRooms.filter(r => r.status === 'live');
}

export function getParticipantsByRoom(roomId: string): SeedParticipant[] {
  return seedParticipants.filter(p => p.roomId === roomId);
}

export function getMessagesByRoom(roomId: string): SeedMessage[] {
  return seedMessages.filter(m => m.roomId === roomId).sort((a, b) =>
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export function getDirectMessages(userId1: string, userId2: string): SeedMessage[] {
  return seedMessages.filter(m =>
    !m.roomId &&
    ((m.senderId === userId1 && m.recipientId === userId2) ||
     (m.senderId === userId2 && m.recipientId === userId1))
  ).sort((a, b) =>
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export function getGiftsByCategory(category: SeedGift['category']): SeedGift[] {
  return seedGifts.filter(g => g.category === category && g.isActive);
}

export function getNotificationsByUser(userId: string): SeedNotification[] {
  return seedNotifications.filter(n => n.userId === userId).sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getUnreadNotificationCount(userId: string): number {
  return seedNotifications.filter(n => n.userId === userId && !n.isRead).length;
}

export const currentUserId = 'user-1';
export const currentUser = seedUsers.find(u => u.id === currentUserId)!;
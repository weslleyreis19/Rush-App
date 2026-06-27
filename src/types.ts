/**
 * Types and templates for Rush Social Network
 */

export interface User {
  uid: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  bio?: string;
  joinedBubbles: string[]; // Bubble IDs
  createdAt: string;
  provider: 'google' | 'microsoft' | 'phone' | 'guest' | 'email';
  reliabilities?: number; // 1-3 star scale or count
  coolness?: number; // 1-3 joinha scale or count
  sexiness?: number; // 1-3 ice ice scale or count
  phone?: string;
  passwordMock?: string;
  following?: string[]; // user IDs this user follows
  followers?: string[]; // user IDs following this user
}

export interface AppNotification {
  id: string;
  userId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  type: 'like' | 'comment' | 'friend_request' | 'friend_accept' | 'bubble_invite' | 'system';
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
  postId?: string;
}

export interface Bubble {
  id: string;
  name: string;
  description: string;
  category: 'música' | 'tecnologia' | 'arte' | 'games' | 'esportes' | 'moda' | 'geral';
  icon: string; // Lucide icon name
  color: string; // Tailwind color class suffix (e.g. 'fuchsia', 'cyan')
  textClass: string;
  bgClass: string;
  borderClass: string;
  memberCount: number;
  creatorId?: string;
  coverUrl?: string;
}

export interface Post {
  id: string;
  bubbleId: string;
  bubbleName: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  likedBy: string[]; // User IDs
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Moment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  imageUrl: string;
  caption?: string;
  mediaType?: 'image' | 'video';
  likesCount?: number;
  createdAt: string;
}

export interface PrivateMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface LiveMessage {
  id: string;
  bubbleId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  createdAt: string;
}


import React from 'react';

export type Language = 'en' | 'ar' | 'de' | 'tr' | 'ku' | 'ckb' | 'ru' | 'uk' | 'fr' | 'es' | 'zh' | 'hi';
export type ThemeMode = 'dark' | 'amoled' | 'light';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  followers: number;
  following: number;
  likes: number;
  bio?: string;
  level: number;
}

export interface Gift {
  id: string;
  name: string;
  imageUrl: string;
  cost?: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  likes: number;
  timestamp: string;
  type?: 'text' | 'sticker' | 'gift';
  stickerUrl?: string;
  giftUrl?: string;
}

export interface VideoItem {
  id: string;
  url: string;
  user: string;
  userId: string;
  userAvatar: string;
  likes: number;
  comments: Comment[];
  shares: number;
  saves: number;
  desc: string;
  music?: string;
  tags?: string[];
  isFollowed?: boolean;
  isLiked?: boolean;
  isSaved?: boolean;
  audioSettings?: { 
    autoEnhance: boolean;
    volume: number;
  };
}

export interface Challenge {
  id: string;
  title: string;
  scoreA: number;
  scoreB: number;
  timeLeft: number;
  participantA: string;
  participantB: string;
}

export interface AppSettings {
  theme: ThemeMode;
  notifications: boolean;
  sound: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  sources?: { title: string; uri: string }[];
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: string;
  isRead: boolean;
  type: 'text' | 'image' | 'video' | 'sticker' | 'gift' | 'audio' | 'location' | 'contact' | 'poll' | 'document' | 'system'; // Added 'system'
  stickerUrl?: string;
  giftUrl?: string;
  audioUrl?: string;
  audioDuration?: string;
  imageUrl?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  location?: { lat: number; lng: number; address?: string };
  contact?: { name: string; phone: string; avatar?: string };
  poll?: { question: string; options: { id: string; text: string; votes: number }[] };
}

export interface Chat {
  id: string;
  user: {
    id: string;
    name: string;
    avatar: string;
    status: 'online' | 'offline' | 'away';
  };
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
}

export interface LiveStream {
  id: string;
  streamer: { id: string; name: string; avatar: string };
  title: string;
  viewers: number;
  likes: number;
  description: string;
  color: string;
  comments: { id: string; username: string; text: string; avatar: string; type?: 'text' | 'sticker' | 'gift'; stickerUrl?: string; giftUrl?: string; }[];
}

export interface AppItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  onClick: () => void;
}

// New Interface for Notifications
export interface NotificationItem {
  id: string;
  type: 'friend_request' | 'request_accepted' | 'like' | 'system';
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  timestamp: string;
  isRead: boolean;
}

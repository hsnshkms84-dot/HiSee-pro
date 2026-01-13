
import { Chat, LiveStream, Message, Gift, User } from '../types';

// Using Base64 Data URIs for Emojis to act as Stickers (Safe & Fast)
export const EMOJI_STICKERS = [
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f600.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f602.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f970.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f60d.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f929.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f618.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f44d.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f44f.png',
  'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f389.png',
];

// Gifts replaced with Emoji Images
export const MOCK_GIFTS: Gift[] = [
  { id: 'g1', name: 'قلب', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/2764.png' },
  { id: 'g2', name: 'نجمة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f31f.png' },
  { id: 'g3', name: 'قهوة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/2615.png' },
  { id: 'g4', name: 'وردة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f339.png' },
  { id: 'g5', name: 'ألماسة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f48e.png' },
  { id: 'g6', name: 'تاج', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f451.png' },
];

export const SPECIAL_HOME_GIFTS: Gift[] = [
  { id: 'h1', name: 'مشروب', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f964.png', cost: 10 },
  { id: 'h2', name: 'دونات', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f369.png', cost: 5 },
  { id: 'h3', name: 'زهرة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f33b.png', cost: 15 },
  { id: 'h4', name: 'نظارة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f576.png', cost: 20 },
  { id: 'h5', name: 'مايك', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f399.png', cost: 25 },
];

export const PREMIUM_LIVE_GIFTS: Gift[] = [
  { id: 'p1', name: 'سيارة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f3ce.png', cost: 5000 },
  { id: 'p2', name: 'صاروخ', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f680.png', cost: 2000 },
  { id: 'p3', name: 'قلعة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f3f0.png', cost: 10000 },
  { id: 'p4', name: 'تنين', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f409.png', cost: 7500 },
  { id: 'p5', name: 'يخت', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f6e5.png', cost: 4000 },
  { id: 'p6', name: 'جزيرة', imageUrl: 'https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/1f3dd.png', cost: 15000 },
];

// CLEAN SLATE: No fake users. Real connection only.
export const MOCK_PLATFORM_USERS: User[] = [];

// Only the AI Bot remains as a helper
export const MOCK_CHATS: Chat[] = [
  {
    id: 'hisee-ai-bot', 
    user: { 
        id: 'hisee-ai-bot', 
        name: 'مساعد HiSee الذكي', 
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=HiSeeAI', 
        status: 'online'
    },
    lastMessage: 'أهلاً! أنا هنا لمساعدتك. قم بدعوة أصدقائك لتبدأ!',
    timestamp: 'الآن',
    unreadCount: 1,
    isOnline: true
  }
];

export const MOCK_MESSAGES: Message[] = [];

// Live streams can remain as "Featured Content" placeholders or be empty too
// Keeping them for visual demo purposes so the app doesn't look broken
export const MOCK_STREAMS: LiveStream[] = [
  {
    id: 'stream-1',
    streamer: { id: 'user1', name: 'سارة لايف 🌟', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara' },
    title: 'دردشة صباحية وكهوة ☕️',
    viewers: 15400,
    likes: 45000,
    description: 'تعالوا نسولف عن خطط اليوم!',
    color: 'bg-gradient-to-tr from-purple-900 to-rose-900',
    comments: []
  }
];

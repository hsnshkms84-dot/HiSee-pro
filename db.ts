
import { Chat, Message, User } from '../types';
import { MOCK_CHATS } from '../data/mockData';

const STORAGE_KEY_CHATS = 'social_pro_chats';
const STORAGE_KEY_MSGS = 'social_pro_messages';

// ✅ SAFE JSON STRINGIFY (Handles Circular References)
// This function detects circular references and safely ignores them during stringify
const safeStringify = (key: string, value: any) => {
  try {
    const cache = new Set();
    const json = JSON.stringify(value, (k, v) => {
      if (typeof v === 'object' && v !== null) {
        if (cache.has(v)) {
          // Circular reference found, discard key
          return;
        }
        // Store value in our collection
        cache.add(v);
      }
      return v;
    });
    localStorage.setItem(key, json);
  } catch (e) {
    console.warn(`Failed to save ${key} to localStorage:`, e);
  }
};

export const db = {
  getChats: (): Chat[] => {
    const data = localStorage.getItem(STORAGE_KEY_CHATS);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        return MOCK_CHATS;
      }
    } else {
      safeStringify(STORAGE_KEY_CHATS, MOCK_CHATS);
      return MOCK_CHATS;
    }
  },
  
  saveChat: (chat: Chat) => {
    const chats = db.getChats();
    const index = chats.findIndex(c => c.id === chat.id);
    if (index >= 0) chats[index] = chat;
    else chats.unshift(chat);
    safeStringify(STORAGE_KEY_CHATS, chats);
  },

  removeChat: (chatId: string) => {
    const chats = db.getChats().filter(c => c.id !== chatId);
    safeStringify(STORAGE_KEY_CHATS, chats);
  },

  getMessages: (chatId: string): Message[] => {
    const key = `${STORAGE_KEY_MSGS}_${chatId}`;
    const data = localStorage.getItem(key);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        return [];
      }
    }
    return [];
  },

  addMessage: (chatId: string, msg: Message) => {
    const msgs = db.getMessages(chatId);
    if (msgs.some(m => m.id === msg.id)) return;
    
    msgs.push(msg);
    safeStringify(`${STORAGE_KEY_MSGS}_${chatId}`, msgs);
    
    const chats = db.getChats();
    let chat = chats.find(c => c.id === chatId);
    
    if (!chat) {
        chat = {
            id: chatId,
            user: {
                id: chatId,
                name: `User ${chatId.slice(0,4)}`,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${chatId}`,
                status: 'online'
            },
            lastMessage: '',
            timestamp: 'الآن',
            unreadCount: 0,
            isOnline: true
        };
        chats.unshift(chat);
    }

    if (chat) {
        if (msg.type === 'sticker') chat.lastMessage = 'أرسل ملصقاً';
        else if (msg.type === 'gift') chat.lastMessage = 'أرسل هدية';
        else if (msg.type === 'audio') chat.lastMessage = 'رسالة صوتية 🎤';
        else chat.lastMessage = msg.text;
        
        chat.timestamp = msg.timestamp;
        if (msg.senderId !== 'me') chat.unreadCount += 1;
        
        safeStringify(STORAGE_KEY_CHATS, chats);
    }
  },

  // ✅ New helper to safely update read status without raw JSON calls in UI
  markMessagesAsRead: (chatId: string, messageIds: string[]) => {
    if (messageIds.length === 0) return;
    const msgs = db.getMessages(chatId);
    let updated = false;
    
    msgs.forEach(m => {
        if (messageIds.includes(m.id) && !m.isRead) {
            m.isRead = true;
            updated = true;
        }
    });

    if (updated) {
        safeStringify(`${STORAGE_KEY_MSGS}_${chatId}`, msgs);
    }
  },

  deleteMessage: (chatId: string, messageId: string) => {
    const msgs = db.getMessages(chatId);
    const newMsgs = msgs.filter(m => m.id !== messageId);
    safeStringify(`${STORAGE_KEY_MSGS}_${chatId}`, newMsgs);
    
    if (newMsgs.length > 0) {
       const lastMsg = newMsgs[newMsgs.length - 1];
       const chats = db.getChats();
       const chat = chats.find(c => c.id === chatId);
       if (chat) {
          chat.lastMessage = lastMsg.type === 'text' ? lastMsg.text : 'رسالة';
          db.saveChat(chat);
       }
    }
  },

  clearUnread: (chatId: string) => {
    const chats = db.getChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
        chat.unreadCount = 0;
        db.saveChat(chat);
    }
  },

  searchUsers: (query: string): User[] => {
      return []; 
  }
};

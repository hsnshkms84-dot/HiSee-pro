
import React, { useState, useEffect, useRef } from 'react';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';
import ProfileView from './components/ProfileView';
import LiveFeed from './components/LiveFeed';
import SettingsView from './components/SettingsView'; 
import AIChat from './components/AIChat';
import NotificationsView from './components/NotificationsView';
import PostCreation from './components/PostCreation';
import LoginView from './components/LoginView'; 
import PermissionsView from './components/PermissionsView'; // Import Permissions
import { VoiceCommander, VoiceCommanderRef } from './components/VoiceCommander';
import { Chat, AppSettings, Language, VideoItem, NotificationItem } from './types';
import { 
  MessageCircle, Settings, User as UserIcon, 
  Sparkles, Bell, LayoutGrid, Heart, Plus, Radio, Sun, AlertTriangle, WifiOff
} from 'lucide-react';
import MultiColorRadioIcon from './MultiColorRadioIcon';
import ModernSettingsIcon from './components/ModernSettingsIcon'; 
import ModernMessageIcon from './components/ModernMessageIcon'; 
import ModernHomeIcon from './components/ModernHomeIcon'; 
import { peerService } from './services/peerService';
import { db } from './services/db';
import { videoStore } from './services/videoStore'; 
import { translations } from './translations';
import VideosView from './components/VideosView';
import { authService } from './services/auth'; 

type TabType = 'home' | 'chats' | 'live' | 'profile' | 'settings' | 'ai_assistant' | 'notifications' | 'post';

const INITIAL_VIDEOS: VideoItem[] = [
  { 
    id: 'vid-welcome', 
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 
    user: 'HiSee_Team', 
    userId: 'HiSee_Team', 
    userAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=HiSee',
    likes: 10000, 
    comments: [],
    shares: 5000,
    saves: 2000,
    desc: 'أهلاً بك في عالم HiSee الحقيقي! 🚀 انسخ رقم معرفك (ID) وشاركه مع أصدقائك للإضافة.',
    music: 'Welcome to HiSee',
    isFollowed: true,
    audioSettings: { autoEnhance: true, volume: 80 }
  }
];

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false); 
  const [permissionsGranted, setPermissionsGranted] = useState(false); // Permissions State

  // DEEP LINKING: Robust detection
  const getDeepLinkUser = () => {
      // 1. Check Query Params (Legacy)
      const params = new URLSearchParams(window.location.search);
      if (params.get('u')) return params.get('u');
      
      // 2. Check Hash Fragment (New Robust Method)
      // Works even if hash is complex like #/route?u=123
      const hash = window.location.hash;
      if (hash) {
          const match = hash.match(/u=([^&]*)/);
          if (match && match[1]) {
              return match[1];
          }
      }
      return null;
  };

  const [activeTab, setActiveTab] = useState<TabType>(() => {
      return getDeepLinkUser() ? 'profile' : 'home';
  });
  const [viewProfileId, setViewProfileId] = useState<string>(() => {
      return getDeepLinkUser() || 'me';
  });

  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [myId, setMyId] = useState<string>('');
  const [lang, setLang] = useState<Language>('ar');
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [isUiVisible, setIsUiVisible] = useState(true);
  
  // Notification State
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [hasNewNoti, setHasNewNoti] = useState(false);

  const [liveInitialMode, setLiveInitialMode] = useState<'view' | 'setup'>('view');
  const [myStory, setMyStory] = useState<VideoItem | null>(null);
  
  // Date Warning State
  const [dateWarning, setDateWarning] = useState<string | null>(null);

  const voiceRef = useRef<VoiceCommanderRef>(null);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    notifications: true,
    sound: true
  });

  const t = translations[lang] || translations.ar;

  useEffect(() => {
    // 1. Check Login
    const savedName = localStorage.getItem('hisee_user_name');
    const firebaseUser = authService.getCurrentUser();
    
    if (savedName || firebaseUser) {
         // setIsAuthenticated(true); // Uncomment to enable persistent login logic if desired
    }

    // 2. Check Permissions from Previous Sessions
    const storedPerms = localStorage.getItem('hisee_permissions_granted');
    if (storedPerms === 'true') {
        setPermissionsGranted(true);
    }

    // Check for future date issue which breaks SSL
    const year = new Date().getFullYear();
    if (year > 2025) {
        setDateWarning(`تنبيه: تاريخ جهازك (${year}) غير صحيح. هذا يقطع الاتصال بالسيرفر. اضبط الوقت.`);
    }

    // Initialize Services
    peerService.init(
        (id) => { setMyId(id); }, 
        (msg, senderId) => { },
        (data) => {
            if (data.type === 'FRIEND_REQUEST') {
                const newNoti: NotificationItem = {
                    id: Date.now().toString(),
                    type: 'friend_request',
                    fromUserId: data.senderId,
                    fromUserName: data.payload?.name || 'مستخدم',
                    fromUserAvatar: data.payload?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.senderId}`,
                    timestamp: 'الآن',
                    isRead: false
                };
                setNotifications(prev => [newNoti, ...prev]);
                setHasNewNoti(true);
                if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            } 
            else if (data.type === 'REQUEST_ACCEPTED') {
                const friend = data.payload;
                const newChat: Chat = {
                    id: data.senderId,
                    user: {
                        id: data.senderId,
                        name: friend.name,
                        avatar: friend.avatar,
                        status: 'online'
                    },
                    lastMessage: 'تم قبول طلب الصداقة! 🎉',
                    timestamp: 'الآن',
                    unreadCount: 1,
                    isOnline: true
                };
                db.saveChat(newChat);
                
                const newNoti: NotificationItem = {
                    id: Date.now().toString(),
                    type: 'request_accepted',
                    fromUserId: data.senderId,
                    fromUserName: friend.name,
                    fromUserAvatar: friend.avatar,
                    timestamp: 'الآن',
                    isRead: false
                };
                setNotifications(prev => [newNoti, ...prev]);
                setHasNewNoti(true);
            }
        }
    );

    videoStore.getAllVideos().then(savedVideos => {
        if (savedVideos.length > 0) {
            setVideos(prev => [...savedVideos, ...prev]);
        }
    }).catch(err => console.error("Failed to load videos:", err));

  }, []);

  const handleLogin = (name: string, isDev: boolean) => {
      setIsAuthenticated(true);
  };

  const handlePermissionsGranted = () => {
      setPermissionsGranted(true);
  };

  const handlePublish = async (videoData: any) => {
    const newVideo: VideoItem = {
      id: `vid-${Date.now()}`,
      url: videoData.url, 
      user: 'أنا',
      userId: myId,
      userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${myId}`,
      likes: 0,
      comments: [],
      shares: 0,
      saves: 0,
      desc: videoData.description || "لحظة إبداعية جديدة من HiSee",
      music: videoData.music || 'Original Sound - HiSee Pro',
      audioSettings: {
        ...videoData.audioSettings,
        autoEnhance: true
      },
      isFollowed: false 
    };

    if (videoData.fileBlob) {
        try {
            await videoStore.saveVideo(newVideo, videoData.fileBlob);
        } catch (e) {
            console.error("Failed to save video persistence:", e);
        }
    }

    if (videoData.target === 'story' || videoData.target === 'both') {
      setMyStory(newVideo);
    }

    if (videoData.target === 'feed' || videoData.target === 'both') {
      setVideos([newVideo, ...videos]);
    }

    setActiveTab('home');
    setIsUiVisible(true);
  };

  const toggleUi = () => setIsUiVisible(prev => !prev);

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat);
    setIsUiVisible(false); 
  };

  const handleBackFromChat = () => {
    setSelectedChat(null);
    setIsUiVisible(true); 
  };

  const handleViewUserProfile = (userId: string) => {
    setViewProfileId(userId);
    setActiveTab('profile');
  };

  const handleViewMyProfile = () => {
    setViewProfileId(myId || 'me');
    setActiveTab('profile');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <VideosView 
                  videos={videos} 
                  onNavigate={(tab) => {
                      if (tab === 'live') setLiveInitialMode('view');
                      setActiveTab(tab);
                  }} 
                  onViewProfile={handleViewUserProfile} 
                  isUiVisible={isUiVisible} 
                  onToggleUi={toggleUi} 
               />;
      case 'post':
        return <PostCreation onBack={() => setActiveTab('home')} onPublish={handlePublish} />;
      case 'chats':
        return (
          <div className="flex flex-1 overflow-hidden bg-[#0a0c10]">
            <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-96 border-l border-white/5`}>
              <ChatList 
                onSelectChat={handleChatSelect} 
                activeChatId={selectedChat?.id} 
                onGoToProfile={handleViewMyProfile} 
                onViewUserProfile={handleViewUserProfile}
                onCreateStory={() => setActiveTab('post')}
                myStory={myStory}
                myId={myId}
                isUiVisible={isUiVisible}
                onToggleUi={toggleUi}
              />
            </div>
            <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1`}>
              {selectedChat ? 
                <ChatWindow 
                    chat={selectedChat} 
                    onBack={handleBackFromChat} 
                    myId={myId} 
                    isUiVisible={isUiVisible}
                    onToggleUi={toggleUi}
                /> : 
              <div className="flex-1 flex flex-col items-center justify-center text-slate-700" onClick={toggleUi}>
                <Heart size={40} strokeWidth={0.5} className="mb-4 opacity-5 text-rose-500" />
                <span className="text-[10px] font-bold uppercase tracking-[0.5em] italic opacity-10">HiSee الإبداع</span>
              </div>}
            </div>
          </div>
        );
      case 'live':
        return <LiveFeed onBack={() => setActiveTab('home')} initialMode={liveInitialMode} />;
      case 'ai_assistant':
        return <div className="flex-1 p-6 md:p-12 bg-black/40"><AIChat lang={lang} /></div>;
      case 'profile':
        return <ProfileView 
                  myId={myId} 
                  userId={viewProfileId}
                  onBack={() => setActiveTab('home')} 
                  lang={lang} 
                  onToggleVoice={() => voiceRef.current?.toggleListening()} 
                  isUiVisible={isUiVisible}
                  onToggleUi={toggleUi}
               />;
      case 'settings':
        return <SettingsView 
                  lang={lang} 
                  setLang={setLang} 
                  settings={settings} 
                  setSettings={setSettings} 
                  onBack={() => setActiveTab('home')} 
                  myId={myId} 
               />;
      case 'notifications':
        return <NotificationsView 
                    notifications={notifications}
                    onBack={() => { setActiveTab('home'); setHasNewNoti(false); }} 
                    isUiVisible={isUiVisible}
                    onToggleUi={toggleUi}
                    myId={myId}
                />;
      default:
        return <VideosView 
                  videos={videos} 
                  onNavigate={(tab) => {
                      if (tab === 'live') setLiveInitialMode('view');
                      setActiveTab(tab);
                  }} 
                  onViewProfile={handleViewUserProfile} 
                  isUiVisible={true} 
                  onToggleUi={toggleUi} 
               />;
    }
  };

  const navItems = [
    { 
      id: 'home', 
      icon: <ModernHomeIcon size={22} />, 
      label: t.home 
    }, 
    { 
      id: 'chats', 
      icon: <ModernMessageIcon size={22} />, 
      label: t.messages 
    },
    { 
      id: 'live', 
      icon: (
        <div className="relative flex items-center justify-center w-8 h-8">
           <div className="absolute inset-[-7px] animate-[spin_8s_linear_infinite]">
             <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_0_4px_rgba(250,204,21,0.4)]">
                <defs>
                   <linearGradient id="modernSunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#facc15" /> 
                      <stop offset="50%" stopColor="#fbbf24" /> 
                      <stop offset="100%" stopColor="#f59e0b" /> 
                   </linearGradient>
                </defs>
                {[...Array(8)].map((_, i) => (
                  <rect 
                    key={i} 
                    x="29" y="0" width="6" height="14" rx="3" 
                    fill="url(#modernSunGrad)" 
                    transform={`rotate(${i * 45} 32 32)`} 
                    className="opacity-90"
                  />
                ))}
                <circle cx="32" cy="32" r="18" stroke="url(#modernSunGrad)" strokeWidth="1.5" fill="none" strokeDasharray="4 4" opacity="0.3" />
             </svg>
           </div>
           <div className="absolute inset-0 bg-yellow-400/5 rounded-full blur-sm animate-pulse"></div>
           <div className="relative z-10 drop-shadow-md transform transition-transform hover:scale-105">
             <MultiColorRadioIcon size={20} />
           </div>
        </div>
      ), 
      label: t.live 
    },
    { 
      id: 'settings', 
      icon: <ModernSettingsIcon size={22} />, 
      label: t.settings 
    }
  ];

  const isFullScreenMode = activeTab === 'post' || activeTab === 'live' || (activeTab === 'chats' && selectedChat);

  // 1. AUTH CHECK
  if (!isAuthenticated) {
      return <LoginView onLogin={handleLogin} />;
  }

  // 2. PERMISSIONS CHECK (Only if authenticated)
  if (!permissionsGranted) {
      return <PermissionsView onGranted={handlePermissionsGranted} />;
  }

  // 3. MAIN APP
  return (
    <div 
      className={`flex h-screen w-full bg-[#0a0c10] text-slate-200 overflow-hidden font-light ${lang === 'ar' ? 'rtl' : 'ltr'}`} 
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Date Warning Banner */}
      {dateWarning && (
          <div className="fixed top-0 left-0 right-0 bg-amber-600 text-white text-xs font-bold text-center py-2 z-[9999] flex items-center justify-center gap-2 shadow-lg animate-in slide-in-from-top">
              <WifiOff size={16} /> {dateWarning}
          </div>
      )}

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {renderContent()}
      </main>

      <VoiceCommander ref={voiceRef} lang={lang as 'ar' | 'en'} onNavigate={setActiveTab} />

      {/* Top Navbar for Notifications (Global) - Only show badge if hasNewNoti */}
      {hasNewNoti && !isFullScreenMode && activeTab !== 'notifications' && (
          <button 
            onClick={() => setActiveTab('notifications')}
            className="fixed top-6 left-6 z-[120] w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center shadow-2xl animate-bounce"
          >
              <Bell size={24} className="text-white" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full"></span>
          </button>
      )}

      <nav 
        className={`fixed bottom-0 left-0 right-0 h-24 bg-black/40 backdrop-blur-3xl border-t border-white/5 flex items-center justify-around px-8 z-[200] transition-all duration-500 transform ${(!isFullScreenMode && isUiVisible) ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {navItems.map(item => (
          <button 
            key={item.id} 
            onClick={(e) => { 
                e.stopPropagation(); 
                if (item.id === 'live') {
                    setLiveInitialMode('setup');
                }
                setActiveTab(item.id as TabType); 
            }} 
            className={`flex flex-col items-center gap-1 transition-all duration-500 ${activeTab === item.id ? 'text-white scale-110' : 'text-white/20 hover:text-white/40'}`}
          >
            <div className={`p-2 rounded-xl ${activeTab === item.id ? 'bg-white/5' : ''}`}>
              {item.icon}
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
        
        <button 
          onClick={(e) => { e.stopPropagation(); handleViewMyProfile(); }}
          className={`w-10 h-10 rounded-xl border-2 transition-all overflow-hidden ${activeTab === 'profile' && viewProfileId === (myId || 'me') ? 'border-emerald-500 scale-110' : 'border-white/10 opacity-40 hover:opacity-100'}`}
        >
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${myId}`} className="w-full h-full bg-slate-800 object-cover" alt="me" />
        </button>
      </nav>
    </div>
  );
};

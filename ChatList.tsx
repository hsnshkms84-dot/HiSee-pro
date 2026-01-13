
import React, { useState, useEffect } from 'react';
import { Chat, VideoItem, User } from '../types';
import { db } from '../services/db';
import { Search, Plus, UserPlus, MessageSquarePlus, Users, Sparkles, Bot, X, Heart, Check, ArrowUpRight, Copy, Share, QrCode, Link2, Send, Share2 } from 'lucide-react';
import { peerService } from '../services/peerService';
import ContactsView from './ContactsView';
import { translations } from '../translations';

interface Props {
  onSelectChat: (chat: Chat) => void;
  activeChatId?: string;
  onGoToProfile: () => void;
  onViewUserProfile: (userId: string) => void; 
  onCreateStory: () => void; 
  myStory: VideoItem | null; 
  myId: string;
  isUiVisible: boolean;
  onToggleUi: () => void;
}

const ChatList: React.FC<Props> = ({ onSelectChat, activeChatId, onGoToProfile, onViewUserProfile, onCreateStory, myStory, myId, isUiVisible, onToggleUi }) => {
  const t = translations.ar;
  const [chats, setChats] = useState<Chat[]>([]);
  const [botChat, setBotChat] = useState<Chat | null>(null);
  const [search, setSearch] = useState('');
  
  // Add Friend / Invite Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteLink, setInviteLink] = useState('');

  const [mode, setMode] = useState<'chats' | 'contacts'>('chats');
  
  // Story State
  const [activeStory, setActiveStory] = useState<Chat | VideoItem | null>(null);

  const generateLink = () => {
      // Use full href to ensure compatibility with preview environments
      const currentUrl = window.location.href;
      const cleanUrl = currentUrl.split('#')[0];
      return `${cleanUrl}#u=${myId}`;
  };

  useEffect(() => {
    const updateChats = () => {
        const list = db.getChats();
        const bot = list.find(c => c.id === 'hisee-ai-bot');
        if (bot) setBotChat(bot);

        const otherChats = list.filter(c => c.id !== 'hisee-ai-bot');
        const sortedList = [...otherChats].sort((a, b) => {
            if (a.isOnline && !b.isOnline) return -1;
            if (!a.isOnline && b.isOnline) return 1;
            return 0;
        });
        setChats(sortedList);
    };

    updateChats();
    
    if (myId) {
        setInviteLink(generateLink());
    }
    
    const interval = setInterval(updateChats, 2000);
    return () => clearInterval(interval);
  }, [myId]);

  const handleCopyLink = () => {
      navigator.clipboard.writeText(inviteLink);
      alert('تم نسخ رابط الدعوة الخاص بك! ✅');
  };

  const handleShare = async () => {
      const shareData = {
          title: 'HiSee Pro',
          text: `انضم إلي في HiSee Pro! تواصل معي مباشرة عبر هذا الرابط:`,
          url: inviteLink
      };

      if (navigator.share && navigator.canShare(shareData)) {
          try { await navigator.share(shareData); } catch (e) {}
      } else {
          handleCopyLink();
      }
  };

  const filteredChats = chats.filter(c => 
    c.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const isMyStoryActive = activeStory && 'url' in activeStory; 

  return (
    <div 
        className="flex flex-col h-full bg-[#0a0c10] border-l border-white/5 select-none relative overflow-hidden"
        onClick={(e) => {
            if (!(e.target as HTMLElement).closest('button') && !(e.target as HTMLElement).closest('input')) {
                onToggleUi();
            }
        }}
    >
      <div className="p-4 space-y-4 shrink-0 transition-all duration-300" style={{ opacity: isUiVisible ? 1 : 0.5 }}>
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
               <h2 className="text-xl font-black italic text-white tracking-tighter uppercase">{mode === 'chats' ? 'الدردشات' : 'جهات الاتصال'}</h2>
               {mode === 'chats' && botChat && (
                   <button 
                       onClick={(e) => { e.stopPropagation(); onSelectChat(botChat); }}
                       className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${activeChatId === botChat.id ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white'}`}
                       title="مساعد HiSee"
                   >
                       <Bot size={18} />
                   </button>
               )}
           </div>
           
           <div className="flex gap-2">
             <button 
                onClick={(e) => { e.stopPropagation(); setShowInviteModal(true); setInviteLink(generateLink()); }}
                className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 active:scale-90 transition-all animate-pulse"
                aria-label={t.addFriend}
             >
               <UserPlus size={18} strokeWidth={2.5} aria-hidden="true" />
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); setMode(mode === 'chats' ? 'contacts' : 'chats'); }}
                className="w-9 h-9 bg-white/5 rounded-xl flex items-center justify-center text-white shadow-lg shadow-white/5 active:scale-90 transition-all border border-white/10"
                aria-label={mode === 'chats' ? t.viewContacts : t.viewChats}
             >
               <Users size={18} strokeWidth={2.5} aria-hidden="true" />
             </button>
           </div>
        </div>

        {mode === 'chats' && (
          <div className="relative group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={14} aria-hidden="true" />
              <input 
                  type="text" 
                  placeholder="البحث..."
                  value={search}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 pr-10 pl-4 text-[11px] font-bold text-white placeholder:text-slate-600 focus:border-emerald-500/30 outline-none transition-all"
              />
          </div>
        )}

        {/* Stories Section */}
        {mode === 'chats' && (
          <div className="flex flex-col gap-2">
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">القصص</h3>
             <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 items-center">
                
                <div 
                    className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group" 
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        if (myStory) setActiveStory(myStory); 
                        else onCreateStory(); 
                    }}
                >
                    <div className={`relative w-[56px] h-[56px] rounded-full p-[2px] ${myStory ? 'bg-gradient-to-tr from-emerald-500 via-rose-500 to-yellow-500 animate-spin-slow' : 'border-2 border-dashed border-slate-700'}`}>
                        <div className="w-full h-full rounded-full bg-[#0a0c10] overflow-hidden flex items-center justify-center relative">
                            {myStory && myStory.url ? (
                                <>
                                  <video src={myStory.url} className="w-full h-full object-cover opacity-80" muted />
                                  <div className="absolute inset-0 bg-black/20"></div>
                                </>
                            ) : (
                                <Plus size={20} className="text-slate-500 group-hover:text-emerald-500 transition-colors" />
                            )}
                        </div>
                        {!myStory && (
                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0a0c10] flex items-center justify-center text-white">
                                <Plus size={10} strokeWidth={4} />
                            </div>
                        )}
                    </div>
                    <span className="text-[9px] font-black text-slate-300">قصتي</span>
                </div>
                
                {chats.map(chat => (
                <div key={chat.id} className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group" onClick={(e) => { e.stopPropagation(); setActiveStory(chat); }}>
                    <div className={`p-[2px] rounded-full ${chat.isOnline ? 'bg-gradient-to-tr from-emerald-500 to-cyan-500' : 'bg-slate-700'}`}>
                        <div className="w-[52px] h-[52px] rounded-full bg-[#0a0c10] border-2 border-[#0a0c10] overflow-hidden">
                        <img src={chat.user.avatar} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={chat.user.name} />
                        </div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 truncate w-14 text-center">{chat.user.name.split(' ')[0]}</span>
                </div>
                ))}
             </div>
          </div>
        )}
      </div>

      {mode === 'chats' ? (
        <div className="flex-1 overflow-y-auto no-scrollbar px-3 space-y-1">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-2 mt-1">جميع الأصدقاء</h3>
          
          {filteredChats.length === 0 && !botChat ? (
            <div className="py-20 text-center opacity-50 flex flex-col items-center">
              <Sparkles size={40} className="mb-4 text-emerald-500" />
              <p className="text-xs font-black uppercase tracking-widest mb-2">قائمتك فارغة تماماً!</p>
              <button 
                onClick={() => setShowInviteModal(true)}
                className="text-[10px] bg-white/10 px-4 py-2 rounded-xl hover:bg-white/20 transition-all font-bold"
              >
                  اضغط لدعوة أصدقاء حقيقيين
              </button>
            </div>
          ) : (
            filteredChats.map((chat) => (
                <div 
                  key={chat.id}
                  onClick={(e) => { e.stopPropagation(); onSelectChat(chat); }}
                  className={`flex items-center gap-3 p-3 rounded-[1.5rem] cursor-pointer transition-all border ${
                    activeChatId === chat.id 
                    ? 'bg-emerald-500/10 border-emerald-500/20 shadow-inner' 
                    : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img 
                      src={chat.user.avatar} 
                      className="w-12 h-12 rounded-xl bg-slate-800 border border-white/5 transition-all object-cover" 
                      alt={chat.user.name} 
                    />
                    {chat.isOnline ? (
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 border-2 bg-emerald-500 rounded-full border-[#0a0c10] shadow-[0_0_8px_#10b981]"></div>
                    ) : (
                       <div className="absolute -bottom-1 -right-1 w-3 h-3 border-2 bg-slate-600 rounded-full border-[#0a0c10]"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0 text-start">
                    <div className="flex justify-between items-center mb-0.5">
                      <h4 className="font-black text-white text-xs truncate tracking-tight">{chat.user.name}</h4>
                      <span className="text-[9px] font-bold text-slate-600 uppercase whitespace-nowrap">{chat.timestamp}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <p className={`truncate font-medium text-[10px] ${chat.unreadCount > 0 ? 'text-white' : 'text-slate-500'}`}>{chat.lastMessage}</p>
                      {chat.unreadCount > 0 && (
                        <span className="bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-emerald-500/30">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
            ))
          )}
        </div>
      ) : (
        <ContactsView 
          onSelectChat={(contact) => { 
            onSelectChat(contact); 
            setMode('chats');
          }} 
          onViewUserProfile={onViewUserProfile}
          onBack={() => setMode('chats')} 
        />
      )}

      {/* Real Invite Modal - PRO CARD STYLE */}
      {showInviteModal && (
        <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col animate-in fade-in zoom-in-95 duration-200 justify-center items-center p-6" onClick={(e) => e.stopPropagation()}>
           <div className="w-full max-w-sm bg-gradient-to-b from-slate-800 to-black border border-white/10 rounded-[2.5rem] p-1 shadow-2xl relative overflow-hidden">
               {/* Card Content */}
                <div className="bg-[#0f0f10] rounded-[2.3rem] p-6 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-b-[50%] blur-xl pointer-events-none"></div>
                    
                    <button onClick={() => setShowInviteModal(false)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 text-white z-20"><X size={18}/></button>

                    <div className="relative z-10">
                        <h3 className="text-xl font-black text-white italic tracking-tighter mb-6">بطاقة دعوة خاصة</h3>
                        
                        <div className="bg-white p-2 rounded-3xl w-48 h-48 mx-auto mb-6 shadow-xl relative group">
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(inviteLink)}&bgcolor=ffffff&color=000000&margin=10`} 
                                alt="QR Code" 
                                className="w-full h-full object-contain rounded-2xl"
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-white p-1 rounded-full shadow-lg">
                                    <div className="w-8 h-8 bg-[#0a0c10] rounded-full flex items-center justify-center">
                                        <span className="text-emerald-500 font-black text-[8px]">HS</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5 flex items-center gap-3 mb-6">
                            <Link2 size={16} className="text-emerald-500" />
                            <p className="text-[10px] text-white font-mono flex-1 truncate font-bold dir-ltr select-all">{inviteLink}</p>
                            <button onClick={handleCopyLink} className="bg-white/10 p-2 rounded-lg hover:bg-white/20 text-white active:scale-95 transition-transform"><Copy size={14} /></button>
                        </div>

                        <button 
                            onClick={handleShare}
                            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-600/30 hover:scale-105 transition-transform flex items-center justify-center gap-3"
                        >
                            <Share2 size={18} /> مشاركة البطاقة
                        </button>
                    </div>
                </div>
           </div>
        </div>
      )}

      {/* Story Viewer Overlay */}
      {activeStory && (
        <div className="fixed inset-0 z-[300] bg-black flex flex-col animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="absolute top-0 inset-x-0 h-1 flex gap-1 p-2 z-20">
                <div className="h-full flex-1 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white animate-[width_5s_linear] w-full"></div>
                </div>
            </div>
            
            <div className="absolute top-6 left-4 right-4 flex justify-between items-center z-20">
                <div className="flex items-center gap-3">
                   <img 
                     src={isMyStoryActive ? (activeStory as VideoItem).userAvatar : (activeStory as Chat).user.avatar} 
                     className="w-10 h-10 rounded-full border border-white/20" 
                     alt="" 
                   />
                   <div>
                       <h4 className="font-bold text-white text-sm">
                         {isMyStoryActive ? 'قصتي' : (activeStory as Chat).user.name}
                       </h4>
                       <span className="text-[10px] text-white/70">منذ دقيقة</span>
                   </div>
                </div>
                <button onClick={() => setActiveStory(null)} className="p-2 text-white/80 hover:text-white"><X size={24} /></button>
            </div>

            <div className="flex-1 relative flex items-center justify-center bg-slate-900">
               {isMyStoryActive && (activeStory as VideoItem).url ? (
                 <video 
                    src={(activeStory as VideoItem).url} 
                    autoPlay 
                    className="w-full h-full object-cover" 
                    playsInline 
                 />
               ) : (
                 <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-slate-900 to-rose-900 flex items-center justify-center">
                     <p className="text-2xl font-black italic text-white/20 uppercase tracking-[0.5em]">قصة {(activeStory as Chat).user.name}</p>
                 </div>
               )}
            </div>

            <div className="absolute bottom-0 inset-x-0 p-4 pb-8 bg-gradient-to-t from-black/80 to-transparent z-20 flex gap-4">
                <input placeholder="أرسل رداً..." className="flex-1 bg-transparent border border-white/30 rounded-full px-6 py-3 text-white placeholder:text-white/50 outline-none focus:border-white" />
                <button className="p-3 rounded-full bg-white/10 text-white"><Heart size={20} /></button>
                <button className="p-3 rounded-full bg-white/10 text-white"><SendIcon size={20} /></button>
            </div>
        </div>
      )}
    </div>
  );
};

const SendIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
);

export default ChatList;

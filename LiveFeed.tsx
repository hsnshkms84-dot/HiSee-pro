
import React, { useEffect, useRef, useState } from 'react';
import { 
  Heart, Gift, X, Trophy, Send, SmilePlus, Share, Users, ArrowRight, Settings2, Package, Coins, Rocket,
  Plus, MoreHorizontal, Flag, ShieldAlert, Sparkles, Music2, Globe, Check, Volume2, Menu,
  Copy, Link2, Smartphone, MonitorPlay, Ban, EyeOff, MessageCircle, AlertTriangle, Camera, Star, MoreVertical, LayoutGrid, Video, Mic,
  Wand2, Aperture, SwitchCamera, Image, Droplets, Palette, Radio, Layers, Sun
} from 'lucide-react';
import { LiveStream, Challenge, Comment } from '../types';
import { MOCK_STREAMS, EMOJI_STICKERS, PREMIUM_LIVE_GIFTS } from '../data/mockData';
import { FILTERS } from './PostCreation'; 
import { translations } from '../translations';

interface Props {
  onBack: () => void;
  initialMode?: 'view' | 'setup';
}

// --- New Configuration Data ---

const BEAUTY_MODES = [
  { id: 'off', name: 'طبيعي', style: '' },
  { id: 'smooth', name: 'تنعيم', style: 'contrast(0.95) brightness(1.1) saturate(1.05) blur(0.5px)' },
  { id: 'whiten', name: 'تبييض', style: 'brightness(1.2) contrast(1.05) saturate(0.9)' },
  { id: 'rosy', name: 'توريد', style: 'contrast(1.05) brightness(1.1) saturate(1.2) hue-rotate(-5deg)' },
  { id: 'smart', name: 'سمارت', style: 'contrast(1.1) brightness(1.1) saturate(1.1) sepia(0.1)' },
];

const BACKGROUND_OPTIONS = [
  { id: 'none', name: 'بدون', type: 'none', css: '' },
  { id: 'blur', name: 'عزل', type: 'blur', css: 'blur(8px)' }, // Simulation
  { id: 'office', name: 'تدرج 1', type: 'image', src: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=200&q=80' },
  { id: 'studio', name: 'تدرج 2', type: 'image', src: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=200&q=80' },
  { id: 'space', name: 'فضاء', type: 'image', src: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=200&q=80' },
  { id: 'neon', name: 'نيون', type: 'image', src: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=200&q=80' },
];

const LiveSetupView: React.FC<{ onStart: () => void; onBack: () => void; onViewStreams: () => void }> = ({ onStart, onBack, onViewStreams }) => {
  const [title, setTitle] = useState('');
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  
  // Active Menu State
  const [activeMenu, setActiveMenu] = useState<'none' | 'filters' | 'beauty' | 'background'>('none');
  
  // Selections
  const [activeFilter, setActiveFilter] = useState(FILTERS[0]);
  const [activeBeauty, setActiveBeauty] = useState(BEAUTY_MODES[0]);
  const [activeBackground, setActiveBackground] = useState(BACKGROUND_OPTIONS[0]);

  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // Compose CSS Filters
  const combinedStyle = `
    ${activeFilter.filter} 
    ${activeBeauty.style} 
    ${activeBackground.id === 'blur' ? activeBackground.css : ''}
  `.trim();

  const enableCamera = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: facingMode } 
        });
        setIsCameraOn(true);
        setTimeout(() => {
            if (videoPreviewRef.current) {
                videoPreviewRef.current.srcObject = stream;
            }
        }, 100);
    } catch (e) {
        alert("تعذر الوصول للكاميرا. يرجى التحقق من الأذونات.");
    }
  };

  const switchCamera = async () => {
      if (!isCameraOn) return;
      const newMode = facingMode === 'user' ? 'environment' : 'user';
      setFacingMode(newMode);
      
      if (videoPreviewRef.current && videoPreviewRef.current.srcObject) {
          const stream = videoPreviewRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(t => t.stop());
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: newMode } 
        });
        if (videoPreviewRef.current) {
            videoPreviewRef.current.srcObject = stream;
        }
      } catch (e) {
          console.error(e);
      }
  };

  const handleStartLive = () => {
      const currentBalance = parseInt(localStorage.getItem('hisee_wallet_balance') || '5000');
      const reward = 500;
      localStorage.setItem('hisee_wallet_balance', (currentBalance + reward).toString());
      
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      alert(`مبروك! حصلت على ${reward} عملة لبدء البث المباشر 🎥💰`);
      onStart();
  };

  const toggleMenu = (menu: 'filters' | 'beauty' | 'background') => {
      if (activeMenu === menu) setActiveMenu('none');
      else setActiveMenu(menu);
  };

  const handleBackgroundSelect = (bg: typeof BACKGROUND_OPTIONS[0]) => {
      setActiveBackground(bg);
      if (bg.type === 'image') {
          // Simulation Toast since real background replacement requires Heavy AI models
          // alert(`تم تفعيل خلفية: ${bg.name} (محاكاة)`);
      }
  };

  return (
    <div className="h-full w-full bg-[#0a0c10] flex flex-col relative overflow-hidden animate-in fade-in">
       
       {/* Background / Camera Layer */}
       <div className="absolute inset-0 z-0 bg-slate-900">
           {isCameraOn ? (
               <video 
                 ref={videoPreviewRef}
                 autoPlay 
                 muted 
                 playsInline 
                 className={`w-full h-full object-cover transition-all duration-500 ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                 style={{ filter: combinedStyle }}
               />
           ) : (
               <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-black">
                   <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center animate-pulse mb-6">
                       <Camera size={48} className="text-white/20" />
                   </div>
                   <p className="text-white/40 text-sm font-bold uppercase tracking-widest">الكاميرا مغلقة</p>
               </div>
           )}
           {/* Dark Gradient Overlay for UI readability */}
           <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none"></div>
       </div>

       {/* Top Bar */}
       <div className="relative z-50 flex justify-between items-center p-6">
          <button onClick={onBack} className="w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all"><X size={20} /></button>
          <div className="bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
              <h2 className="text-xs font-black text-white uppercase tracking-widest">إعداد البث</h2>
          </div>
          <div className="w-10"></div>
       </div>

       {/* Main Content Area */}
       <div className="relative z-40 flex-1 flex flex-col justify-end pb-8 px-6 gap-6">
           
           {!isCameraOn ? (
               <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
                   <button 
                     onClick={enableCamera}
                     className="pointer-events-auto bg-white text-black px-8 py-4 rounded-full font-black uppercase tracking-widest shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform flex items-center gap-3"
                   >
                       <Camera size={20} /> فتح الكاميرا
                   </button>
               </div>
           ) : (
               /* Sidebar Tools (Right Side) */
               <div className="absolute top-20 right-4 flex flex-col gap-4">
                   <button onClick={switchCamera} className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full flex flex-col items-center justify-center text-white border border-white/10 shadow-lg active:scale-90 transition-all">
                       <SwitchCamera size={20} />
                       <span className="text-[8px] font-bold mt-0.5">قلب</span>
                   </button>
                   
                   <button 
                     onClick={() => toggleMenu('beauty')} 
                     className={`w-12 h-12 backdrop-blur-md rounded-full flex flex-col items-center justify-center border shadow-lg active:scale-90 transition-all ${activeMenu === 'beauty' ? 'bg-rose-500 text-white border-rose-400' : 'bg-black/40 text-white border-white/10'}`}
                   >
                       <Sparkles size={20} />
                       <span className="text-[8px] font-bold mt-0.5">جمال</span>
                   </button>

                   <button 
                     onClick={() => toggleMenu('filters')} 
                     className={`w-12 h-12 backdrop-blur-md rounded-full flex flex-col items-center justify-center border shadow-lg active:scale-90 transition-all ${activeMenu === 'filters' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-black/40 text-white border-white/10'}`}
                   >
                       <Palette size={20} />
                       <span className="text-[8px] font-bold mt-0.5">فلاتر</span>
                   </button>

                   <button 
                     onClick={() => toggleMenu('background')} 
                     className={`w-12 h-12 backdrop-blur-md rounded-full flex flex-col items-center justify-center border shadow-lg active:scale-90 transition-all ${activeMenu === 'background' ? 'bg-blue-500 text-white border-blue-400' : 'bg-black/40 text-white border-white/10'}`}
                   >
                       <Layers size={20} />
                       <span className="text-[8px] font-bold mt-0.5">خلفية</span>
                   </button>
               </div>
           )}

           {/* MENUS */}
           {isCameraOn && activeMenu !== 'none' && (
               <div className="w-full bg-black/60 backdrop-blur-xl rounded-[2rem] border border-white/10 p-4 animate-in slide-in-from-bottom-4 mb-2">
                   
                   {/* 1. Color Filters */}
                   {activeMenu === 'filters' && (
                       <div className="flex flex-col gap-2">
                           <div className="flex justify-between items-center text-white/50 text-[10px] uppercase font-bold px-2">
                               <span>تدرجات سينمائية</span>
                               <Palette size={12} />
                           </div>
                           <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                                {FILTERS.map(f => (
                                    <button 
                                        key={f.id} 
                                        onClick={() => setActiveFilter(f)}
                                        className={`shrink-0 flex flex-col items-center gap-2 p-2 rounded-2xl border transition-all ${activeFilter.id === f.id ? 'bg-emerald-600/80 border-emerald-400 scale-105' : 'bg-white/5 border-white/10'}`}
                                    >
                                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20">
                                            <div className="w-full h-full bg-cover bg-center" style={{ filter: f.filter, backgroundImage: 'url(https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=100&q=80)' }}></div>
                                        </div>
                                        <span className="text-[9px] font-bold text-white">{f.name}</span>
                                    </button>
                                ))}
                           </div>
                       </div>
                   )}

                   {/* 2. Beauty Modes */}
                   {activeMenu === 'beauty' && (
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center text-white/50 text-[10px] uppercase font-bold px-2">
                                <span>تحسين المظهر</span>
                                <Sparkles size={12} />
                            </div>
                            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                                {BEAUTY_MODES.map(b => (
                                    <button 
                                        key={b.id} 
                                        onClick={() => setActiveBeauty(b)}
                                        className={`shrink-0 flex flex-col items-center gap-2 p-2 px-4 rounded-2xl border transition-all ${activeBeauty.id === b.id ? 'bg-rose-600 border-rose-400' : 'bg-white/5 border-white/10'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activeBeauty.id === b.id ? 'bg-white text-rose-600' : 'bg-white/10 text-white'}`}>
                                            {b.id === 'off' ? <X size={20} /> : <Sparkles size={20} />}
                                        </div>
                                        <span className="text-[10px] font-bold text-white">{b.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                   )}

                   {/* 3. Backgrounds */}
                   {activeMenu === 'background' && (
                       <div className="flex flex-col gap-2">
                           <div className="flex justify-between items-center text-white/50 text-[10px] uppercase font-bold px-2">
                               <span>عزل واستبدال (محاكاة)</span>
                               <Layers size={12} />
                           </div>
                           <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                                {BACKGROUND_OPTIONS.map(bg => (
                                    <button 
                                        key={bg.id} 
                                        onClick={() => handleBackgroundSelect(bg)}
                                        className={`shrink-0 flex flex-col items-center gap-2 p-1.5 rounded-2xl border transition-all ${activeBackground.id === bg.id ? 'bg-blue-600/80 border-blue-400 scale-105' : 'bg-white/5 border-white/10'}`}
                                    >
                                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20 bg-black flex items-center justify-center relative">
                                            {bg.type === 'none' && <Ban size={20} className="text-white/50" />}
                                            {bg.type === 'blur' && <div className="w-full h-full bg-slate-700 blur-[2px]"></div>}
                                            {bg.type === 'image' && <img src={bg.src} className="w-full h-full object-cover" alt={bg.name} />}
                                            {activeBackground.id === bg.id && <div className="absolute inset-0 bg-blue-500/40 flex items-center justify-center"><Check size={20} className="text-white drop-shadow-md" strokeWidth={3} /></div>}
                                        </div>
                                        <span className="text-[9px] font-bold text-white">{bg.name}</span>
                                    </button>
                                ))}
                           </div>
                       </div>
                   )}
               </div>
           )}

           {/* Title Input */}
           <div className="w-full">
                <input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ضع عنواناً جذاباً للبث..." 
                    className="w-full bg-black/40 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center text-white font-bold placeholder:text-white/50 outline-none focus:border-rose-500 focus:bg-black/60 transition-all"
                />
           </div>

           {/* Actions */}
           <div className="flex flex-col gap-3">
               <button 
                 onClick={handleStartLive}
                 disabled={!title.trim()}
                 className={`w-full py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all shadow-xl flex items-center justify-center gap-3 ${title.trim() ? 'bg-rose-600 text-white hover:scale-105 shadow-rose-600/30' : 'bg-white/10 text-white/30 border border-white/5'}`}
               >
                  <Radio size={20} className={title.trim() ? 'animate-pulse' : ''} />
                  بدء البث (+500 عملة)
               </button>
               
               <button onClick={onViewStreams} className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 text-xs font-bold transition-all flex items-center justify-center gap-2">
                  الانتقال لوضع المشاهدة <MonitorPlay size={14} />
               </button>
           </div>
       </div>
    </div>
  );
};

const BroadcastView: React.FC<{ onClose: () => void; challenge: Challenge | null; onStartChallenge: () => void }> = ({ onClose, challenge, onStartChallenge }) => {
   return (
      <div className="h-full w-full bg-slate-900 relative">
          {/* Mock Camera Feed */}
          <div className="absolute inset-0 bg-black flex items-center justify-center">
             <div className="text-slate-600 flex flex-col items-center gap-2">
                 <div className="w-4 h-4 bg-rose-500 rounded-full animate-pulse"></div>
                 <span className="text-xs font-black uppercase tracking-widest">LIVE SIGNAL</span>
             </div>
          </div>

          {/* Controls */}
          <div className="absolute top-6 right-6 flex items-center gap-2 z-20">
             <div className="bg-rose-600 px-3 py-1 rounded-lg text-white text-[10px] font-black uppercase tracking-widest animate-pulse">LIVE 00:00</div>
             <button onClick={onClose} className="w-8 h-8 bg-black/40 rounded-full flex items-center justify-center text-white hover:bg-rose-600 transition-colors"><X size={16} /></button>
          </div>
          
          <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 to-transparent pt-20 flex justify-between items-end">
             <div className="flex flex-col gap-2">
                 <h3 className="text-white font-bold text-lg">أنت تبث الآن</h3>
                 <p className="text-slate-300 text-xs">0 مشاهدين</p>
             </div>
             
             {!challenge && (
                 <button onClick={onStartChallenge} className="bg-amber-500 text-black px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-amber-400 transition-colors flex items-center gap-2">
                    <Trophy size={14} /> بدء تحدي
                 </button>
             )}
          </div>
          
          {challenge && (
              <div className="absolute top-20 left-4 right-4 bg-black/60 backdrop-blur-md rounded-2xl p-4 border border-amber-500/30">
                  <div className="flex justify-between items-center mb-2">
                      <span className="text-amber-500 font-black text-xs uppercase tracking-widest">التحدي نشط</span>
                      <span className="text-white font-mono text-xs">{challenge.timeLeft}s</span>
                  </div>
                  <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden flex">
                      <div className="h-full bg-rose-500" style={{ width: '50%' }}></div>
                      <div className="h-full bg-blue-500" style={{ width: '50%' }}></div>
                  </div>
                  <div className="flex justify-between mt-1 text-[9px] font-bold text-white">
                      <span>{challenge.participantA}</span>
                      <span>{challenge.participantB}</span>
                  </div>
              </div>
          )}
      </div>
   );
};

const PremiumGiftPanel: React.FC<{ onClose: () => void; onSendGift: (url: string) => void }> = ({ onClose, onSendGift }) => {
    return (
        <div className="fixed inset-x-0 bottom-0 z-[100] bg-[#0f0f10] rounded-t-[2.5rem] p-6 animate-in slide-in-from-bottom border-t border-amber-500/20 shadow-2xl pb-10" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <Gift size={20} className="text-amber-500" />
                    <h3 className="font-black text-white text-sm uppercase tracking-widest">هدايا مميزة</h3>
                </div>
                <button onClick={onClose} className="p-2 text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-3 gap-4">
                {PREMIUM_LIVE_GIFTS.map((gift) => (
                    <button key={gift.id} onClick={() => onSendGift(gift.imageUrl)} className="flex flex-col items-center gap-2 p-3 bg-white/5 rounded-2xl border border-white/5 hover:border-amber-500 hover:bg-amber-500/10 transition-all group active:scale-95">
                        <img src={gift.imageUrl} alt={gift.name} className="w-14 h-14 object-contain group-hover:scale-110 transition-transform drop-shadow-lg" />
                        <div className="text-center"><span className="block text-[10px] font-bold text-white mb-1">{gift.name}</span><span className="flex items-center justify-center gap-1 text-[9px] text-amber-400 font-bold bg-black/20 px-2 py-0.5 rounded-full">{gift.cost} <Coins size={8} /></span></div>
                    </button>
                ))}
            </div>
        </div>
    );
};

const ViewerListModal: React.FC<{ viewers: number; onClose: () => void }> = ({ viewers, onClose }) => {
    const fakeViewers = Array.from({ length: 15 }).map((_, i) => ({ id: i, name: `User_${Math.floor(Math.random() * 1000)}`, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i + Math.random()}`, level: Math.floor(Math.random() * 50) + 1 }));
    return (
        <div className="absolute top-20 left-4 z-[100] w-64 bg-[#0f0f10]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl animate-in slide-in-from-left duration-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5"><div className="flex items-center gap-2"><Users size={16} className="text-rose-500" /><span className="text-xs font-bold text-white">المشاهدون ({viewers.toLocaleString()})</span></div><button onClick={onClose}><X size={16} className="text-slate-400 hover:text-white" /></button></div>
            <div className="max-h-64 overflow-y-auto p-2 space-y-1 no-scrollbar">{fakeViewers.map(v => (<div key={v.id} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl transition-colors"><img src={v.avatar} className="w-8 h-8 rounded-full border border-white/10" alt="" /><div className="flex-1"><p className="text-[10px] font-bold text-white">{v.name}</p><span className="text-[8px] bg-amber-500/20 text-amber-500 px-1.5 rounded font-black">LVL {v.level}</span></div></div>))}</div>
        </div>
    );
};

const LiveStreamCard: React.FC<{ stream: LiveStream; index: number; onBack: () => void }> = ({ stream, index, onBack }) => {
    const t = translations.ar;
    const [commentInput, setCommentInput] = useState('');
    const [liveComments, setLiveComments] = useState<Comment[]>(stream.comments.map(c => ({ id: c.id, userId: c.username, userName: c.username, userAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.username}`, text: c.text, likes: 0, timestamp: 'الآن', type: c.type || 'text', stickerUrl: c.stickerUrl, giftUrl: c.giftUrl, })));
    const [showStickerPicker, setShowStickerPicker] = useState(false);
    const [showGiftPanel, setShowGiftPanel] = useState(false);
    const [showViewerList, setShowViewerList] = useState(false);
    const [showInfiniteShop, setShowInfiniteShop] = useState(false);
    const [showJoinMenu, setShowJoinMenu] = useState(false);
    const [isGuest, setIsGuest] = useState(false);
    const guestVideoRef = useRef<HTMLVideoElement>(null);
    const [showShareSheet, setShowShareSheet] = useState(false);
    const [showOptionsSheet, setShowOptionsSheet] = useState(false);
    const [isFollowed, setIsFollowed] = useState(false);
    const [totalLikes, setTotalLikes] = useState(stream.likes);
    const [heartFill, setHeartFill] = useState(0); 
    const heartTimerRef = useRef<any>(null);
    const [isHeartFull, setIsHeartFull] = useState(false);
    const [isPressing, setIsPressing] = useState(false);
    const [selectedPacket, setSelectedPacket] = useState<any | null>(null);
    const [revealState, setRevealState] = useState<'closed' | 'opening' | 'revealed'>('closed');
    const [giftPackets, setGiftPackets] = useState([{ id: 'p1', name: 'Love Box', color: 'from-rose-500 to-red-700', icon: '❤️', cost: 10, count: 5 }, { id: 'p2', name: 'Gold Box', color: 'from-amber-300 to-yellow-600', icon: '👑', cost: 50, count: 2 }, { id: 'p3', name: 'Magic Box', color: 'from-purple-500 to-indigo-700', icon: '🔮', cost: 100, count: 1 }, { id: 'p4', name: 'Gem Box', color: 'from-emerald-400 to-teal-700', icon: '💎', cost: 20, count: 10 }, { id: 'p5', name: 'Star Box', color: 'from-blue-500 to-cyan-600', icon: '⭐', cost: 30, count: 3 }]);
    const AVAILABLE_SHOP_GIFTS = [{ id: 's1', name: 'Dragon', color: 'from-red-600 to-orange-600', icon: '🐉', cost: 500 }, { id: 's2', name: 'Car', color: 'from-blue-500 to-indigo-600', icon: '🏎️', cost: 200 }, { id: 's3', name: 'Flower', color: 'from-pink-400 to-rose-400', icon: '🌹', cost: 5 }, { id: 's4', name: 'Money', color: 'from-green-400 to-emerald-700', icon: '💸', cost: 50 }];
  
    const handleSendComment = () => { if (commentInput.trim()) { const newComment: Comment = { id: `live-c-${Date.now()}`, userId: 'currentUser', userName: 'أنا', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser', text: commentInput, likes: 0, timestamp: 'الآن', type: 'text', }; setLiveComments(prev => [...prev, newComment]); setCommentInput(''); } };
    const handleSelectSticker = (stickerUrl: string) => { const newComment: Comment = { id: `live-c-${Date.now()}`, userId: 'currentUser', userName: 'أنا', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser', type: 'sticker', stickerUrl: stickerUrl, text: '', likes: 0, timestamp: 'الآن' }; setLiveComments(prev => [...prev, newComment]); setShowStickerPicker(false); };
    const handleGiftSent = (giftUrl: string) => { const newComment: Comment = { id: `live-c-${Date.now()}`, userId: 'currentUser', userName: 'أنا', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser', type: 'gift', giftUrl: giftUrl, text: '', likes: 0, timestamp: 'الآن' }; setLiveComments(prev => [...prev, newComment]); setShowGiftPanel(false); };
    const handlePacketClick = (packet: any) => { if (packet.count <= 0) { alert('لقد نفذت هذه الهدية من مخزونك!'); return; } setSelectedPacket(packet); setRevealState('closed'); setTimeout(() => setRevealState('opening'), 100); setTimeout(() => setRevealState('revealed'), 800); };
    const confirmPacketSend = () => { if (!selectedPacket) return; setGiftPackets(prev => prev.map(p => p.id === selectedPacket.id ? { ...p, count: p.count - 1 } : p)); const newComment: Comment = { id: `live-c-${Date.now()}`, userId: 'currentUser', userName: 'أنا', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=currentUser', type: 'text', text: `أرسل هدية فاخرة ${selectedPacket.icon}`, likes: 0, timestamp: 'الآن' }; setLiveComments(prev => [...prev, newComment]); if (navigator.vibrate) navigator.vibrate([50, 50, 100]); setSelectedPacket(null); setRevealState('closed'); };
    const addToPackets = (item: any) => { const exists = giftPackets.find(p => p.id === item.id); if (exists) { setGiftPackets(prev => prev.map(p => p.id === item.id ? { ...p, count: p.count + 1 } : p)); } else { setGiftPackets(prev => [...prev, { ...item, count: 1 }]); } setShowInfiniteShop(false); };
    const startHeartFill = () => { if (isHeartFull) return; setIsPressing(true); if (navigator.vibrate) navigator.vibrate(20); const increment = 0.2; heartTimerRef.current = setInterval(() => { setHeartFill(prev => { const next = prev + increment; if (Math.floor(next) % 5 === 0 && Math.floor(next) !== Math.floor(prev)) { if (navigator.vibrate) navigator.vibrate(5); } if (next >= 50) { clearInterval(heartTimerRef.current); setIsHeartFull(true); setIsPressing(false); if (navigator.vibrate) navigator.vibrate([50, 50, 50]); handleGiftSent('https://cdn-icons-png.flaticon.com/512/210/210545.png'); setTotalLikes(prev => prev + 50); setTimeout(() => { setIsHeartFull(false); setHeartFill(0); }, 3000); return 50; } return next; }); }, 30); };
    const stopHeartFill = () => { clearInterval(heartTimerRef.current); setIsPressing(false); if (!isHeartFull) { setHeartFill(0); } };
    const startGuestStream = async () => { setShowJoinMenu(false); try { const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true }); setIsGuest(true); setTimeout(() => { if (guestVideoRef.current) { guestVideoRef.current.srcObject = stream; } }, 100); } catch (error) { console.error('Error accessing camera:', error); alert('تعذر الوصول للكاميرا، يرجى التحقق من الصلاحيات.'); } };
    const stopGuestStream = () => { if (guestVideoRef.current && guestVideoRef.current.srcObject) { const stream = guestVideoRef.current.srcObject as MediaStream; stream.getTracks().forEach(track => track.stop()); guestVideoRef.current.srcObject = null; } setIsGuest(false); };

    return (
        <div className="snap-item relative bg-black flex items-center justify-center overflow-hidden h-full w-full select-none">
            <div className={`absolute inset-0 ${stream.color} opacity-40`} aria-hidden="true" /> <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none z-10" aria-hidden="true"></div>
            {isPressing && (<div className="absolute inset-0 z-[100] flex items-center justify-center pointer-events-none bg-black/30 backdrop-blur-[2px] animate-in fade-in duration-300"><div className="relative animate-heart-beat"><div className="absolute inset-0 blur-[60px] bg-rose-600/30 rounded-full scale-150"></div><div className="relative w-64 h-64"><Heart size={256} className="text-black/40 drop-shadow-2xl absolute inset-0" fill="currentColor" strokeWidth={0} /><div className="absolute inset-0 overflow-hidden"><svg width="0" height="0"><defs><clipPath id="heartClip"><path d="M224.6 51.9a59.5 59.5 0 0 0-43-19.9 60.5 60.5 0 0 0-44 17.6L128 59.1l-7.5-7.4C97.2 28.3 59.2 15.6 35.8 47.6a59.9 59.9 0 0 0-2.3 87l83.1 83.1 4.2 4.2 12.1 12.1 12.1-12.1 4.2-4.2 83.1-83.1a59.9 59.9 0 0 0-7.7-82.7z" transform="scale(8) translate(-16, -16)" /></clipPath></defs></svg><div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-rose-600 to-rose-400 transition-all duration-75 ease-linear" style={{ height: `${50 + heartFill}%`, maskImage: "url('data:image/svg+xml;utf8,<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.566z\" /></svg>')", WebkitMaskImage: "url('data:image/svg+xml;utf8,<svg viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.566z\" /></svg>')", maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center', WebkitMaskPosition: 'center' }}><div className="absolute top-0 w-full h-4 bg-rose-300/50 blur-md"></div></div></div><Heart size={256} className="text-white/20 absolute inset-0 mix-blend-overlay pointer-events-none" strokeWidth={0} fill="url(#glossGradient)" /></div><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white font-black text-5xl drop-shadow-lg z-20">{Math.floor(50 + heartFill)}%</div></div></div>)}
            <div className="absolute top-6 left-4 z-50 flex items-center gap-2"><button onClick={() => setShowViewerList(!showViewerList)} className="bg-rose-600/90 backdrop-blur-md pl-3 pr-4 py-1.5 rounded-full flex items-center gap-2 text-white shadow-lg shadow-rose-900/20 border border-rose-500/20 h-11 active:scale-95 transition-all"><div className="flex flex-col items-center justify-center leading-none"><span className="text-[8px] font-black uppercase tracking-widest">LIVE</span><div className="flex gap-0.5 mt-0.5"><div className="w-1 h-1 bg-white rounded-full animate-pulse"></div><div className="w-1 h-1 bg-white rounded-full animate-pulse delay-75"></div><div className="w-1 h-1 bg-white rounded-full animate-pulse delay-150"></div></div></div><div className="w-[1px] h-6 bg-white/20"></div><div className="flex items-center gap-1.5"><Users size={14} className="text-white" /><span className="text-xs font-black font-mono">12.5k</span></div></button>{!isGuest && (<button onClick={() => setShowJoinMenu(!showJoinMenu)} className="bg-black/30 backdrop-blur-md h-11 px-4 rounded-full flex items-center gap-2 text-white border border-white/10 shadow-lg active:scale-90 transition-all hover:bg-white/10"><Plus size={16} className="text-emerald-500" strokeWidth={3} /><span className="text-[10px] font-black uppercase tracking-wider">انضمام</span></button>)}</div>
            {showViewerList && <ViewerListModal viewers={12500} onClose={() => setShowViewerList(false)} />}
            {showJoinMenu && (<div className="absolute top-20 left-4 z-[100] w-48 bg-[#0f0f10]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-2 animate-in fade-in slide-in-from-top-2"><button onClick={startGuestStream} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-500/20 text-white transition-all group"><Video size={16} className="text-emerald-500 group-hover:scale-110 transition-transform" /><span className="text-xs font-bold">بث فيديو (ضيف)</span></button><button onClick={() => alert('طلب انضمام صوتي مرسل...')} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-white transition-all"><Mic size={16} className="text-blue-400" /><span className="text-xs font-bold">مداخلة صوتية</span></button><div className="h-[1px] bg-white/5 my-1"></div><button onClick={() => setShowJoinMenu(false)} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all"><X size={16} /><span className="text-xs font-bold">إغلاق</span></button></div>)}
            {isGuest && (<div className="absolute top-24 left-4 w-28 h-40 bg-black rounded-2xl border-2 border-emerald-500 overflow-hidden shadow-2xl z-40 animate-in zoom-in duration-300 group"><video ref={guestVideoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" /><div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div><button onClick={stopGuestStream} className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-rose-500 transition-colors z-50"><X size={12} /></button><div className="absolute bottom-2 left-0 right-0 text-center"><span className="text-[8px] bg-emerald-500 text-black px-2 py-0.5 rounded-full font-black uppercase tracking-wider shadow-lg">GUEST</span></div></div>)}
            <div className="absolute top-6 right-4 z-50 flex items-center gap-2"><button onClick={onBack} className="bg-black/20 backdrop-blur-md w-11 h-11 flex items-center justify-center rounded-full text-white border border-white/10 hover:bg-white/10 transition-all shadow-lg active:scale-90" aria-label={t.onBack}><ArrowRight size={20} aria-hidden="true" className={translations.ar.dir === 'rtl' ? '' : 'rotate-180'} /></button><div className="bg-black/30 backdrop-blur-md rounded-full p-1 pl-4 pr-1 flex items-center gap-3 border border-white/10 shadow-lg justify-end flex-row-reverse animate-in slide-in-from-top duration-500"><div className="relative group cursor-pointer"><img src={stream.streamer.avatar} className="w-9 h-9 rounded-full border border-white/10" alt={stream.streamer.name} />{!isFollowed && (<button onClick={() => setIsFollowed(true)} className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center border border-black animate-in zoom-in"><Plus size={10} strokeWidth={4} className="text-white" /></button>)}</div><div className="flex flex-col items-end min-w-[60px]"><span className="text-[10px] font-bold text-white max-w-[80px] truncate">{stream.streamer.name}</span><div className="flex items-center gap-1 text-[8px] text-emerald-400 font-bold"><span>{totalLikes.toLocaleString()}</span> <Heart size={8} fill="currentColor" /></div></div></div></div>
            <div className="absolute bottom-40 right-6 w-[70%] z-20 pointer-events-none text-right"><h2 className="text-sm font-bold text-white drop-shadow-md mb-1">{stream.title}</h2><p className="text-[10px] text-white/70 line-clamp-2">{stream.description}</p></div>
            <div className="absolute bottom-[130px] right-2 w-[85%] z-10 overflow-y-auto max-h-[150px] no-scrollbar mask-linear-fade flex flex-col justify-end items-end px-2">{liveComments.map(comment => (<div key={comment.id} className="flex items-start gap-2 mb-2 animate-in slide-in-from-right-4 fade-in duration-300 flex-row-reverse max-w-full"><img src={comment.userAvatar} className="w-7 h-7 rounded-full border border-white/10 mt-0.5 shrink-0" alt="" /><div className="flex flex-col items-end bg-black/30 backdrop-blur-md rounded-l-2xl rounded-br-2xl px-3 py-2 border border-white/5 shadow-sm max-w-[80%]"><span className="text-[10px] font-bold text-slate-300 mb-0.5">{comment.userName}</span>{comment.type === 'sticker' ? (<img src={comment.stickerUrl} alt="sticker" className="w-12 h-12 object-contain" />) : comment.type === 'gift' ? (<div className="flex items-center gap-1 flex-row-reverse"><span className="text-[10px] text-yellow-400 font-bold">أرسل هدية</span><img src={comment.giftUrl} alt="gift" className="w-8 h-8 object-contain" /></div>) : (<p className="text-[11px] text-white leading-snug text-right break-words">{comment.text}</p>)}</div></div>))}</div>
            {showStickerPicker && (<div className="absolute inset-x-0 bottom-24 z-40 bg-slate-950/95 backdrop-blur-3xl rounded-t-[2.5rem] p-6 animate-in slide-in-from-bottom duration-300 border-t border-white/10 shadow-2xl"><div className="flex justify-between items-center mb-6"><h3 className="font-black text-xs uppercase tracking-widest text-slate-400">{t.selectSticker}</h3><button onClick={() => setShowStickerPicker(false)} className="p-2 text-slate-500 hover:text-white" aria-label={t.closeStickerPicker}><X size={20} aria-hidden="true" /></button></div><div className="grid grid-cols-4 sm:grid-cols-6 gap-4 overflow-y-auto max-h-48 no-scrollbar">{EMOJI_STICKERS.map((sticker, idx) => (<img key={idx} src={sticker} alt={t.sticker} className="w-16 h-16 object-contain cursor-pointer hover:scale-110 active:scale-95 transition-all bg-white/5 rounded-xl p-2" onClick={() => handleSelectSticker(sticker)} />))}</div></div>)}
            {showGiftPanel && (<PremiumGiftPanel onClose={() => setShowGiftPanel(false)} onSendGift={handleGiftSent} />)}
            <div className="absolute bottom-20 left-4 z-30 pointer-events-auto group"><button onMouseDown={startHeartFill} onMouseUp={stopHeartFill} onTouchStart={startHeartFill} onTouchEnd={stopHeartFill} className="relative w-14 h-14 flex items-center justify-center active:scale-95 transition-transform bg-black/30 backdrop-blur-md rounded-full border border-white/10 overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.4)] hover:scale-105">{isHeartFull ? (<Heart size={32} className="text-rose-600 animate-ping" fill="currentColor" strokeWidth={0} />) : (<div className="relative w-9 h-9"><Heart size={36} className="text-white/10 absolute inset-0" fill="currentColor" strokeWidth={0} /><div className="absolute inset-0 overflow-hidden w-1/2"><Heart size={36} className="text-rose-600 drop-shadow-[0_0_10px_rgba(225,29,72,0.8)]" fill="currentColor" strokeWidth={0} /></div><div className="absolute inset-0 overflow-hidden transition-all duration-75 ease-linear" style={{ width: `${50 + heartFill}%` }}><Heart size={36} className="text-rose-600 drop-shadow-[0_0_10px_rgba(225,29,72,0.8)]" fill="currentColor" strokeWidth={0} /></div></div>)}</button><div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-rose-600 px-2 py-0.5 rounded text-[8px] font-black text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">اضغط للإكمال</div></div>
            <div className="absolute bottom-20 right-4 z-30 flex items-center justify-end pointer-events-none"><div className="pointer-events-auto flex items-center gap-3"><button onClick={() => setShowInfiniteShop(true)} className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all active:scale-90 shrink-0"><Plus size={20} /></button><div className="flex items-center gap-3 overflow-x-auto max-w-[190px] no-scrollbar py-2 pr-1">{giftPackets.map((packet) => (<button key={packet.id} onClick={() => handlePacketClick(packet)} className={`shrink-0 relative w-10 h-10 rounded-xl bg-gradient-to-b ${packet.color} flex items-center justify-center transition-transform hover:scale-110 active:scale-90 group shadow-lg border-t border-white/40 ${packet.count === 0 ? 'opacity-50 grayscale' : ''}`}><div className="absolute inset-0 flex items-center justify-center"><div className="w-1.5 h-full bg-white/30 backdrop-blur-sm"></div><div className="absolute h-1.5 w-full bg-white/30 backdrop-blur-sm"></div></div><div className="absolute -top-1 -right-1 animate-pulse"><Sparkles size={10} className="text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]" /></div><span className="relative z-10 text-lg drop-shadow-md">{packet.icon}</span><div className="absolute -bottom-2 bg-rose-600 px-1.5 py-0.5 rounded-full text-[8px] font-black text-white flex items-center justify-center border border-white/20 min-w-[18px] shadow-sm z-20">{packet.count}</div></button>))}</div></div></div>
            {showInfiniteShop && (<div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center animate-in fade-in p-6" onClick={() => setShowInfiniteShop(false)}><div className="bg-[#0f0f10] border border-white/10 rounded-[2.5rem] p-6 w-full max-w-sm shadow-2xl relative" onClick={e => e.stopPropagation()}><button onClick={() => setShowInfiniteShop(false)} className="absolute top-4 right-4 p-2 bg-white/5 rounded-full text-slate-400 hover:text-white"><X size={20} /></button><h3 className="text-lg font-black text-white italic uppercase tracking-tighter mb-6">متجر الهدايا اللانهائي</h3><div className="grid grid-cols-2 gap-4">{AVAILABLE_SHOP_GIFTS.map(item => (<button key={item.id} onClick={() => addToPackets(item)} className="bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/5 flex flex-col items-center gap-2 group transition-all"><div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform`}>{item.icon}</div><span className="text-xs font-bold text-white">{item.name}</span><span className="text-[10px] text-amber-400 font-bold bg-black/40 px-2 py-0.5 rounded-full">{item.cost} coin</span></button>))}</div></div></div>)}
            {selectedPacket && (<div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300"><div className="relative flex flex-col items-center"><div className={`relative w-48 h-48 transition-all duration-700 ease-out ${revealState === 'revealed' ? 'translate-y-32 scale-75 opacity-40 blur-sm' : 'scale-125'}`}><div className={`absolute inset-0 bg-gradient-to-b ${selectedPacket.color} rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] flex items-center justify-center border-t border-white/30`}><div className="absolute w-4 h-full bg-black/10 blur-sm"></div></div><div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-t from-white/10 to-transparent rounded-t-2xl origin-bottom transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] border-b border-white/20" style={{ transform: revealState === 'revealed' ? 'rotateX(180deg) translateY(-20px)' : 'rotateX(0deg)', opacity: revealState === 'revealed' ? 0 : 1 }}><div className="absolute inset-0 flex justify-center"><div className="w-4 h-full bg-white/40"></div></div></div></div><div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] z-50 flex flex-col items-center justify-center ${revealState === 'revealed' ? '-mt-48 scale-100 opacity-100' : 'scale-0 opacity-0 translate-y-20'}`}><div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10"><div className="w-[600px] h-[600px] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,215,0,0.2)_60deg,transparent_120deg,rgba(255,215,0,0.2)_180deg,transparent_240deg,rgba(255,215,0,0.2)_300deg,transparent_360deg)] animate-[spin_10s_linear_infinite] rounded-full blur-xl opacity-70"></div><div className="absolute inset-0 w-[400px] h-[400px] bg-gradient-radial from-amber-500/30 via-transparent to-transparent blur-3xl animate-pulse"></div></div><div className="text-[10rem] md:text-[14rem] drop-shadow-[0_0_60px_rgba(251,191,36,0.9)] transform hover:scale-110 transition-transform cursor-pointer relative animate-bounce-subtle">{selectedPacket.icon}</div><Sparkles className="absolute -top-16 -right-16 text-yellow-300 w-20 h-20 animate-spin-slow opacity-100 drop-shadow-[0_0_15px_rgba(255,215,0,1)]" /><Sparkles className="absolute top-1/2 -left-20 text-white w-12 h-12 animate-pulse opacity-80 drop-shadow-[0_0_10px_rgba(255,255,255,1)]" /><div className="absolute -bottom-4 right-10 text-amber-400 animate-bounce delay-100"><Star size={40} fill="currentColor" /></div></div><div className={`absolute -bottom-24 flex flex-col gap-4 w-72 transition-all duration-500 delay-500 z-50 ${revealState === 'revealed' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}><div className="text-center mb-4"><h3 className="text-white font-black text-2xl italic uppercase tracking-widest drop-shadow-2xl">{selectedPacket.name}</h3><p className="text-amber-400 font-bold text-base flex items-center justify-center gap-1 mt-1 bg-black/40 w-fit mx-auto px-3 py-1 rounded-full border border-amber-500/30"><Coins size={14} /> {selectedPacket.cost}</p></div><button onClick={confirmPacketSend} className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-[0_0_30px_#059669] hover:scale-105 transition-transform flex items-center justify-center gap-3 border border-emerald-400/50">إرسال فوري <Rocket size={20} className="animate-pulse" /></button><button onClick={() => { setSelectedPacket(null); setRevealState('closed'); }} className="w-full py-4 bg-white/10 backdrop-blur-md text-slate-300 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-colors border border-white/5">إغلاق</button></div></div></div>)}
            {showShareSheet && (<div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-end animate-in fade-in duration-200" onClick={() => setShowShareSheet(false)}><div className="w-full bg-[#0f0f10] border-t border-white/10 rounded-t-[2.5rem] p-6 animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}><div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6"></div><h3 className="text-center text-sm font-black text-white uppercase tracking-widest mb-8">مشاركة البث عبر</h3><div className="grid grid-cols-4 gap-4 mb-8">{[{ name: 'Whatsapp', icon: <MessageCircle />, color: 'bg-[#25D366]' }, { name: 'نسخ الرابط', icon: <Link2 />, color: 'bg-slate-700' }, { name: 'Twitter', icon: <span className="font-bold text-lg">X</span>, color: 'bg-black border border-white/20' }, { name: 'SMS', icon: <Smartphone />, color: 'bg-blue-500' },].map((item, idx) => (<button key={idx} className="flex flex-col items-center gap-2 group" onClick={() => { alert(`تمت المشاركة عبر ${item.name}`); setShowShareSheet(false); }}><div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform group-active:scale-90 ${item.color}`}>{item.icon}</div><span className="text-[10px] font-bold text-slate-400">{item.name}</span></button>))}</div><button onClick={() => setShowShareSheet(false)} className="w-full py-4 bg-white/5 rounded-2xl text-xs font-black text-white hover:bg-white/10 transition-all">إلغاء</button></div></div>)}
            {showOptionsSheet && (<div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-end animate-in fade-in duration-200" onClick={() => setShowOptionsSheet(false)}><div className="w-full bg-[#0f0f10] border-t border-white/10 rounded-t-[2.5rem] p-6 animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}><div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6"></div><div className="space-y-2"><button className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white group"><div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors"><MonitorPlay size={20} /></div><div className="text-start"><span className="block text-sm font-bold">جودة الفيديو</span><span className="text-[10px] text-slate-500">تلقائي (1080p)</span></div></button><button className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white group"><div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors"><EyeOff size={20} /></div><span className="text-sm font-bold">إخفاء التعليقات</span></button><button onClick={() => { alert('تم الإبلاغ عن المحتوى'); setShowOptionsSheet(false); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-rose-500/20 transition-all text-white group"><div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-colors"><Flag size={20} /></div><span className="text-sm font-bold text-rose-500 group-hover:text-rose-400">إبلاغ عن البث</span></button></div><button onClick={() => setShowOptionsSheet(false)} className="w-full mt-6 py-4 bg-white/5 rounded-2xl text-xs font-black text-white hover:bg-white/10 transition-all">إغلاق القائمة</button></div></div>)}
            <style>{`
                @keyframes heart-beat {
                    0% { transform: scale(1); }
                    14% { transform: scale(1.1); }
                    28% { transform: scale(1); }
                    42% { transform: scale(1.1); }
                    70% { transform: scale(1); }
                }
                .animate-heart-beat {
                    animation: heart-beat 1.5s infinite linear;
                }
            `}</style>
        </div>
    );
};

const LiveFeed: React.FC<Props> = ({ onBack, initialMode = 'view' }) => {
  // Initialize mode based on the passed prop (view or setup)
  const [mode, setMode] = useState<'view' | 'setup' | 'broadcast'>(initialMode);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);

  // Update mode if the prop changes (e.g. navigating from bottom bar vs video feed)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const startChallenge = () => {
    setActiveChallenge({
      id: 'ch-1',
      title: 'تحدي النقاط الأسطوري 🏆',
      scoreA: 12500,
      scoreB: 8900,
      timeLeft: 300,
      participantA: 'Gamer_Pro',
      participantB: 'Tech_Master'
    });
  };

  return (
    <div className="h-full w-full bg-black relative">
      {mode === 'setup' && (
        <LiveSetupView 
          onStart={() => setMode('broadcast')} 
          onBack={onBack} // Back goes to previous tab
          onViewStreams={() => setMode('view')}
        />
      )}
      
      {mode === 'broadcast' && (
        <BroadcastView 
          onClose={() => setMode('view')} 
          challenge={activeChallenge}
          onStartChallenge={startChallenge}
        />
      )}

      {mode === 'view' && (
        <>
           <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar">
             {MOCK_STREAMS.map((stream, index) => (
                <LiveStreamCard key={stream.id} stream={stream} index={index} onBack={onBack} />
             ))}
           </div>
        </>
      )}
    </div>
  );
};

export default LiveFeed;

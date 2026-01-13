
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Heart, MessageSquare, Plus, CheckCircle2, Search, Bell, X, Send, 
  Share, Bookmark, Headphones, Music, Check, Instagram, Facebook, Twitter, 
  Link2, Mail, MoreHorizontal, Download, Play, Flag, Ban, AlertCircle,
  Gem, ShoppingBag, Coins, Radio, Loader2, CheckCircle, Wallet,
  ArrowRight, Video as VideoIcon, Cloud, HardDrive
} from 'lucide-react';
import { VideoItem, Comment } from '../types';
import { translations } from '../translations';
import { SPECIAL_HOME_GIFTS } from '../data/mockData';
import { isFirebaseReady } from '../services/firebase';

interface Props {
  videos: VideoItem[];
  onNavigate: (tab: any) => void;
  onViewProfile: (userId: string) => void;
  isUiVisible: boolean;
  onToggleUi: () => void;
}

// --- Animated Heart Component for Double Tap ---
const DoubleTapHeart: React.FC<{ x: number; y: number; onComplete: () => void }> = ({ x, y, onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div 
      className="absolute z-[100] pointer-events-none animate-double-tap"
      style={{ top: y - 50, left: x - 50 }}
    >
      <Heart size={100} className="text-rose-500 fill-rose-500 drop-shadow-2xl" strokeWidth={0} />
    </div>
  );
};

const VideosView: React.FC<Props> = ({ videos: initialVideos, onNavigate, onViewProfile, isUiVisible, onToggleUi }) => {
  const [videos, setVideos] = useState<VideoItem[]>(initialVideos);
  const [activeTab, setActiveTab] = useState<'forYou' | 'following'>('forYou');
  const [showComments, setShowComments] = useState<VideoItem | null>(null);
  const [showShare, setShowShare] = useState<VideoItem | null>(null);
  const [showOptions, setShowOptions] = useState<VideoItem | null>(null);
  const [showGiftShop, setShowGiftShop] = useState(false); 
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [toast, setToast] = useState<{message: string, icon: React.ReactNode, color: string} | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const t = translations.ar;

  useEffect(() => {
    setVideos(initialVideos);
  }, [initialVideos]);

  const handleRemoveVideo = (videoId: string) => {
    const el = document.getElementById(`video-container-${videoId}`);
    if (el) {
        el.style.opacity = '0';
        el.style.transform = 'scale(0.9)';
        setTimeout(() => {
            setVideos(prev => prev.filter(v => v.id !== videoId));
        }, 300);
    } else {
        setVideos(prev => prev.filter(v => v.id !== videoId));
    }
    setShowOptions(null);
  };

  const showNotification = (message: string, icon: React.ReactNode, color: string = 'text-white') => {
      setToast({ message, icon, color });
      setTimeout(() => setToast(null), 3000);
  };

  const filteredVideos = useMemo(() => {
    let base = activeTab === 'following' ? videos.filter(v => v.isFollowed) : videos;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return base.filter(v => 
        v.desc.toLowerCase().includes(q) || 
        v.user.toLowerCase().includes(q)
      );
    }
    return base;
  }, [videos, activeTab, searchQuery]);

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0c10] text-white overflow-hidden relative font-light">
      <style>{`
        @keyframes doubleTap {
          0% { opacity: 0; transform: scale(0) rotate(-15deg); }
          15% { opacity: 1; transform: scale(1.2) rotate(-15deg); }
          30% { transform: scale(0.9) rotate(-15deg); }
          50% { transform: scale(1) rotate(-15deg); opacity: 1; }
          100% { opacity: 0; transform: scale(1.5) translateY(-50px) rotate(-15deg); }
        }
        .animate-double-tap { animation: doubleTap 0.8s ease-out forwards; }
      `}</style>

      {/* Custom Toast Notification */}
      {toast && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[400] animate-in slide-in-from-top-5 fade-in duration-300 w-[90%] max-w-sm pointer-events-none">
            <div className="bg-black/80 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-4 justify-center">
                <div className={`${toast.color} shrink-0`}>{toast.icon}</div>
                <span className="text-xs font-bold text-white text-center leading-relaxed">{toast.message}</span>
            </div>
        </div>
      )}

      {/* Header Bar */}
      <header className={`absolute top-0 left-0 right-0 pt-10 pb-4 px-6 md:px-10 flex items-center justify-between z-[110] transition-all duration-700 pointer-events-none ${isUiVisible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'}`}>
        <div className="flex items-center gap-3 pointer-events-auto">
           <button onClick={(e) => { e.stopPropagation(); setShowSearch(true); }} className="w-10 h-10 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-emerald-500 transition-all active:scale-90 shadow-xl">
              <Search size={22} strokeWidth={3} />
           </button>
           <button onClick={(e) => { e.stopPropagation(); onNavigate('post'); }} className="w-10 h-10 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-emerald-500 transition-all active:scale-90 shadow-xl">
              <Plus size={22} strokeWidth={3} />
           </button>
        </div>

        {/* STATUS INDICATOR & TABS */}
        <div className="flex flex-col items-center gap-2 pointer-events-auto">
            <div className="flex items-center gap-6 bg-black/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/5">
                <button onClick={(e) => { e.stopPropagation(); setActiveTab('following'); }} className={`text-[10px] tracking-[0.1em] transition-all font-black uppercase ${activeTab === 'following' ? 'text-white' : 'text-white/30'}`}>
                {t.following}
                </button>
                <div className="w-[1px] h-3 bg-white/10"></div>
                <button onClick={(e) => { e.stopPropagation(); setActiveTab('forYou'); }} className={`text-[10px] tracking-[0.1em] transition-all font-black uppercase ${activeTab === 'forYou' ? 'text-white' : 'text-white/30'}`}>
                {t.forYou}
                </button>
            </div>
            
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border backdrop-blur-sm ${isFirebaseReady ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-amber-500/10 border-amber-500/20'}`}>
                {isFirebaseReady ? (
                    <>
                        <Cloud size={8} className="text-emerald-500" />
                        <span className="text-[7px] font-black text-emerald-500 uppercase tracking-wider">Cloud Connected</span>
                    </>
                ) : (
                    <>
                        <HardDrive size={8} className="text-amber-500" />
                        <span className="text-[7px] font-black text-amber-500 uppercase tracking-wider">Local Storage</span>
                    </>
                )}
            </div>
        </div>

        <div className="flex items-center gap-3 pointer-events-auto">
            <button onClick={(e) => { e.stopPropagation(); onNavigate('live'); }} className="w-10 h-10 bg-gradient-to-tr from-rose-600/20 to-red-600/10 backdrop-blur-md rounded-xl border border-rose-500/20 flex items-center justify-center text-white transition-all relative active:scale-90 shadow-lg hover:shadow-rose-500/20 hover:border-rose-500/40">
              <Radio size={20} className="text-rose-500" />
              <div className="absolute top-2.5 right-2.5 flex h-1.5 w-1.5">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
              </div>
            </button>
            <button onClick={(e) => { e.stopPropagation(); onNavigate('notifications'); }} className="w-10 h-10 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all relative">
              <Bell size={20} />
              <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-rose-500 rounded-full shadow-[0_0_8px_rgba(244,63,94,0.5)]"></div>
            </button>
        </div>
      </header>

      {/* Video Content Stream */}
      <div ref={containerRef} className="flex-1 w-full h-full snap-container no-scrollbar scroll-smooth overflow-y-scroll snap-y snap-mandatory relative pb-0">
          {filteredVideos.map((vid) => (
            <VideoItemComponent 
              key={vid.id} 
              vid={vid} 
              isUiVisible={isUiVisible}
              onProfileClick={() => onViewProfile(vid.userId)} 
              onCommentClick={() => setShowComments(vid)} 
              onShareClick={() => setShowShare(vid)} 
              onOptionsClick={() => setShowOptions(vid)}
              onGiftShopClick={() => setShowGiftShop(true)} 
              onToggleUi={onToggleUi}
            />
          ))}
          {filteredVideos.length === 0 && (
             <div className="flex flex-col items-center justify-center h-full text-white/30">
                <Ban size={48} className="mb-4" />
                <p className="text-xs font-bold uppercase tracking-widest">لا توجد فيديوهات</p>
             </div>
          )}
      </div>

      {/* Modals */}
      {showComments && <CommentOverlay vid={showComments} onClose={() => setShowComments(null)} />}
      {showShare && <ShareOverlay vid={showShare} onClose={() => setShowShare(null)} />}
      {showOptions && <OptionsOverlay vid={showOptions} onClose={() => setShowOptions(null)} onRemove={() => handleRemoveVideo(showOptions.id)} onToast={showNotification} />}
      {showGiftShop && <GiftShopOverlay onClose={() => setShowGiftShop(false)} onToast={showNotification} />}
      
      {showSearch && (
        <div className="fixed inset-0 z-[300] bg-black/95 flex flex-col p-8 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
           <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black italic uppercase tracking-tighter text-emerald-500">البحث الإبداعي</h2>
              <button onClick={() => setShowSearch(false)} className="p-2 bg-white/5 rounded-full"><X size={24}/></button>
           </div>
           <input autoFocus placeholder="ابحث عن مبدعين..." className="w-full bg-white/5 border border-white/10 p-6 rounded-2xl text-lg outline-none focus:border-emerald-500 transition-all font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      )}
    </div>
  );
};

const VideoItemComponent: React.FC<{ 
  vid: VideoItem; 
  isUiVisible: boolean; 
  onProfileClick: () => void; 
  onCommentClick: () => void; 
  onShareClick: () => void; 
  onOptionsClick: () => void;
  onGiftShopClick: () => void; 
  onToggleUi: () => void 
}> = ({ vid, isUiVisible, onProfileClick, onCommentClick, onShareClick, onOptionsClick, onGiftShopClick, onToggleUi }) => {
  const [liked, setLiked] = useState(vid.isLiked || false);
  const [saved, setSaved] = useState(vid.isSaved || false);
  const [likesCount, setLikesCount] = useState(vid.likes);
  const [followed, setFollowed] = useState(vid.isFollowed || false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [heartAnim, setHeartAnim] = useState<{id: number, x: number, y: number} | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (videoRef.current) {
            videoRef.current.currentTime = 0; 
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            }
          }
        } else {
          if (videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        }
      });
    }, { threshold: 0.6 });

    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      if (videoRef.current) videoRef.current.pause();
    };
  }, []);

  const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        // DOUBLE TAP DETECTED
        if (!liked) {
            setLiked(true);
            setLikesCount(prev => prev + 1);
            if (navigator.vibrate) navigator.vibrate([30, 50]);
        }
        
        // Trigger Heart Animation
        setHeartAnim({ id: now, x: clientX, y: clientY });
        
        // Reset tap
        lastTapRef.current = 0;
    } else {
        // Single tap wait (could be play/pause or UI toggle)
        lastTapRef.current = now;
        
        // Wait to see if it's a double tap, if not, toggle UI
        setTimeout(() => {
            if (now === lastTapRef.current) {
                // It was a single tap
                onToggleUi();
            }
        }, DOUBLE_TAP_DELAY + 50);
    }
  };

  if (!vid.url) return null;

  return (
    <div 
      id={`video-container-${vid.id}`}
      ref={containerRef}
      className="snap-item relative bg-black flex items-center justify-center overflow-hidden h-full w-full text-start select-none transition-all duration-300"
      onMouseDown={handleTap}
      onTouchStart={handleTap}
      onContextMenu={(e) => { e.preventDefault(); return false; }} 
    >
      <video ref={videoRef} src={vid.url} loop muted={false} playsInline className="h-full w-full object-cover" />
      
      {/* Double Tap Heart Overlay */}
      {heartAnim && (
          <DoubleTapHeart 
            key={heartAnim.id} 
            x={heartAnim.x} 
            y={heartAnim.y} 
            onComplete={() => setHeartAnim(null)} 
          />
      )}

      <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none transition-opacity duration-700 ${isUiVisible ? 'opacity-100' : 'opacity-0'}`} />
      
      {/* INTERACTION SIDEBAR */}
      <div 
        className={`absolute bottom-40 right-6 flex flex-col gap-6 items-center z-50 transition-all duration-700 ${isUiVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0 pointer-events-none'}`}
        onMouseDown={(e) => e.stopPropagation()} 
        onTouchStart={(e) => e.stopPropagation()} 
      >
        <div className="relative mb-2">
            <div onClick={(e) => { e.stopPropagation(); onProfileClick(); }} className="w-14 h-14 rounded-2xl p-[1px] bg-gradient-to-tr from-emerald-500 to-rose-500 cursor-pointer hover:scale-110 transition-all shadow-2xl">
                <div className="w-full h-full rounded-2xl border-2 border-black overflow-hidden bg-slate-900">
                   <img src={vid.userAvatar} className="w-full h-full object-cover" alt={vid.user} />
                </div>
            </div>
            <button 
              onClick={(e) => {e.stopPropagation(); setFollowed(!followed)}} 
              className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center border border-black transition-all shadow-lg ${followed ? 'bg-emerald-500' : 'bg-rose-500'}`}
            >
              {followed ? <Check size={10} strokeWidth={4} /> : <Plus size={10} strokeWidth={4} />}
            </button>
        </div>

        {[
          { icon: Heart, count: likesCount.toLocaleString(), active: liked, color: 'text-rose-500', fill: true, onClick: () => { setLiked(!liked); setLikesCount(liked ? likesCount-1 : likesCount+1); } },
          { icon: MessageSquare, count: vid.comments.length, active: false, color: 'text-white', fill: false, onClick: onCommentClick },
          { icon: Bookmark, count: 'حفظ', active: saved, color: 'text-yellow-400', fill: true, onClick: () => setSaved(!saved) },
          { icon: Share, count: 'نشر', active: false, color: 'text-white', fill: false, onClick: onShareClick },
          { icon: MoreHorizontal, count: 'المزيد', active: false, color: 'text-white', fill: false, onClick: onOptionsClick },
        ].map((action, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
             <button 
                onClick={(e) => { e.stopPropagation(); action.onClick(); }}
                className={`p-2 transition-all active:scale-50 drop-shadow-2xl ${action.active ? action.color : 'text-white/90'}`}
             >
                <action.icon size={28} strokeWidth={1.5} fill={action.active && action.fill ? "currentColor" : "none"} />
             </button>
             <span className="text-[9px] font-black text-white/80 drop-shadow-md uppercase">{action.count}</span>
          </div>
        ))}
      </div>

      {/* METADATA TEXT */}
      <div className={`absolute bottom-40 left-3 right-24 text-start z-30 pointer-events-none transition-all duration-700 ${isUiVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
        <div className="flex items-center gap-2 mb-2">
            <h3 className="font-black text-xl italic text-white drop-shadow-2xl tracking-tight uppercase">@{vid.user}</h3>
            <CheckCircle2 size={16} fill="#10b981" className="text-white" />
        </div>
        <p className="text-[14px] text-white/90 font-medium line-clamp-2 max-w-[85%] leading-relaxed italic drop-shadow-xl">
            {vid.desc}
        </p>
      </div>

      {/* THE PRO DISC CLUSTER */}
      <div className={`absolute bottom-24 left-3 z-[210] transition-all duration-700 ${isUiVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
        {/* Special Gift Icon */}
        <div 
            className="absolute bottom-16 left-1 z-50 animate-bounce-subtle cursor-pointer pointer-events-auto"
            onClick={(e) => { e.stopPropagation(); onGiftShopClick(); }}
        >
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 p-[2px] shadow-[0_0_20px_rgba(251,191,36,0.6)]">
                <div className="w-full h-full rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    <Gem size={22} className="text-white drop-shadow-lg" />
                </div>
            </div>
            <div className="absolute -top-2 -right-2 bg-rose-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border border-white/20 animate-pulse">
                FREE
            </div>
        </div>

        {/* Existing Music Disc */}
        <div className="flex flex-row-reverse items-center gap-6 relative bg-transparent px-0 py-2 min-w-[200px] md:min-w-[240px] pointer-events-none">
            <div className="w-12 h-12 rounded-full animate-disc-spin hisee-custom-disc border border-white/10 shadow-[0_0_15px_rgba(16,185,129,0.2)] shrink-0 relative">
                <div className="absolute inset-0 bg-[#0a0c10]/80 backdrop-blur-md rounded-full flex items-center justify-center">
                    <Music size={14} className="text-white/80" />
                </div>
            </div>
            <div className="flex flex-col gap-1 overflow-hidden pr-4 text-start flex-1">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-emerald-400 marquee-text-hisee whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    <Music size={12} strokeWidth={3} className="shrink-0" /> {vid.music}
                </div>
                <div className="flex items-center gap-2 opacity-80">
                    <Headphones size={10} className="text-emerald-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-300 whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">HiSee Pro Audio Studio</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

// ... GiftShopOverlay, CommentOverlay, OptionsOverlay, ShareOverlay are reused as defined in the original file ...
const GiftShopOverlay: React.FC<{ onClose: () => void; onToast: (msg: string, icon: React.ReactNode, color: string) => void }> = ({ onClose, onToast }) => {
    const [balance, setBalance] = useState(() => { const saved = localStorage.getItem('hisee_wallet_balance'); return saved ? parseInt(saved) : 5000; });
    useEffect(() => { localStorage.setItem('hisee_wallet_balance', balance.toString()); }, [balance]);
    return (<div className="fixed inset-x-0 bottom-0 z-[250] bg-[#0f0f10] backdrop-blur-3xl rounded-t-[3rem] p-8 animate-in slide-in-from-bottom h-[60vh] flex flex-col" onClick={(e) => e.stopPropagation()}><div className="flex justify-between mb-4"><h3 className="text-white font-bold text-lg">متجر الهدايا</h3><button onClick={onClose}><X className="text-white" /></button></div><div className="flex-1 overflow-y-auto grid grid-cols-4 gap-4">{SPECIAL_HOME_GIFTS.map(g => (<button key={g.id} onClick={() => { setBalance(b => b - (g.cost || 0)); onToast(`أرسلت ${g.name}`, <CheckCircle size={16}/>, 'text-green-500'); }} className="flex flex-col items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/5"><img src={g.imageUrl} className="w-10 h-10 object-contain" /><span className="text-[10px] text-white">{g.name}</span></button>))}</div><div className="mt-4 p-4 bg-white/5 rounded-2xl flex justify-between"><span className="text-white font-bold">الرصيد: {balance}</span></div></div>);
};
const CommentOverlay: React.FC<{ vid: VideoItem; onClose: () => void }> = ({ vid, onClose }) => { return (<div className="fixed inset-x-0 bottom-0 z-[220] bg-[#0a0c10]/95 backdrop-blur-3xl rounded-t-[3.5rem] h-[60vh] p-6 animate-in slide-in-from-bottom"><div className="flex justify-between mb-6"><h3 className="text-white font-bold">التعليقات</h3><button onClick={onClose}><X className="text-white" /></button></div><div className="text-center text-slate-500 mt-10">لا توجد تعليقات بعد</div></div>); };
const ShareOverlay: React.FC<{ vid: VideoItem; onClose: () => void }> = ({ vid, onClose }) => { return (<div className="fixed inset-x-0 bottom-0 z-[220] bg-[#0a0c10]/95 backdrop-blur-3xl rounded-t-[3.5rem] p-6 animate-in slide-in-from-bottom"><div className="flex justify-between mb-6"><h3 className="text-white font-bold">مشاركة</h3><button onClick={onClose}><X className="text-white" /></button></div><div className="grid grid-cols-4 gap-4"><button className="flex flex-col items-center gap-2"><div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white"><MessageSquare /></div><span className="text-xs text-white">Whatsapp</span></button></div></div>); };
const OptionsOverlay: React.FC<{ vid: VideoItem; onClose: () => void; onRemove: () => void; onToast: any }> = ({ onClose, onRemove }) => { return (<div className="fixed inset-x-0 bottom-0 z-[220] bg-black/95 rounded-t-[3.5rem] p-6 animate-in slide-in-from-bottom"><button onClick={onRemove} className="w-full p-4 bg-white/5 rounded-2xl text-white mb-2">غير مهتم</button><button onClick={onClose} className="w-full p-4 bg-white/10 rounded-2xl text-white">إغلاق</button></div>); };

export default VideosView;

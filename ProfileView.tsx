
import React, { useState, useRef, useEffect } from 'react';
import { 
  Edit2, ArrowRight, CheckCircle2, Share, Plus, X, Play, Mic, Globe, 
  Sparkles, Camera, Image as ImageIcon, Check, Loader2, RefreshCcw,
  Users, UserPlus, Eye, Heart, MessageSquare, Bookmark, Settings, ChevronLeft,
  RotateCcw, Zap, SlidersHorizontal, Volume2, VolumeX, MapPin, Link as LinkIcon,
  UserMinus, UserCheck, Send as SendIcon, Move, ZoomIn, LogOut, UserX, Flag, ShieldAlert, MoreHorizontal, Copy,
  Grid3X3, Lock
} from 'lucide-react';
import { Language, VideoItem, Chat } from '../types';
import EditProfileModal from './EditProfileModal';
import ListViewModal from './ListViewModal';
import { translations } from '../translations';
import { FILTERS } from './PostCreation';
import { db } from '../services/db';

interface Props {
  myId: string;
  userId?: string;
  onBack: () => void;
  lang: Language;
  onToggleVoice?: () => void;
  isUiVisible: boolean;
  onToggleUi: () => void;
}

const MOCK_FOLLOWERS_LIST: any[] = [];
const MOCK_FOLLOWING_LIST: any[] = [];

const ProfileView: React.FC<Props> = ({ myId, userId = 'me', onBack, lang, onToggleVoice, isUiVisible, onToggleUi }) => {
  const t = translations[lang] || translations.ar;
  const [viewId, setViewId] = useState<string>(userId === 'me' ? myId : userId);
  
  useEffect(() => {
    setViewId(userId === 'me' ? myId : userId);
  }, [userId, myId]);

  const isMe = viewId === myId || viewId === 'me';

  // Profile Data
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileLocation, setProfileLocation] = useState('');
  const [profileWebsite, setProfileWebsite] = useState('');
  const [profileInterests, setProfileInterests] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [relationStatus, setRelationStatus] = useState<'none' | 'following' | 'friend' | 'request_sent'>('none');

  // UI State
  const [activeTab, setActiveTab] = useState<'posts' | 'likes' | 'private'>('posts');
  const [activeList, setActiveList] = useState<{title: string, type: 'followers' | 'following' | 'posts', data: any[]} | null>(null);
  const [selectedPost, setSelectedPost] = useState<number | null>(null);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [showUserOptions, setShowUserOptions] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [isUploading, setIsUploading] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [isPlayerUiVisible, setIsPlayerUiVisible] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Editor State
  const [crop, setCrop] = useState({ x: 0, y: 0, zoom: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Stats
  const [followersCount, setFollowersCount] = useState(0);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const imagePreviewRef = useRef<HTMLImageElement>(null);

  const myPosts: any[] = []; // Empty for now, would connect to DB

  // Load Data
  useEffect(() => {
    if (isMe) {
        setProfileName('حسابي الشخصي');
        setProfileBio('مستعد لاكتشاف العالم 🌍');
        setProfileLocation('');
        setProfileWebsite('');
        setProfileInterests('');
        setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${myId}`);
        setRelationStatus('none');
    } else {
        const isOfficial = viewId === 'admin' || viewId === 'HiSee_Team';
        let user = {
            name: '',
            bio: 'صانع محتوى مبدع على HiSee ✨',
            location: 'كوكب الأرض',
            website: '',
            interests: '#فنون #تصوير',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${viewId}`
        };
        if (isOfficial) {
            user.name = 'فريق HiSee';
            user.bio = 'الحساب الرسمي لفريق HiSee.';
            user.avatar = 'https://api.dicebear.com/7.x/bottts/svg?seed=HiSee';
        } else {
             user.name = viewId.length > 10 ? `User_${viewId.slice(0,6)}` : viewId;
        }
        setProfileName(user.name);
        setProfileBio(user.bio);
        setProfileLocation(user.location);
        setProfileWebsite(user.website);
        setProfileInterests(user.interests);
        setAvatarUrl(user.avatar);

        const chats = db.getChats();
        const isFriend = chats.some(c => c.id === viewId);
        setRelationStatus(isFriend ? 'friend' : 'none');
    }
  }, [viewId, isMe, myId]);

  const handleStatClick = (type: 'posts' | 'followers' | 'following') => {
    if (type === 'posts') {
      galleryRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (type === 'followers') {
      setActiveList({ title: t.followersList, type: 'followers', data: MOCK_FOLLOWERS_LIST });
    } else if (type === 'following') {
      setActiveList({ title: t.followingList, type: 'following', data: MOCK_FOLLOWING_LIST });
    }
  };

  const handleFollowToggle = () => {
    if (relationStatus === 'none') {
      setRelationStatus('following');
      setFollowersCount(prev => prev + 1);
    } else if (relationStatus === 'following') {
      setRelationStatus('none');
      setFollowersCount(prev => prev - 1);
    }
  };

  const handleFriendToggle = () => {
    if (relationStatus === 'friend') {
      if (confirm('هل أنت متأكد من إلغاء الصداقة وحذف المحادثة؟')) {
        db.removeChat(viewId);
        setRelationStatus('none');
      }
    } else {
      const newChat: Chat = {
        id: viewId,
        user: { id: viewId, name: profileName, avatar: avatarUrl, status: 'online' },
        lastMessage: 'لقد أصبحتما صديقين! 👋',
        timestamp: 'الآن',
        unreadCount: 0,
        isOnline: true
      };
      db.saveChat(newChat);
      setRelationStatus('friend');
    }
  };

  const startCamera = async () => {
    setShowPhotoMenu(false);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert("لا يمكن الوصول للكاميرا."); }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context?.drawImage(videoRef.current, 0, 0);
      setEditingImage(canvasRef.current.toDataURL('image/png'));
      setCrop({ x: 0, y: 0, zoom: 1 });
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsCameraActive(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (prev) => {
        setEditingImage(prev.target?.result as string);
        setCrop({ x: 0, y: 0, zoom: 1 });
      };
      reader.readAsDataURL(file);
      setShowPhotoMenu(false);
    }
  };

  const saveProfilePicture = () => {
    if (!editingImage) return;
    setIsUploading(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const size = 500;
          canvas.width = size;
          canvas.height = size;
          ctx.fillStyle = '#0a0c10';
          ctx.fillRect(0, 0, size, size);
          ctx.translate(size / 2, size / 2);
          ctx.scale(crop.zoom, crop.zoom);
          ctx.translate(crop.x, crop.y);
          ctx.filter = selectedFilter.filter || 'none';
          ctx.drawImage(img, -img.width / 2, -img.height / 2);
          setAvatarUrl(canvas.toDataURL('image/png'));
          setEditingImage(null);
          setIsUploading(false);
        }
      }
    };
    img.src = editingImage;
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0c10] overflow-y-auto no-scrollbar pb-32 relative text-white font-light">
      
      {/* 1. Parallax Blur Header */}
      <div className="absolute top-0 left-0 right-0 h-48 overflow-hidden z-0 pointer-events-none">
          <div 
            className="absolute inset-0 bg-cover bg-center blur-2xl opacity-60 scale-110"
            style={{ backgroundImage: `url(${avatarUrl})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0a0c10]"></div>
      </div>

      {/* Header Buttons */}
      <div className={`fixed top-6 right-6 left-6 flex justify-between items-center z-50 transition-all duration-300 ${isUiVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'}`}>
        <button onClick={onBack} className="p-3 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 text-white hover:text-emerald-500 transition-all">
          <ArrowRight size={24} />
        </button>
        <div className="text-xl font-black text-white drop-shadow-md opacity-80">{profileName}</div>
        {onToggleVoice && (
          <button onClick={onToggleVoice} className="p-3 bg-emerald-500 text-white rounded-2xl pulse-emerald shadow-lg">
            <Mic size={20} strokeWidth={3} />
          </button>
        )}
      </div>

      {/* Profile Info Card */}
      <div className="relative px-6 pt-28 mb-4 z-10">
         <div className="flex flex-col items-center">
            {/* Avatar */}
            <div className="relative group mb-4">
                <div 
                    onClick={(e) => { e.stopPropagation(); if(isMe) setShowPhotoMenu(true); }}
                    className={`p-1 rounded-[2.8rem] bg-gradient-to-tr from-emerald-500 via-yellow-400 to-rose-500 shadow-2xl transition-all duration-500 ${isMe ? 'cursor-pointer hover:scale-105 active:scale-95' : ''}`}
                >
                    <div className="w-28 h-28 md:w-32 md:h-32 rounded-[2.6rem] bg-[#0a0c10] border-4 border-[#0a0c10] overflow-hidden relative">
                        <img src={avatarUrl} className="w-full h-full object-cover" alt="Profile" />
                        {isMe && (
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Camera size={24} className="text-white" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Name & Bio */}
            <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{profileName}</h2>
                <CheckCircle2 size={18} fill="#10b981" className="text-white" />
            </div>
            <p className="text-sm text-slate-400 font-medium text-center max-w-xs leading-relaxed">{profileBio}</p>
            
            {/* Stats */}
            <div className="flex items-center gap-8 mt-6">
                {[ { l: t.following, v: '0' }, { l: t.followers, v: followersCount }, { l: t.likes, v: '0' } ].map((s, i) => (
                    <div key={i} className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity" onClick={() => handleStatClick(i === 0 ? 'following' : 'followers')}>
                        <span className="text-lg font-black text-white">{s.v}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{s.l}</span>
                    </div>
                ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex gap-3">
                {isMe ? (
                    <button onClick={() => setShowEditProfileModal(true)} className="px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-black text-emerald-500 uppercase tracking-widest hover:bg-emerald-500/10 transition-all flex items-center gap-2">
                        <Edit2 size={14} /> {t.editProfile}
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button onClick={handleFollowToggle} className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg ${relationStatus === 'following' ? 'bg-white/10 text-white' : 'bg-emerald-600 text-white'}`}>
                            {relationStatus === 'following' ? t.following : t.follow}
                        </button>
                        <button onClick={() => setShowUserOptions(true)} className="p-3 rounded-2xl bg-white/5 border border-white/10"><Settings size={18} /></button>
                    </div>
                )}
            </div>
         </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-20 bg-[#0a0c10]/80 backdrop-blur-xl border-b border-white/5 mt-4" id="gallery-section">
          <div className="flex justify-around items-center px-4">
              <button onClick={() => setActiveTab('posts')} className={`flex-1 py-4 flex justify-center border-b-2 transition-all ${activeTab === 'posts' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-slate-500'}`}>
                  <Grid3X3 size={24} />
              </button>
              <button onClick={() => setActiveTab('likes')} className={`flex-1 py-4 flex justify-center border-b-2 transition-all ${activeTab === 'likes' ? 'border-rose-500 text-rose-500' : 'border-transparent text-slate-500'}`}>
                  <Heart size={24} />
              </button>
              <button onClick={() => setActiveTab('private')} className={`flex-1 py-4 flex justify-center border-b-2 transition-all ${activeTab === 'private' ? 'border-amber-500 text-amber-500' : 'border-transparent text-slate-500'}`}>
                  <Lock size={24} />
              </button>
          </div>
      </div>

      {/* Grid Content */}
      <div className="min-h-[300px]">
         {activeTab === 'posts' && (
             myPosts.length > 0 ? (
                <div className="grid grid-cols-3 gap-0.5">
                    {myPosts.map((post, index) => (
                        <div key={index} className="aspect-[3/4] bg-slate-800 relative group cursor-pointer" onClick={() => setSelectedPost(index)}>
                            <img src={post.thumbnail} className="w-full h-full object-cover" />
                            <div className="absolute bottom-1 left-1 flex items-center gap-1 text-white text-[10px] font-bold drop-shadow-md"><Play size={10} /> {post.views}</div>
                        </div>
                    ))}
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center"><Grid3X3 size={32} /></div>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-60">لا توجد منشورات</p>
                </div>
             )
         )}
         {activeTab === 'likes' && (
             <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center"><Heart size={32} /></div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">المنشورات التي أعجبتك ستظهر هنا</p>
             </div>
         )}
         {activeTab === 'private' && (
             <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center"><Lock size={32} /></div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">هذا المحتوى خاص</p>
             </div>
         )}
      </div>

      {/* Modals & Editors (kept simplified but functional) */}
      {showEditProfileModal && <EditProfileModal lang={lang} currentName={profileName} currentBio={profileBio} currentWebsite={profileWebsite} currentLocation={profileLocation} currentInterests={profileInterests} onSave={(n, b, w, l, i) => { setProfileName(n); setProfileBio(b); setProfileWebsite(w); setProfileLocation(l); setProfileInterests(i); }} onClose={() => setShowEditProfileModal(false)} />}
      
      {showUserOptions && <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-xl flex items-end justify-center animate-in fade-in" onClick={() => setShowUserOptions(false)}><div className="w-full bg-[#0d1117] rounded-t-[2.5rem] p-8 border-t border-white/10" onClick={e => e.stopPropagation()}><button onClick={() => setShowUserOptions(false)} className="w-full py-4 bg-slate-900 text-slate-500 font-black rounded-2xl">إغلاق</button></div></div>}

      {/* Image Editor Logic (Same as before) */}
      {editingImage && (<div className="fixed inset-0 z-[400] bg-[#0a0c10] flex flex-col items-center justify-between p-8 animate-in zoom-in-95"><div className="relative w-72 h-72 rounded-full overflow-hidden border-4 border-white/10"><img ref={imagePreviewRef} src={editingImage} className="w-full h-full object-cover" /></div><div className="flex gap-4 w-full"><button onClick={() => setEditingImage(null)} className="flex-1 py-4 bg-slate-900 rounded-2xl text-slate-500 font-bold">إلغاء</button><button onClick={saveProfilePicture} disabled={isUploading} className="flex-1 py-4 bg-emerald-600 rounded-2xl text-white font-bold">{isUploading ? <Loader2 className="animate-spin mx-auto" /> : 'حفظ'}</button></div></div>)}
      
      {showPhotoMenu && (<div className="fixed inset-0 z-[250] bg-black/80 backdrop-blur-xl flex items-end" onClick={() => setShowPhotoMenu(false)}><div className="w-full bg-[#0d1117] rounded-t-[3rem] p-8 pb-12"><button onClick={startCamera} className="w-full p-4 text-white font-bold border-b border-white/10">التقاط صورة</button><button onClick={() => fileInputRef.current?.click()} className="w-full p-4 text-white font-bold">من المعرض</button></div></div>)}
      
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ProfileView;


import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Chat, Message } from '../types';
import { db } from '../services/db';
import { getGeminiResponse } from '../services/geminiService';
import { 
  ArrowRight, Phone, Video, MoreVertical, Send, Smile, Paperclip, X, Mic, MicOff, 
  CameraOff, Camera, Volume2, PhoneOff, Search, CheckCheck, Check, Gift,
  Play, Pause, Trash2, ShieldBan, Eraser, BellOff, RotateCcw, Copy,
  MapPin, User, BarChart2, Image as ImageIcon, FileText, Download, Eye,
  VolumeX, Settings2, Bell, Music, CheckCircle2, CheckSquare, Square,
  Headphones, CircleDashed, Minus, Clock
} from 'lucide-react';
import { EMOJI_STICKERS, MOCK_GIFTS } from '../data/mockData';
import { translations } from '../translations';

// ... (Rest of imports and helpers remain same)

// Only changing toggleAudioPlay logic and useEffect cleanup

interface Props {
  chat: Chat;
  onBack: () => void;
  myId: string;
  isUiVisible: boolean;
  onToggleUi: () => void;
}

const BOT_ID = 'hisee-ai-bot';
const TEST_USER_ID = '1';

// --- SYSTEM SOUND GENERATOR (WEB AUDIO API) ---
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

const playSystemSound = (type: 'send' | 'receive' | 'ringtone' | 'end') => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'send') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'receive') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.3); 
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'end') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.setValueAtTime(300, now + 0.2);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.setValueAtTime(0, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (type === 'ringtone') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.linearRampToValueAtTime(800, now + 0.4);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
};

const AudioWaveform = ({ isPlaying, progress, isRead }: { isPlaying: boolean; progress: number; isRead: boolean }) => {
  return (
    <div className="flex items-center gap-[2px] h-5 items-end">
      {[...Array(16)].map((_, i) => {
        const barThreshold = (i / 16) * 100;
        const isPassed = progress >= barThreshold;
        const height = 30 + (Math.sin(i * 0.8) * 20) + (i % 2 === 0 ? 10 : 0);
        
        return (
          <div 
            key={i}
            className={`w-[3px] rounded-full transition-all duration-150 ${
              isPassed 
                ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]' 
                : isRead ? 'bg-slate-500' : 'bg-slate-600'
            } ${isPlaying && isPassed ? 'animate-pulse' : ''}`}
            style={{ 
              height: isPlaying ? `${Math.max(20, Math.random() * 100)}%` : `${height}%`,
            }}
          />
        );
      })}
    </div>
  );
};

const ClosedEyeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} width="12" height="12">
    <path d="M6 11 Q12 17 18 11" />
    <path d="M8 15 L6.5 17.5" />
    <path d="M12 16 L12 19" />
    <path d="M16 15 L17.5 17.5" />
  </svg>
);

const StatusIndicator = ({ isRead, type, customStatus }: { isRead: boolean, type: string, customStatus?: string }) => {
  if (isRead) {
    if (type === 'audio') {
      return (
        <div className="animate-in zoom-in duration-500" title="تم السماع">
           <Headphones size={12} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)] animate-pulse" />
        </div>
      );
    }
    return (
        <div className="animate-in zoom-in duration-500" title="تمت الرؤية">
           <Eye size={12} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]" strokeWidth={2.5} />
        </div>
    );
  }
  if (customStatus === 'delivered') return <div className="animate-in fade-in duration-300"><ClosedEyeIcon className="text-indigo-400" /></div>;
  if (customStatus === 'sent') return <div className="animate-in fade-in duration-300"><ClosedEyeIcon className="text-slate-400" /></div>;
  return <div className="animate-pulse"><Clock size={12} className="text-slate-400/70" strokeWidth={2.5} /></div>;
};

const ChatWindow: React.FC<Props> = ({ chat, onBack, myId, isUiVisible, onToggleUi }) => {
  const t = translations.ar;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [msgStatuses, setMsgStatuses] = useState<Record<string, 'sending' | 'sent' | 'delivered'>>({});

  const [isCalling, setIsCalling] = useState<'voice' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'ringing' | 'connected' | 'ended'>('ringing');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user'); 
  
  const [showMenu, setShowMenu] = useState(false);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false); 
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const [isBlocked, setIsBlocked] = useState(false);
  const [isNotificationsMuted, setIsNotificationsMuted] = useState(false);
  const [showSoundSettings, setShowSoundSettings] = useState(false);
  const [soundVolumes, setSoundVolumes] = useState({ message: 100, call: 100 });
  const [applyGlobalSound, setApplyGlobalSound] = useState(false);

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const longPressTimerRef = useRef<any>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [isCanceling, setIsCanceling] = useState(false);
  const [startX, setStartX] = useState(0);

  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [currentAudioTime, setCurrentAudioTime] = useState<string>('0:00');
  const [audioProgress, setAudioProgress] = useState<number>(0); 
  const audioElementsRef = useRef<{[key: string]: HTMLAudioElement}>({});

  const scrollRef = useRef<HTMLDivElement>(null);
  const ringtoneTimerRef = useRef<any>(null); 
  const recordTimerRef = useRef<any>(null);
  const callTimerRef = useRef<any>(null);
  const myCameraRef = useRef<HTMLVideoElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const loadData = () => {
        const msgs = db.getMessages(chat.id);
        setMsgStatuses(prev => {
            const newStatuses = { ...prev };
            msgs.forEach(m => {
                if (!newStatuses[m.id]) newStatuses[m.id] = 'delivered';
            });
            return newStatuses;
        });

        if (msgs.length === 0 && chat.id !== BOT_ID && chat.id !== TEST_USER_ID) {
            setMessages([{ id: 'init', text: `بدأت المحادثة مع ${chat.user.name}`, senderId: 'system', timestamp: 'الآن', isRead: true, type: 'text' }]);
        } else {
            setMessages(msgs);
        }
    };
    loadData();
    db.clearUnread(chat.id);
    const interval = setInterval(() => {
        setMessages(prev => {
            const dbMsgs = db.getMessages(chat.id);
            if (dbMsgs.length !== prev.length || dbMsgs.some((m, i) => m.isRead !== prev[i]?.isRead)) {
                return dbMsgs;
            }
            return prev;
        });
    }, 1000);
    return () => clearInterval(interval);
  }, [chat.id]);

  useEffect(() => {
    if (scrollRef.current && !isSelectionMode) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isRecording, isPeerTyping, isSelectionMode]);

  useEffect(() => {
    if (chat.isOnline && chat.id !== BOT_ID && !isBlocked) {
        setIsPeerTyping(Math.random() > 0.8);
        if (chat.id === TEST_USER_ID) {
            const myUnreadMessages = messages.filter(m => m.senderId === 'me' && !m.isRead && msgStatuses[m.id] === 'delivered');
            if (myUnreadMessages.length > 0) {
                const timer = setTimeout(() => {
                    db.markMessagesAsRead(chat.id, myUnreadMessages.map(m => m.id));
                    setMessages(prev => prev.map(m => m.senderId === 'me' && !m.isRead ? { ...m, isRead: true } : m));
                }, 4500);
                return () => clearTimeout(timer);
            }
        }
    } else if (chat.id !== BOT_ID) {
        setIsPeerTyping(false);
    }
  }, [messages, isBlocked, chat.id, chat.isOnline, msgStatuses]);

  const playSound = (type: 'send' | 'receive' | 'ringtone' | 'end') => {
      if (isNotificationsMuted && type === 'receive') return;
      playSystemSound(type);
  };

  const handleClearChat = () => { setMessages([]); setShowMenu(false); playSound('send'); };
  const handleBlockUser = () => { setIsBlocked(!isBlocked); setShowMenu(false); };
  const handleMuteNotifications = () => { setIsNotificationsMuted(!isNotificationsMuted); setShowMenu(false); };
  
  const handleEnterSelectionMode = () => { if (selectedMessage) { setIsSelectionMode(true); setSelectedIds(new Set([selectedMessage.id])); setSelectedMessage(null); } };
  const handleToggleSelection = (id: string) => { setSelectedIds(prev => { const newSet = new Set(prev); if (newSet.has(id)) newSet.delete(id); else newSet.add(id); return newSet; }); };
  const handleSelectAll = () => { const allIds = filteredMessages.filter(m => m.senderId !== 'system').map(m => m.id); if (selectedIds.size === allIds.length) setSelectedIds(new Set()); else setSelectedIds(new Set(allIds)); };
  const handleExitSelectionMode = () => { setIsSelectionMode(false); setSelectedIds(new Set()); };
  const handleBulkDelete = () => { if (selectedIds.size === 0) return; if (confirm(`هل أنت متأكد من حذف ${selectedIds.size} رسالة؟`)) { selectedIds.forEach(id => db.deleteMessage(chat.id, id)); setMessages(prev => prev.filter(m => !selectedIds.has(m.id))); handleExitSelectionMode(); } };
  const handleBulkCopy = () => { const selectedMsgs = messages.filter(m => selectedIds.has(m.id) && m.type === 'text'); if (selectedMsgs.length > 0) { const textToCopy = selectedMsgs.map(m => m.text).join('\n'); navigator.clipboard.writeText(textToCopy); handleExitSelectionMode(); } };

  // ... (Attachment handlers same as before)
  const handleShareLocation = () => { setShowAttachmentMenu(false); setIsLoadingLocation(true); if (navigator.geolocation) { navigator.geolocation.getCurrentPosition((pos) => { const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'location', text: 'shared location', location: { lat: pos.coords.latitude, lng: pos.coords.longitude, address: 'موقعك الحالي' } }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); playSound('send'); setIsLoadingLocation(false); }, (err) => { alert('تعذر الحصول على الموقع.'); setIsLoadingLocation(false); }, { enableHighAccuracy: true }); } else { alert('المتصفح لا يدعم تحديد الموقع.'); setIsLoadingLocation(false); } };
  const handleShareContact = async () => { setShowAttachmentMenu(false); const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'contact', text: 'shared contact', contact: { name: 'جهة اتصال تجريبية', phone: '+966 50 000 0000', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Test' } }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); playSound('send'); };
  const handleCreatePoll = () => { setShowAttachmentMenu(false); const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'poll', text: 'poll', poll: { question: 'ما رأيكم في التحديث الجديد؟', options: [ { id: '1', text: 'ممتاز جداً 🔥', votes: 5 }, { id: '2', text: 'يحتاج تحسين 🤔', votes: 2 } ] } }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); playSound('send'); };
  
  const handleGalleryClick = () => { setShowAttachmentMenu(false); galleryInputRef.current?.click(); };
  const handleDocumentClick = () => { setShowAttachmentMenu(false); documentInputRef.current?.click(); };
  const handleAudioClick = () => { setShowAttachmentMenu(false); audioInputRef.current?.click(); };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onload = (event) => { const base64 = event.target?.result as string; const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'image', text: 'image sent', imageUrl: base64 }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); playSound('send'); }; reader.readAsDataURL(file); } if (e.target) e.target.value = ''; };
  const handleDocumentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const fileSize = (file.size / 1024).toFixed(1) + ' KB'; const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'document', text: 'file sent', fileName: file.name, fileSize: fileSize, fileUrl: '#' }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); playSound('send'); } if (e.target) e.target.value = ''; };
  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const audioUrl = URL.createObjectURL(file); const msg: Message = { id: Date.now().toString(), senderId: 'me', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isRead: false, type: 'audio', text: 'audio sent', audioUrl: audioUrl, audioDuration: 'ملف صوتي' }; db.addMessage(chat.id, msg); setMessages(prev => [...prev, msg]); } if (e.target) e.target.value = ''; };

  const handleTouchStart = (msg: Message) => { if (isSelectionMode) return; if (msg.senderId === 'system') return; longPressTimerRef.current = setTimeout(() => { setSelectedMessage(msg); if (navigator.vibrate) navigator.vibrate(50); }, 600); };
  const handleTouchEnd = () => { if (longPressTimerRef.current) { clearTimeout(longPressTimerRef.current); longPressTimerRef.current = null; } };
  const handleDeleteMessage = (forEveryone: boolean) => { if (selectedMessage) { db.deleteMessage(chat.id, selectedMessage.id); setMessages(prev => prev.filter(m => m.id !== selectedMessage.id)); setSelectedMessage(null); } };
  const handleCopyMessage = () => { if (selectedMessage && selectedMessage.text) { navigator.clipboard.writeText(selectedMessage.text); setSelectedMessage(null); } };

  // Call logic same as before...
  const startCall = (type: 'voice' | 'video') => {
      if (isBlocked) return alert('لا يمكنك إجراء مكالمة، المستخدم محظور.');
      setIsCalling(type); setCallStatus('ringing'); setIsCameraOff(false); setIsMuted(false); setCallDuration(0); setFacingMode('user'); 
      playSystemSound('ringtone');
      ringtoneTimerRef.current = setInterval(() => { if(callStatus === 'ringing') playSystemSound('ringtone'); }, 2000);
      if (type === 'video') { navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }).then(stream => { if (myCameraRef.current) myCameraRef.current.srcObject = stream; }).catch(e => { console.log("Camera error", e); alert("تعذر الوصول للكاميرا"); }); }
      setTimeout(() => { if (ringtoneTimerRef.current) { clearInterval(ringtoneTimerRef.current); ringtoneTimerRef.current = null; } setCallStatus('connected'); callTimerRef.current = setInterval(() => setCallDuration(prev => prev + 1), 1000); }, 3500);
  };

  const toggleCamera = async () => { 
    if (isCameraOff) return; 
    if (myCameraRef.current && myCameraRef.current.srcObject) { const stream = myCameraRef.current.srcObject as MediaStream; stream.getTracks().forEach(t => t.stop()); }
    const newMode = facingMode === 'user' ? 'environment' : 'user'; 
    try { const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: newMode } }); setFacingMode(newMode); if (myCameraRef.current) myCameraRef.current.srcObject = stream; } catch (e) { console.error("Error switching camera", e); try { const oldStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facingMode } }); if (myCameraRef.current) myCameraRef.current.srcObject = oldStream; } catch (recErr) { console.error("Failed to recover camera", recErr); alert("حدث خطأ أثناء تبديل الكاميرا."); } } 
  };

  const endCall = () => { playSound('end'); if (ringtoneTimerRef.current) { clearInterval(ringtoneTimerRef.current); ringtoneTimerRef.current = null; } if (callTimerRef.current) clearInterval(callTimerRef.current); if (myCameraRef.current && myCameraRef.current.srcObject) { const stream = myCameraRef.current.srcObject as MediaStream; stream.getTracks().forEach(t => t.stop()); myCameraRef.current.srcObject = null; } setCallStatus('ended'); setTimeout(() => { setIsCalling(null); setCallStatus('ringing'); setCallDuration(0); }, 1000); };
  const formatDuration = (seconds: number) => { const mins = Math.floor(seconds / 60); const secs = Math.floor(seconds % 60); return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; };

  const startRecording = async () => { if (isBlocked) return; try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const recorder = new MediaRecorder(stream); mediaRecorderRef.current = recorder; audioChunksRef.current = []; recorder.ondataavailable = (event) => { if (event.data.size > 0) audioChunksRef.current.push(event.data); }; recorder.onstop = () => { if (!isCanceling && audioChunksRef.current.length > 0) { const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); const audioUrl = URL.createObjectURL(audioBlob); handleSend('audio', audioUrl, formatDuration(recordTime)); } stream.getTracks().forEach(track => track.stop()); }; recorder.start(); setIsRecording(true); playSystemSound('receive'); setRecordTime(0); recordTimerRef.current = setInterval(() => { setRecordTime(prev => prev + 1); }, 1000); } catch (err) { alert("Could not access microphone."); } };
  const stopRecording = () => { if (recordTimerRef.current) clearInterval(recordTimerRef.current); if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop(); if (isCanceling) playSound('end'); setTimeout(() => { setIsRecording(false); setRecordTime(0); setIsCanceling(false); }, 100); };
  const handleRecordStart = (e: React.MouseEvent | React.TouchEvent) => { setIsCanceling(false); setStartX('touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX); startRecording(); };
  const handleRecordMove = (e: React.TouchEvent | React.MouseEvent) => { if (!isRecording) return; const currentX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX; if (currentX - startX > 80) setIsCanceling(true); else setIsCanceling(false); };
  const handleRecordEnd = (e?: React.MouseEvent | React.TouchEvent) => stopRecording();

  // Updated Audio Playback Logic using helper
  const toggleAudioPlay = (msgId: string, url: string) => {
      const msgIndex = messages.findIndex(m => m.id === msgId);
      if (msgIndex !== -1 && !messages[msgIndex].isRead) {
          const updatedMsgs = [...messages];
          updatedMsgs[msgIndex].isRead = true;
          setMessages(updatedMsgs);
          // Safe Update via DB Helper
          db.markMessagesAsRead(chat.id, [msgId]);
      }

      if (playingAudioId && playingAudioId !== msgId && audioElementsRef.current[playingAudioId]) {
          audioElementsRef.current[playingAudioId].pause();
      }

      if (playingAudioId === msgId) {
          audioElementsRef.current[msgId]?.pause();
          setPlayingAudioId(null);
      } else {
          if (!audioElementsRef.current[msgId]) {
              audioElementsRef.current[msgId] = new Audio(url);
              audioElementsRef.current[msgId].ontimeupdate = () => {
                  const audio = audioElementsRef.current[msgId];
                  if (audio && audio.duration) {
                      setCurrentAudioTime(formatDuration(audio.currentTime));
                      setAudioProgress((audio.currentTime / audio.duration) * 100);
                  }
              };
              audioElementsRef.current[msgId].onended = () => {
                  setPlayingAudioId(null);
                  setCurrentAudioTime('0:00'); 
                  setAudioProgress(0);
              };
          }
          audioElementsRef.current[msgId].play()
            .then(() => {
                setPlayingAudioId(msgId);
                const audio = audioElementsRef.current[msgId];
                if(audio) {
                    setCurrentAudioTime(formatDuration(audio.currentTime));
                    if(audio.duration) setAudioProgress((audio.currentTime / audio.duration) * 100);
                }
            })
            .catch(e => console.log("Audio play error", e));
      }
  };

  const handleSend = async (type: Message['type'], content: string, extra?: string) => {
    if (isBlocked) return;
    if (!content.trim() && type === 'text') return;
    
    const newMsgId = Date.now().toString();
    const newMsg: Message = {
        id: newMsgId,
        senderId: 'me',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
        type: type,
        text: type === 'text' ? content : '',
        stickerUrl: type === 'sticker' ? content : undefined,
        giftUrl: type === 'gift' ? content : undefined,
        audioUrl: type === 'audio' ? content : undefined,
        audioDuration: type === 'audio' ? extra : undefined,
    };
    
    setMsgStatuses(prev => ({ ...prev, [newMsgId]: 'sending' }));
    db.addMessage(chat.id, newMsg);
    setMessages(prev => [...prev, newMsg]);
    
    if (type === 'audio') playSound('send'); else playSound('send');
    setInput(''); setShowStickerPicker(false); setShowGiftPicker(false);

    setTimeout(() => {
        setMsgStatuses(prev => ({ ...prev, [newMsgId]: 'sent' })); 
        setTimeout(() => { setMsgStatuses(prev => ({ ...prev, [newMsgId]: 'delivered' })); }, 1500); 
    }, 800);

    if (chat.id === BOT_ID && type === 'text') {
      setIsPeerTyping(true);
      try {
        const response = await getGeminiResponse(content);
        if (response.text) {
          const botMsg: Message = {
            id: Date.now().toString() + '-bot',
            senderId: BOT_ID,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isRead: true,
            type: 'text',
            text: response.text
          };
          setTimeout(() => {
            db.addMessage(chat.id, botMsg);
            setMessages(prev => [...prev, botMsg]);
            setIsPeerTyping(false);
            playSound('receive');
            db.markMessagesAsRead(chat.id, [newMsg.id]);
            setMessages(prev => prev.map(m => m.id === newMsgId ? { ...m, isRead: true } : m));
          }, 1500);
        }
      } catch (e) { setIsPeerTyping(false); console.error("Bot Error", e); }
    }
  };

  const filteredMessages = useMemo(() => {
    if (!searchTerm.trim()) return messages;
    return messages.filter(m => m.text?.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [messages, searchTerm]);

  return (
    <div className="flex flex-col h-full w-full bg-[#0d1117] relative overflow-hidden">
        
        {/* Hidden Inputs */}
        <input type="file" ref={galleryInputRef} accept="image/*" className="hidden" onChange={handleImageFileChange} />
        <input type="file" ref={documentInputRef} accept="*/*" className="hidden" onChange={handleDocumentFileChange} />
        <input type="file" ref={audioInputRef} accept="audio/*" className="hidden" onChange={handleAudioFileChange} />

        {/* HEADER */}
        <header className="absolute top-0 left-0 right-0 p-4 glass flex flex-col z-30 shadow-lg border-b border-white/5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"><ArrowRight size={24} /></button>
                    <div className="relative group cursor-pointer flex items-center gap-3">
                        <div className="relative">
                           <img src={chat.user.avatar} className="w-10 h-10 rounded-full bg-slate-800 border border-white/10" alt={chat.user.name} />
                           <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0d1117] ${chat.isOnline ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
                        </div>
                        <div className={isSearchActive ? 'hidden sm:block' : ''}>
                           <h3 className="font-bold text-sm text-white flex items-center gap-1">
                             {chat.user.name}
                             {chat.id === BOT_ID && <CheckCircle2 size={12} className="text-blue-400" />}
                           </h3>
                           {isBlocked ? (
                               <p className="text-[10px] font-bold text-rose-500">تم حظر المستخدم</p>
                           ) : (
                               <p className={`text-[10px] font-medium ${isPeerTyping ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`}>
                                   {isPeerTyping ? t.typingNow : (chat.isOnline ? t.onlineNow : t.activeRecently)}
                                </p>
                           )}
                        </div>
                    </div>
                </div>
                {!isSelectionMode && (
                    <div className="flex items-center gap-1 md:gap-2 text-slate-400">
                        <button onClick={() => { setIsSearchActive(!isSearchActive); setSearchTerm(''); }} className={`p-2 rounded-xl transition-all ${isSearchActive ? 'bg-emerald-500 text-white' : 'hover:bg-white/5'}`}><Search size={20} /></button>
                        {!isSearchActive && (
                            <>
                                <button onClick={() => startCall('video')} disabled={isBlocked || chat.id === BOT_ID} className={`p-2 rounded-xl hover:bg-white/5 ${(isBlocked || chat.id === BOT_ID) ? 'opacity-50 cursor-not-allowed' : 'hover:text-emerald-500'}`}><Video size={20} /></button>
                                <button onClick={() => startCall('voice')} disabled={isBlocked || chat.id === BOT_ID} className={`p-2 rounded-xl hover:bg-white/5 ${(isBlocked || chat.id === BOT_ID) ? 'opacity-50 cursor-not-allowed' : 'hover:text-emerald-500'}`}><Phone size={20} /></button>
                                <button onClick={() => setShowMenu(!showMenu)} className={`p-2 rounded-xl transition-all ${showMenu ? 'bg-white/10 text-white' : 'hover:bg-white/5'}`}><MoreVertical size={20} /></button>
                            </>
                        )}
                    </div>
                )}
                {isSelectionMode && <div className="text-sm font-bold text-white bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-500/50">تم تحديد {selectedIds.size}</div>}
            </div>
            {showMenu && (
                <div className="absolute top-16 left-4 w-56 bg-slate-900 border border-white/10 rounded-[1.5rem] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
                    <button onClick={handleClearChat} className="w-full text-start px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-rose-400 transition-colors"><Eraser size={18} /> <span className="text-xs font-bold">{t.clearChat}</span></button>
                    <button onClick={handleMuteNotifications} className="w-full text-start px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-slate-300 transition-colors">{isNotificationsMuted ? <Bell size={18} className="text-rose-500" /> : <BellOff size={18} />} <span className="text-xs font-bold">{isNotificationsMuted ? 'تفعيل الإشعارات' : 'كتم الإشعارات'}</span></button>
                    <button onClick={() => { setShowSoundSettings(true); setShowMenu(false); }} className="w-full text-start px-5 py-3 hover:bg-white/5 flex items-center gap-3 text-emerald-400 transition-colors"><Settings2 size={18} /> <span className="text-xs font-bold">إعدادات الصوت</span></button>
                    <div className="h-[1px] bg-white/5 my-1"></div>
                    <button onClick={handleBlockUser} className="w-full text-start px-5 py-3 hover:bg-rose-500/10 flex items-center gap-3 text-white transition-colors"><ShieldBan size={18} className={isBlocked ? "text-emerald-500" : "text-slate-400"} /> <span className="text-xs font-bold">{isBlocked ? 'إلغاء حظر المستخدم' : t.blockUser}</span></button>
                </div>
            )}
            {isSearchActive && <div className="mt-3 animate-in slide-in-from-top-2"><div className="relative flex items-center bg-white/5 rounded-xl px-4 py-2 ring-1 ring-white/10"><Search size={14} className="text-slate-500 ml-2" /><input autoFocus placeholder={t.searchInChat} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-transparent border-none outline-none text-xs w-full text-white placeholder:text-slate-600" /><button onClick={() => { setIsSearchActive(false); setSearchTerm(''); }}><X size={16} className="text-slate-500 hover:text-rose-500" /></button></div></div>}
        </header>

        {showSoundSettings && (
            <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in" onClick={() => setShowSoundSettings(false)}>
                <div className="w-full max-w-sm bg-[#0d1117] rounded-[2rem] border border-white/10 p-6 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => setShowSoundSettings(false)} className="absolute top-4 left-4 p-2 text-slate-500 hover:text-white bg-white/5 rounded-full"><X size={18} /></button>
                    <div className="flex flex-col items-center mb-8"><div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20"><Volume2 size={32} className="text-white" /></div><h3 className="text-lg font-black text-white">التحكم بالأصوات</h3><p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">تخصيص كامل للتجربة الصوتية</p></div>
                    <div className="space-y-6">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5"><div className="flex justify-between items-center mb-3"><div className="flex items-center gap-2 text-slate-300"><Bell size={16} /><span className="text-xs font-bold">إشعارات الرسائل</span></div><span className="text-[10px] font-mono text-emerald-400">{soundVolumes.message}%</span></div><input type="range" min="0" max="100" value={soundVolumes.message} onChange={(e) => setSoundVolumes(prev => ({ ...prev, message: Number(e.target.value) }))} className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500" /></div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5"><div className="flex justify-between items-center mb-3"><div className="flex items-center gap-2 text-slate-300"><Music size={16} /><span className="text-xs font-bold">نغمة الرنين</span></div><span className="text-[10px] font-mono text-emerald-400">{soundVolumes.call}%</span></div><input type="range" min="0" max="100" value={soundVolumes.call} onChange={(e) => setSoundVolumes(prev => ({ ...prev, call: Number(e.target.value) }))} className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500" /></div>
                        <div onClick={() => setApplyGlobalSound(!applyGlobalSound)} className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${applyGlobalSound ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/5'}`}><div className="flex items-center gap-3"><div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${applyGlobalSound ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'}`}>{applyGlobalSound && <Check size={12} className="text-white" strokeWidth={4} />}</div><span className={`text-xs font-bold ${applyGlobalSound ? 'text-white' : 'text-slate-400'}`}>تطبيق على جميع الدردشات</span></div></div>
                    </div>
                    <button onClick={() => setShowSoundSettings(false)} className="w-full mt-6 py-4 bg-white text-black rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors">حفظ الإعدادات</button>
                </div>
            </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 pt-24 pb-24 space-y-4 no-scrollbar bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]" onClick={onToggleUi}>
            {filteredMessages.map((msg) => {
                const isMe = msg.senderId === 'me';
                const isSystem = msg.senderId === 'system';
                const isBot = msg.senderId === BOT_ID;
                const myAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${myId}`;
                const peerAvatar = chat.user.avatar;

                if (isSystem) return <div key={msg.id} className="flex justify-center my-4"><span className="text-[10px] bg-white/5 px-3 py-1 rounded-full text-slate-500 font-medium">{msg.text}</span></div>;

                return (
                    <div key={msg.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group select-none relative mb-1 items-end gap-2`} onClick={() => { if (isSelectionMode) handleToggleSelection(msg.id); }}>
                        {isSelectionMode && (
                            <div className={`transition-all duration-300 ${isMe ? 'order-last' : 'order-first'}`}>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${selectedIds.has(msg.id) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 bg-transparent'}`}>{selectedIds.has(msg.id) && <Check size={12} className="text-white" strokeWidth={4} />}</div>
                            </div>
                        )}
                        {!isMe && !isSelectionMode && <img src={peerAvatar} className="w-8 h-8 rounded-full mb-1 shadow-md border border-white/10 shrink-0" alt="Peer" />}

                        <div className={`relative max-w-[80%] flex flex-col ${isMe ? 'items-end' : 'items-start'} transition-transform active:scale-95 duration-200 ${isSelectionMode ? 'pointer-events-none' : ''}`} onMouseDown={() => handleTouchStart(msg)} onTouchStart={() => handleTouchStart(msg)} onMouseUp={handleTouchEnd} onTouchEnd={handleTouchEnd} onMouseLeave={handleTouchEnd} onContextMenu={(e) => { e.preventDefault(); setSelectedMessage(msg); }}>
                            {msg.type === 'sticker' && <img src={msg.stickerUrl} alt="sticker" className="w-28 h-28 object-contain drop-shadow-lg" />}
                            {msg.type === 'gift' && <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 text-center"><img src={msg.giftUrl} alt="gift" className="w-20 h-20 object-contain mx-auto mb-2 animate-bounce-subtle" /><span className="text-[10px] font-black text-amber-500 uppercase">Gift Sent!</span></div>}
                            
                            {msg.type === 'text' && (
                                <div className={`relative px-4 py-2 text-sm font-medium shadow-sm transition-all duration-500 rounded-2xl min-w-[100px] ${isMe ? 'bg-[#272a30] text-slate-100 rounded-tl-none border border-white/5' : isBot ? 'bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30 text-slate-100 rounded-tl-sm shadow-lg' : 'bg-[#1f2937] text-slate-200 border border-white/5 rounded-tl-sm shadow-md'}`}>
                                    {isBot && <div className="text-[9px] font-black text-indigo-400 mb-1 flex items-center gap-1"><Settings2 size={10} /> HiSee Assistant</div>}
                                    <p className={`mb-3 leading-relaxed ${isMe ? 'text-left' : 'text-right'}`}>{msg.text}</p>
                                    <div className={`absolute bottom-1 ${isMe ? 'left-2' : 'right-2'} flex items-center gap-1 opacity-50`}><span className="text-[9px] font-mono tracking-tight">{msg.timestamp}</span>{isMe && <StatusIndicator isRead={msg.isRead} type={msg.type} customStatus={msgStatuses[msg.id]} />}</div>
                                </div>
                            )}

                            {msg.type === 'location' && msg.location && <div className="p-1.5 bg-slate-800 rounded-2xl border border-white/10 overflow-hidden w-64 shadow-xl"><div className="h-32 bg-slate-700 relative rounded-xl overflow-hidden mb-2"><div className="absolute inset-0 bg-slate-600 opacity-50 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/World_map_blank_without_borders.svg/1000px-World_map_blank_without_borders.svg.png')] bg-cover"></div><div className="absolute inset-0 flex items-center justify-center"><MapPin size={32} className="text-rose-500 drop-shadow-lg animate-bounce" fill="currentColor" /></div></div><div className="px-2 pb-2"><h4 className="text-xs font-bold text-white mb-1">موقع جغرافي</h4><p className="text-[10px] text-slate-400 truncate">{msg.location.lat.toFixed(4)}, {msg.location.lng.toFixed(4)}</p><button className="w-full mt-2 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold text-emerald-400 transition-colors">فتح في الخرائط</button></div></div>}
                            {msg.type === 'contact' && msg.contact && <div className="p-4 bg-slate-800 rounded-2xl border border-white/10 w-64 shadow-xl flex items-center gap-4"><div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-slate-400">{msg.contact.avatar ? <img src={msg.contact.avatar} className="w-full h-full rounded-full" /> : <User size={24} />}</div><div className="flex-1 min-w-0"><h4 className="text-sm font-bold text-white truncate">{msg.contact.name}</h4><p className="text-[10px] text-slate-400">{msg.contact.phone}</p><button className="text-[10px] text-emerald-500 font-bold mt-1">حفظ جهة الاتصال</button></div></div>}
                            {msg.type === 'poll' && msg.poll && <div className="p-4 bg-slate-800 rounded-2xl border border-white/10 w-64 shadow-xl"><div className="flex items-center gap-2 mb-3"><BarChart2 size={16} className="text-yellow-400" /><h4 className="text-xs font-bold text-white">{msg.poll.question}</h4></div><div className="space-y-2">{msg.poll.options.map(opt => <div key={opt.id} className="relative h-8 bg-white/5 rounded-lg overflow-hidden cursor-pointer hover:bg-white/10 transition-colors"><div className="absolute inset-0 bg-emerald-500/20" style={{ width: `${(opt.votes / 10) * 100}%` }}></div><div className="absolute inset-0 flex items-center justify-between px-3"><span className="text-[10px] font-bold text-white z-10">{opt.text}</span><span className="text-[9px] text-white/60 z-10">{opt.votes}</span></div></div>)}</div><div className="mt-3 text-[9px] text-slate-500 text-center border-t border-white/5 pt-2">إجمالي الأصوات: 7</div></div>}
                            {msg.type === 'document' && <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-2xl border border-white/10 w-64 shadow-xl hover:bg-slate-700/50 transition-colors cursor-pointer"><div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400"><FileText size={20} /></div><div className="flex-1 min-w-0"><h4 className="text-xs font-bold text-white truncate">{msg.fileName || 'Document'}</h4><p className="text-[9px] text-slate-400">{msg.fileSize || '0 KB'} • PDF</p></div><div className="p-2 bg-white/5 rounded-lg text-slate-400"><Download size={14} /></div></div>}
                            {msg.type === 'image' && msg.imageUrl && <div className="relative rounded-2xl overflow-hidden shadow-xl border border-white/10 group/img"><img src={msg.imageUrl} alt="attached" className="max-w-[240px] max-h-[300px] object-cover" /><div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center"><button className="p-2 bg-black/50 rounded-full text-white hover:bg-black/70"><Eye size={20} /></button></div></div>}

                            {/* CUSTOM AUDIO MESSAGE DESIGN */}
                            {msg.type === 'audio' && (
                                <div className={`relative flex items-center gap-4 p-3 rounded-full min-w-[220px] transition-all duration-500 ${
                                    isMe
                                     ? msg.isRead
                                        ? 'bg-gradient-to-r from-indigo-900 to-blue-900 border border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.3)]'
                                        : 'bg-slate-800 border border-white/5'
                                     : 'bg-gradient-to-r from-[#1f2937] to-[#111827] border border-white/5'
                                }`}>
                                    <div className="relative">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); toggleAudioPlay(msg.id, msg.audioUrl || ''); }} 
                                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                                playingAudioId === msg.id 
                                                ? 'bg-amber-400 text-black animate-pulse shadow-lg shadow-amber-400/50' 
                                                : isMe 
                                                    ? 'bg-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white' 
                                                    : msg.isRead 
                                                        ? 'bg-slate-700 text-slate-300' 
                                                        : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 animate-bounce-subtle' 
                                            }`}
                                        >
                                            {playingAudioId === msg.id ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
                                        </button>
                                        
                                        {!msg.isRead && (
                                            <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#1f2937] shadow-[0_0_8px_#34d399] animate-pulse z-10" />
                                        )}
                                    </div>
                                    
                                    <div className="flex-1 flex flex-col justify-center gap-1 pb-3">
                                         <AudioWaveform isPlaying={playingAudioId === msg.id} progress={playingAudioId === msg.id ? audioProgress : 0} isRead={!!msg.isRead} />
                                         <div className="flex justify-between items-center w-full px-1">
                                            <span className={`text-[8px] font-mono tracking-wider ${msg.isRead ? 'text-indigo-200' : 'text-slate-400'}`}>
                                                {playingAudioId === msg.id ? currentAudioTime : msg.audioDuration}
                                            </span>
                                         </div>
                                    </div>

                                    <div className={`absolute bottom-1.5 ${isMe ? 'left-3' : 'right-3'} flex items-center gap-1 opacity-60`}>
                                         <span className="text-[9px] font-mono tracking-tight">{msg.timestamp}</span>
                                         {isMe && <StatusIndicator isRead={msg.isRead} type={msg.type} customStatus={msgStatuses[msg.id]} />}
                                    </div>
                                </div>
                            )}

                            {msg.type !== 'text' && msg.type !== 'audio' && (
                                <div className="flex items-center gap-1.5 mt-1.5 px-2 opacity-80">
                                    <span className="text-[9px] text-slate-400 font-medium">{msg.timestamp}</span>
                                    {isMe && <StatusIndicator isRead={msg.isRead} type={msg.type} customStatus={msgStatuses[msg.id]} />}
                                </div>
                            )}
                        </div>
                        {isMe && !isSelectionMode && <img src={myAvatar} className="w-8 h-8 rounded-full mb-1 shadow-md border border-white/10 shrink-0" alt="Me" />}
                    </div>
                );
            })}
        </div>

        {selectedMessage && (
            <div className="absolute inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-end justify-center animate-in fade-in" onClick={() => setSelectedMessage(null)}>
                <div className="w-full bg-[#0d1117] rounded-t-[2rem] p-6 border-t border-white/10 flex flex-col gap-3 pb-12 animate-in slide-in-from-bottom" onClick={(e) => e.stopPropagation()}>
                    <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-4"></div>
                    <button onClick={handleEnterSelectionMode} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white"><CheckSquare size={20} className="text-emerald-500" /><span className="font-bold text-sm">تحديد</span></button>
                    {selectedMessage.type === 'text' && <button onClick={handleCopyMessage} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white"><Copy size={20} className="text-slate-400" /><span className="font-bold text-sm">نسخ النص</span></button>}
                    {selectedMessage.senderId === 'me' && <button onClick={() => handleDeleteMessage(true)} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-rose-500"><Trash2 size={20} /><span className="font-bold text-sm">حذف لدى الجميع</span></button>}
                    <button onClick={() => handleDeleteMessage(false)} className="flex items-center gap-4 w-full p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-rose-400"><Trash2 size={20} /><span className="font-bold text-sm">حذف لدي</span></button>
                    <button onClick={() => setSelectedMessage(null)} className="w-full p-4 rounded-2xl bg-slate-900 text-slate-500 font-bold text-sm mt-2">إلغاء</button>
                </div>
            </div>
        )}

        {!isBlocked ? (
            <div className="absolute bottom-0 left-0 right-0 p-3 glass m-3 rounded-[2rem] flex items-center gap-2 mb-4 z-40 border border-white/10" onClick={(e) => e.stopPropagation()}>
                {isSelectionMode ? (
                    <div className="flex-1 flex items-center justify-between px-2 animate-in slide-in-from-bottom">
                        <button onClick={handleExitSelectionMode} className="p-3 bg-white/10 rounded-full text-white hover:bg-white/20"><X size={20} /></button>
                        <div className="flex items-center gap-4">
                            <button onClick={handleSelectAll} className="flex flex-col items-center gap-1 text-white hover:text-emerald-400"><CheckCircle2 size={20} /><span className="text-[9px] font-bold">الكل</span></button>
                            <button onClick={handleBulkCopy} className="flex flex-col items-center gap-1 text-white hover:text-blue-400"><Copy size={20} /><span className="text-[9px] font-bold">نسخ</span></button>
                            <button onClick={handleBulkDelete} className="flex flex-col items-center gap-1 text-rose-500 hover:text-rose-400"><Trash2 size={20} /><span className="text-[9px] font-bold">حذف</span></button>
                        </div>
                    </div>
                ) : isRecording ? (
                <div className="flex-1 flex items-center justify-between px-4 animate-in fade-in" onTouchMove={handleRecordMove} onMouseMove={handleRecordMove} onTouchEnd={handleRecordEnd} onMouseUp={handleRecordEnd}>
                    <div className="flex items-center gap-3"><div className="w-3 h-3 bg-rose-500 rounded-full animate-pulse shadow-[0_0_10px_#f43f5e]"></div><span className="font-mono text-white text-sm font-bold tracking-widest">{formatDuration(recordTime)}</span></div>
                    <div className={`flex items-center gap-2 transition-all duration-300 ${isCanceling ? 'text-rose-500 scale-110 font-black' : 'text-slate-400'}`}><ArrowRight size={16} className={`animate-bounce-horizontal ${isCanceling ? 'text-rose-500' : ''}`} /><span className="text-[10px] uppercase tracking-widest">اسحب للإلغاء</span><Trash2 size={20} className={isCanceling ? 'animate-bounce' : ''} /></div>
                </div>
                ) : (
                <>
                        <button onClick={() => setShowGiftPicker(!showGiftPicker)} className="p-2 text-slate-500 hover:text-yellow-400 transition-colors"><Gift size={22} /></button>
                        <button onClick={() => setShowStickerPicker(!showStickerPicker)} className="p-2 text-slate-500 hover:text-emerald-500 transition-colors"><Smile size={22} /></button>
                        <div className="flex-1 bg-slate-800/50 backdrop-blur-md rounded-3xl flex items-center px-4 py-2 ring-1 ring-white/10 focus-within:ring-emerald-500/30 transition-all">
                            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend('text', input)} placeholder={chat.id === BOT_ID ? "اسأل مساعد HiSee..." : t.writeYourMessage} className="w-full bg-transparent border-none outline-none text-sm text-white placeholder-slate-500" />
                            <button onClick={() => setShowAttachmentMenu(!showAttachmentMenu)} className={`transition-colors ${showAttachmentMenu ? 'text-emerald-500 rotate-45' : 'text-slate-500 hover:text-white'}`}><Paperclip size={18} /></button>
                        </div>
                </>
                )}

                {!isSelectionMode && (
                    input.trim() ? (
                        <button onClick={() => handleSend('text', input)} className="w-11 h-11 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-500 transition-all active:scale-90"><Send size={20} className="translate-x-0.5" /></button>
                    ) : (
                        <button 
                        onMouseDown={handleRecordStart}
                        onTouchStart={handleRecordStart}
                        onTouchEnd={handleRecordEnd}
                        onMouseUp={handleRecordEnd}
                        className={`flex items-center justify-center transition-all duration-200 shadow-xl ${
                            isRecording 
                            ? 'w-14 h-14 scale-110 bg-rose-600 text-white shadow-[0_0_25px_#e11d48] rounded-full animate-pulse' 
                            : 'w-11 h-11 rounded-full bg-slate-800 text-slate-400 hover:bg-emerald-500/20 hover:text-emerald-500' 
                        }`}
                        >
                        <Mic size={isRecording ? 28 : 20} className={isRecording ? "animate-bounce" : ""} />
                        </button>
                    )
                )}
            </div>
        ) : (
            <div className="absolute bottom-0 left-0 right-0 p-6 glass m-3 rounded-[2rem] flex items-center justify-center gap-3 z-40 border border-rose-500/20 bg-rose-500/5"><ShieldBan size={20} className="text-rose-500" /><span className="text-rose-500 font-bold text-xs uppercase tracking-widest">لقد قمت بحظر هذا المستخدم</span></div>
        )}

        {showAttachmentMenu && !isRecording && !isSelectionMode && (
            <div className="absolute bottom-24 right-4 w-64 bg-slate-900/95 backdrop-blur-xl border border-white/10 p-4 rounded-[2rem] z-50 animate-in slide-in-from-bottom-4 zoom-in-95 shadow-2xl grid grid-cols-3 gap-3" onClick={(e) => e.stopPropagation()}>
                {[ { id: 'location', icon: <MapPin size={24} />, label: isLoadingLocation ? 'جاري..' : 'الموقع', color: isLoadingLocation ? 'bg-slate-600 animate-pulse' : 'bg-green-500', action: handleShareLocation }, { id: 'gallery', icon: <ImageIcon size={24} />, label: 'المعرض', color: 'bg-purple-500', action: handleGalleryClick }, { id: 'document', icon: <FileText size={24} />, label: 'مستند', color: 'bg-indigo-500', action: handleDocumentClick }, { id: 'contact', icon: <User size={24} />, label: 'جهة اتصال', color: 'bg-blue-500', action: handleShareContact }, { id: 'poll', icon: <BarChart2 size={24} />, label: 'تصويت', color: 'bg-yellow-500', action: handleCreatePoll }, { id: 'audio', icon: <Volume2 size={24} />, label: 'صوت', color: 'bg-rose-500', action: handleAudioClick } ].map(item => ( <button key={item.id} onClick={item.action} disabled={item.id === 'location' && isLoadingLocation} className="flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-white/5 transition-colors group"> <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>{item.icon}</div> <span className="text-[10px] font-bold text-slate-300">{item.label}</span> </button> ))}
            </div>
        )}
        {(showStickerPicker || showGiftPicker) && !isRecording && !isSelectionMode && (
            <div className="absolute bottom-24 left-4 right-4 bg-slate-950/95 backdrop-blur-3xl border border-white/10 p-4 rounded-3xl z-50 animate-in slide-in-from-bottom-4 shadow-2xl h-48 overflow-y-auto no-scrollbar grid grid-cols-5 gap-2" onClick={(e) => e.stopPropagation()}>
                {showStickerPicker ? EMOJI_STICKERS.map((s, i) => <img key={i} src={s} onClick={() => handleSend('sticker', s)} className="w-14 h-14 object-contain cursor-pointer hover:scale-110 transition-transform" />) : MOCK_GIFTS.map((g) => ( <div key={g.id} onClick={() => handleSend('gift', g.imageUrl)} className="flex flex-col items-center gap-1 cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-all"><img src={g.imageUrl} className="w-12 h-12 object-contain" /><span className="text-[9px] font-bold text-slate-400">{g.name}</span></div> ))}
            </div>
        )}
        {isCalling && (
            <div className="absolute inset-0 z-[100] bg-[#0a0c10] flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
                {isCalling === 'video' ? ( <><video ref={myCameraRef} autoPlay muted playsInline className={`absolute inset-0 w-full h-full object-cover z-0 ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`} /> {callStatus === 'connected' && ( <div className="absolute top-6 left-6 w-28 h-40 bg-slate-900 rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl z-30 group animate-in slide-in-from-left"><div className="w-full h-full relative"><img src={chat.user.avatar} className="w-full h-full object-cover opacity-80" alt="Peer" /><div className="absolute inset-0 flex items-center justify-center bg-black/30"><div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div></div></div></div> )} <button onClick={toggleCamera} className="absolute top-6 right-6 p-3 bg-black/40 rounded-full text-white backdrop-blur-md hover:bg-white/20 transition-all z-40 border border-white/10"><RotateCcw size={20} /></button> </> ) : ( <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#10b98120_0%,_transparent_60%)] animate-pulse"></div> )}
                <div className="relative z-20 flex flex-col items-center gap-4 mt-20 pointer-events-none"> <div className="text-center space-y-1 drop-shadow-md"> <h2 className="text-3xl font-black text-white">{chat.user.name}</h2> {callStatus === 'ringing' ? ( <p className="text-emerald-400 font-bold animate-pulse tracking-widest text-sm uppercase bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">جاري الاتصال...</p> ) : callStatus === 'connected' ? ( <p className="text-white/90 font-mono text-xl tracking-widest bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">{formatDuration(callDuration)}</p> ) : ( <p className="text-rose-500 font-bold uppercase tracking-widest text-sm bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">تم إنهاء المكالمة</p> )} </div> </div>
                <div className="absolute bottom-12 flex items-center gap-8 z-20"> <button onClick={() => setIsMuted(!isMuted)} className={`w-16 h-16 rounded-full flex items-center justify-center transition-all border shadow-lg ${isMuted ? 'bg-white text-black' : 'bg-black/40 text-white border-white/20 backdrop-blur-md hover:bg-black/60'}`}>{isMuted ? <MicOff size={28} /> : <Mic size={28} />}</button> <button onClick={endCall} className="w-20 h-20 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-2xl shadow-rose-600/40 hover:scale-110 transition-all border-4 border-rose-500/50"><PhoneOff size={32} fill="currentColor" /></button> {isCalling === 'video' ? ( <button onClick={() => setIsCameraOff(!isCameraOff)} className={`w-16 h-16 rounded-full flex items-center justify-center transition-all border shadow-lg ${isCameraOff ? 'bg-white text-black' : 'bg-black/40 text-white border-white/20 backdrop-blur-md hover:bg-black/60'}`}>{isCameraOff ? <CameraOff size={28} /> : <Video size={28} />}</button> ) : ( <button className="w-16 h-16 rounded-full bg-black/40 text-white border border-white/20 flex items-center justify-center backdrop-blur-md shadow-lg"><Volume2 size={28} /></button> )} </div>
            </div>
        )}
    </div>
  );
};

export default ChatWindow;

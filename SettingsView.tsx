
import React, { useState, useRef, useEffect } from 'react';
import { AppSettings, Language, ThemeMode } from '../types'; 
import { 
  ArrowRight, Bell, Volume2, LogOut, Globe, Check, ChevronLeft, ChevronRight, 
  Palette, UserCog, Camera, Share2, Download, X, Shield, Lock, FileText, 
  Smartphone, HelpCircle, AlertCircle, Eye, Key, FileCheck, LifeBuoy,
  ToggleLeft, ToggleRight, ExternalLink, ChevronDown, ChevronUp, AlertTriangle,
  Fingerprint, ShieldCheck, ScrollText, MessageCircle, Copy, Link2, Send, QrCode,
  Rocket, CloudLightning, Github
} from 'lucide-react'; 
import { translations } from '../translations'; 
import { getPwaPrompt, promptInstall } from '../services/pwa';

interface Props {
  lang: Language;
  setLang: (lang: Language) => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onBack: () => void;
  myId: string;
}

// مكون لعلم كردستان
const KurdistanFlag = () => (
  <svg viewBox="0 0 300 200" className="w-8 h-6 rounded shadow-sm object-cover overflow-hidden shrink-0">
    <rect width="300" height="200" fill="white"/>
    <rect width="300" height="66.6" y="0" fill="#ED2024"/>
    <rect width="300" height="66.6" y="133.4" fill="#278E43"/>
    <circle cx="150" cy="100" r="40" fill="#FFC000"/>
    <g transform="translate(150, 100)">
       {[...Array(21)].map((_, i) => (
         <polygon key={i} points="0,0 5,-45 -5,-45" fill="#FFC000" transform={`rotate(${i * (360/21)})`} />
       ))}
    </g>
  </svg>
);

const LANGUAGES_DATA: { code: Language; name: string; nativeName: string; flag: React.ReactNode }[] = [
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: <span className="text-2xl">🇸🇦</span> },
  { code: 'en', name: 'English', nativeName: 'English', flag: <span className="text-2xl">🇺🇸</span> },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: <span className="text-2xl">🇩🇪</span> },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: <span className="text-2xl">🇹🇷</span> },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: <span className="text-2xl">🇷🇺</span> },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: <span className="text-2xl">🇺🇦</span> },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: <span className="text-2xl">🇫🇷</span> },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: <span className="text-2xl">🇪🇸</span> },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: <span className="text-2xl">🇨🇳</span> },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: <span className="text-2xl">🇮🇳</span> },
];

const SettingsView: React.FC<Props> = ({ lang, setLang, settings, setSettings, onBack, myId }) => {
  const t = translations[lang] || translations.ar;
  const isRtl = lang === 'ar' || lang === 'ckb';
  
  const [currentView, setCurrentView] = useState<'main' | 'languages' | 'kurdish_dialects' | 'appearance' | 'privacy' | 'security' | 'about' | 'terms' | 'help' | 'manager' | 'deploy_guide'>('main');
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  
  // PWA State
  const [canInstall, setCanInstall] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  useEffect(() => {
    const checkPrompt = () => {
        const prompt = getPwaPrompt();
        setCanInstall(!!prompt);
    };
    
    checkPrompt();
    const timer = setInterval(checkPrompt, 1000);

    if (window.matchMedia('(display-mode: standalone)').matches) {
        setIsAppInstalled(true);
    }

    return () => clearInterval(timer);
  }, []);

  const handleInstallClick = async () => {
      const installed = await promptInstall();
      if (installed) {
          setIsAppInstalled(true);
          setCanInstall(false);
      }
  };

  const [managerInfo, setManagerInfo] = useState({ name: 'Admin User', title: 'مدير النظام', bio: 'مسؤول إدارة تطبيق HiSee وتطوير المجتمع.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleToggleNotifications = () => setSettings(prev => ({ ...prev, notifications: !prev.notifications }));
  const handleToggleSound = () => setSettings(prev => ({ ...prev, sound: !prev.sound }));
  const handleLogout = () => { if(confirm(t.logout + "؟")) window.location.reload(); };
  
  const handleBack = () => { 
      if (currentView === 'kurdish_dialects') setCurrentView('languages'); 
      else if (currentView !== 'main') setCurrentView('main'); 
      else onBack(); 
  };

  const getHeaderTitle = () => { 
      switch (currentView) { 
          case 'languages': return t.language; 
          case 'kurdish_dialects': return 'Kurdî'; 
          case 'appearance': return 'المظهر'; 
          case 'privacy': return 'الخصوصية';
          case 'security': return 'الأمان';
          case 'about': return 'عن التطبيق'; 
          case 'terms': return 'الشروط والسياسات';
          case 'help': return 'المساعدة والدعم';
          case 'manager': return 'مدير التطبيق'; 
          case 'deploy_guide': return 'دليل النشر (مهم)'; 
          default: return t.settings; 
      } 
  };

  // --- SAFE LINK GENERATION FOR PREVIEW ENVS ---
  const generateLink = () => {
      const currentUrl = window.location.href;
      const cleanUrl = currentUrl.split('#')[0];
      return `${cleanUrl}#u=${myId}`;
  };

  const handleShareClick = () => { 
      const link = generateLink();
      setGeneratedLink(link);
      setShowShareModal(true);
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(generatedLink);
      alert('تم نسخ الرابط! 📋');
  };

  const shareToNative = async () => {
      const shareData = {
          title: 'HiSee Pro',
          text: `انضم إلي في HiSee Pro!`,
          url: generatedLink
      };
      if (navigator.share && navigator.canShare(shareData)) {
          try { await navigator.share(shareData); } catch (e) {}
      } else {
          copyToClipboard();
      }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onload = (e) => { setManagerInfo(prev => ({ ...prev, avatar: e.target?.result as string })); }; reader.readAsDataURL(file); } };
  const handleSaveManager = () => { alert("تم حفظ بيانات المدير بنجاح!"); setCurrentView('main'); };

  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;
  const ToggleIcon = ({ active }: { active: boolean }) => active ? <div className="w-10 h-6 bg-emerald-500 rounded-full relative transition-colors"><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isRtl ? 'left-1' : 'right-1'}`}></div></div> : <div className="w-10 h-6 bg-slate-700 rounded-full relative transition-colors"><div className={`absolute top-1 w-4 h-4 bg-white/50 rounded-full transition-all ${isRtl ? 'right-1' : 'left-1'}`}></div></div>;

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0c10] p-6 md:p-10 overflow-hidden text-white font-light relative">
        
        {/* SHARE MODAL */}
        {showShareModal && (
            <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200" onClick={() => setShowShareModal(false)}>
                <div className="w-full max-w-sm bg-gradient-to-b from-slate-800 to-black border border-white/10 rounded-[2.5rem] p-1 shadow-2xl relative overflow-hidden" onClick={(e) => e.stopPropagation()}>
                    <div className="bg-[#0f0f10] rounded-[2.3rem] p-6 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-b-[50%] blur-xl pointer-events-none"></div>
                        <div className="relative z-10">
                            <h3 className="text-xl font-black text-white italic tracking-tighter mb-6">بطاقة الهوية الرقمية</h3>
                            <div className="bg-white p-2 rounded-3xl w-48 h-48 mx-auto mb-6 shadow-xl relative group">
                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(generatedLink)}&bgcolor=ffffff&color=000000&margin=10`} alt="QR Code" className="w-full h-full object-contain rounded-2xl" />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="bg-white p-1 rounded-full shadow-lg">
                                        <div className="w-8 h-8 bg-[#0a0c10] rounded-full flex items-center justify-center"><span className="text-emerald-500 font-black text-[8px]">HS</span></div>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm font-bold text-white mb-1">@{myId}</p>
                            <p className="text-[10px] text-slate-500 mb-6 uppercase tracking-widest">HiSee Pro Member</p>
                            <div className="flex gap-3 justify-center mb-4">
                                <button onClick={copyToClipboard} className="flex-1 py-3 bg-white/5 rounded-xl text-xs font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"><Copy size={16} /> نسخ</button>
                                <button onClick={shareToNative} className="flex-1 py-3 bg-emerald-600 rounded-xl text-xs font-bold text-white hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"><Share2 size={16} /> مشاركة</button>
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setShowShareModal(false)} className="absolute top-4 right-4 p-2 bg-black/20 rounded-full text-slate-400 hover:text-white backdrop-blur-sm z-20"><X size={18} /></button>
                </div>
            </div>
        )}

        <header className="mb-8 flex items-center gap-4 shrink-0">
            <button onClick={handleBack} className="p-2.5 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all active:scale-95">
              {isRtl ? <ArrowRight size={24} /> : <ArrowRight size={24} className="rotate-180" />}
            </button>
            <div>
                <h1 className="text-2xl font-bold mb-1">{getHeaderTitle()}</h1>
                {currentView === 'main' && <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pro v7.0</span>}
            </div>
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar pb-24"> 
            {currentView === 'main' && (
              <div className="space-y-4 animate-in slide-in-from-start duration-300">
                {/* --- IMPORTANT DEPLOY CARD --- */}
                <div 
                    className="rounded-[2rem] p-6 shadow-2xl border relative overflow-hidden group cursor-pointer transition-all duration-500 bg-gradient-to-br from-indigo-900 to-blue-900 border-indigo-500/30"
                    onClick={() => setCurrentView('deploy_guide')}
                >
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg bg-white/10 backdrop-blur-sm">
                                <Rocket size={24} className="animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-white">كيف تنشر التطبيق؟</h3>
                                <p className="text-[10px] font-bold opacity-90 text-indigo-200">
                                    احصل على رابط حقيقي دائم 🔗
                                </p>
                            </div>
                        </div>
                        <div className="bg-white/20 p-2 rounded-full">
                            <ChevronIcon size={24} />
                        </div>
                    </div>
                </div>

                {/* --- SMART INSTALL APP CARD --- */}
                {!isAppInstalled && canInstall && (
                    <div 
                        className="rounded-[2rem] p-6 shadow-2xl border relative overflow-hidden group cursor-pointer transition-all duration-500 bg-gradient-to-br from-emerald-600 to-teal-800 border-emerald-500/30"
                        onClick={handleInstallClick}
                    >
                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg bg-white/20 backdrop-blur-sm">
                                    <Download size={24} className="animate-bounce" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-white">تثبيت التطبيق</h3>
                                    <p className="text-[10px] font-bold opacity-90 text-emerald-100">
                                        تثبيت سريع على جهازك
                                    </p>
                                </div>
                            </div>
                            <div className="bg-white/20 p-2 rounded-full">
                                <ChevronIcon size={24} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Account & Security Group */}
                <div className="glass rounded-[2rem] overflow-hidden border border-white/5 shadow-lg mt-4">
                    <button onClick={() => setCurrentView('manager')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center"><UserCog size={20} /></div><span className="text-sm font-bold">مدير التطبيق</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    <button onClick={() => setCurrentView('privacy')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center"><Eye size={20} /></div><span className="text-sm font-bold">الخصوصية</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    <button onClick={() => setCurrentView('security')} className="w-full p-5 flex items-center justify-between hover:bg-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center"><ShieldCheck size={20} /></div><span className="text-sm font-bold">الأمان</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                </div>

                {/* App Settings Group */}
                <div className="glass rounded-[2rem] overflow-hidden border border-white/5 shadow-lg mt-6">
                    <button onClick={() => setCurrentView('appearance')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center"><Palette size={20} /></div><span className="text-sm font-bold">المظهر</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    <button onClick={() => setCurrentView('languages')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><Globe size={20} /></div><span className="text-sm font-bold">اللغة / Language</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    <div className="p-5 flex items-center justify-between border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center"><Bell size={20} /></div><span className="text-sm font-bold">{t.notifications}</span></div><button onClick={handleToggleNotifications}><ToggleIcon active={settings.notifications} /></button></div>
                    <div className="p-5 flex items-center justify-between"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center"><Volume2 size={20} /></div><span className="text-sm font-bold">الأصوات</span></div><button onClick={handleToggleSound}><ToggleIcon active={settings.sound} /></button></div>
                </div>

                {/* Support & Legal Group */}
                <div className="glass rounded-[2rem] overflow-hidden border border-white/5 shadow-lg mt-6">
                    <button onClick={() => setCurrentView('help')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-cyan-500/10 text-cyan-500 flex items-center justify-center"><HelpCircle size={20} /></div><span className="text-sm font-bold">المساعدة والدعم</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    <button onClick={() => setCurrentView('terms')} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-slate-500/10 text-slate-400 flex items-center justify-center"><FileText size={20} /></div><span className="text-sm font-bold">الشروط والسياسات</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                    
                    <button onClick={handleShareClick} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5 group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform"><Share2 size={20} /></div>
                            <span className="text-sm font-bold">مشاركة التطبيق</span>
                        </div>
                        <ChevronIcon size={20} className="text-slate-600"/>
                    </button>
                    
                    <button onClick={() => setCurrentView('about')} className="w-full p-5 flex items-center justify-between hover:bg-white/5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-teal-500/10 text-teal-500 flex items-center justify-center"><AlertCircle size={20} /></div><span className="text-sm font-bold">عن التطبيق</span></div><ChevronIcon size={20} className="text-slate-600"/></button>
                </div>

                <button onClick={handleLogout} className="w-full p-5 glass rounded-[2rem] flex items-center justify-between border border-white/5 shadow-lg mt-6 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all group">
                    <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center"><LogOut size={20} /></div><span className="text-sm font-bold text-rose-500">{t.logout}</span></div>
                </button>
              </div>
            )}
            
            {/* --- DEPLOY GUIDE VIEW (NEW) --- */}
            {currentView === 'deploy_guide' && (
                <div className="space-y-6 animate-in slide-in-from-start duration-300">
                    <div className="bg-gradient-to-br from-indigo-900 to-blue-900 p-6 rounded-[2rem] border border-indigo-500/30 shadow-2xl text-center">
                        <Rocket size={48} className="mx-auto mb-4 text-white" />
                        <h2 className="text-xl font-black text-white mb-2">لماذا الرابط مؤقت؟</h2>
                        <p className="text-xs text-indigo-200 leading-relaxed font-bold">
                            أنت الآن في "ورشة العمل" (Preview Mode). الروابط هنا تتغير باستمرار لأسباب أمنية من المزود.
                            <br/><br/>
                            للحصول على رابط حقيقي دائم (مثل <code>my-hisee.vercel.app</code>)، يجب عليك نشر التطبيق.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">خطوات النشر (مجاناً)</h3>
                        
                        <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5 flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-black text-white shrink-0">1</div>
                            <div>
                                <h4 className="font-bold text-white text-sm mb-1">تحميل الكود (Download)</h4>
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                    ابحث عن زر <b>Export</b> أو <b>Download Project</b> في القائمة العلوية لهذا المحرر واحفظ الملفات على جهازك.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5 flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center font-black text-white shrink-0"><Github size={20} /></div>
                            <div>
                                <h4 className="font-bold text-white text-sm mb-1">رفع إلى GitHub</h4>
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                    أنشئ حساباً على GitHub.com، ثم أنشئ مستودعاً جديداً (New Repository) وارفع الملفات التي حملتها.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5 flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center font-black text-white shrink-0"><CloudLightning size={20} /></div>
                            <div>
                                <h4 className="font-bold text-white text-sm mb-1">النشر عبر Netlify / Vercel</h4>
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                    اذهب إلى موقع <b>Netlify.com</b> (الأسهل).
                                    <br/>
                                    سجل دخولك، ثم اسحب مجلد المشروع وأفلته هناك (Drop folder).
                                    <br/>
                                    سيتم منحك رابطاً حقيقياً فوراً!
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-emerald-900/20 border border-emerald-500/30 rounded-2xl text-center">
                        <p className="text-[10px] text-emerald-400 font-bold">
                            لقد قمت بتجهيز ملفات الإعدادات (vercel.json و _redirects) لك مسبقاً. التطبيق جاهز للنشر فوراً! 🚀
                        </p>
                    </div>
                </div>
            )}

            {/* --- LANGUAGES VIEW --- */}
            {currentView === 'languages' && (
              <div className="space-y-2 animate-in slide-in-from-start duration-300">
                {LANGUAGES_DATA.map(l => (
                  <button key={l.code} onClick={() => setLang(l.code)} className="w-full p-4 bg-white/5 rounded-2xl flex justify-between items-center hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      {l.flag}
                      <span className="text-sm font-bold">{l.nativeName}</span>
                    </div>
                    {lang === l.code && <Check size={16} className="text-emerald-500" />}
                  </button>
                ))}
                
                <button onClick={() => setCurrentView('kurdish_dialects')} className="w-full p-4 bg-gradient-to-r from-white/5 to-white/10 border border-white/5 rounded-2xl flex justify-between items-center hover:border-emerald-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <KurdistanFlag />
                      <div className="text-start">
                        <span className="block text-sm font-bold">Kurdî</span>
                        <span className="text-[10px] text-slate-400">Kurmancî / Soranî</span>
                      </div>
                    </div>
                    {isRtl ? <ChevronLeft size={16} className="text-slate-500" /> : <ChevronRight size={16} className="text-slate-500" />}
                </button>
              </div>
            )}

            {currentView === 'manager' && (
                <div className="p-6 text-center space-y-4 animate-in zoom-in-95">
                    <div className="relative w-24 h-24 mx-auto rounded-full bg-slate-800 overflow-hidden cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
                        <img src={managerInfo.avatar} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"/>
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><Camera className="text-white drop-shadow-lg"/></div>
                    </div>
                    <input type="text" value={managerInfo.name} onChange={e => setManagerInfo({...managerInfo, name: e.target.value})} className="w-full p-3 bg-white/5 rounded-xl text-center text-white font-bold border border-white/10 focus:border-indigo-500 outline-none transition-all" placeholder="الاسم"/>
                    <button onClick={handleSaveManager} className="w-full py-3 bg-indigo-600 rounded-xl font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">حفظ التغييرات</button>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                </div>
            )}
        </div>
    </div>
  );
};

export default SettingsView;

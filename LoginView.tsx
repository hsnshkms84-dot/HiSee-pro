
import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Download, Loader2, ShieldCheck, Zap, UserPlus } from 'lucide-react';
import { authService } from '../services/auth';
import { getPwaPrompt, promptInstall } from '../services/pwa';

interface Props {
  onLogin: (name: string, isDev: boolean) => void;
}

const LoginView: React.FC<Props> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showDevAccess, setShowDevAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // PWA & Invite State
  const [canInstall, setCanInstall] = useState(false);
  const [inviteId, setInviteId] = useState<string | null>(null);

  useEffect(() => {
    // Check global prompt immediately
    const checkPrompt = () => {
        const prompt = getPwaPrompt();
        setCanInstall(!!prompt);
    };
    checkPrompt();
    const timer = setInterval(checkPrompt, 1000);

    // ROBUST LINK PARSING
    const checkInvite = () => {
        let u = null;

        // 1. Try URLSearchParams (Standard Query)
        const params = new URLSearchParams(window.location.search);
        if (params.get('u')) u = params.get('u');

        // 2. Try Hash Fragment (Hash Router)
        const hash = window.location.hash;
        if (!u && hash) {
            const cleanHash = hash.substring(1); 
            const match = cleanHash.match(/u=([^&]*)/);
            if (match && match[1]) {
                u = match[1];
            }
        }

        if (u) {
            console.log("🔗 Invite detected:", u);
            setInviteId(u);
        }
    }
    
    checkInvite();

    return () => clearInterval(timer);
  }, []);

  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', devKey: '' });
  const ACCESS_KEY = "HISEE_VIP"; 

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccessMsg('');
  };

  const handleInstallClick = async () => {
      // Direct Native Install
      const installed = await promptInstall();
      if (installed) {
          setCanInstall(false);
      }
  };

  const handleAuth = async () => {
    setError(''); setIsLoading(true);
    if (!formData.email.includes('@')) { setError('البريد الإلكتروني غير صالح'); setIsLoading(false); return; }
    if (formData.password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); setIsLoading(false); return; }
    
    try {
        if (mode === 'signup') {
            await authService.signupEmail(formData.email, formData.password, formData.name);
            setMode('login'); setSuccessMsg('تم إنشاء الحساب! سجل دخولك.');
        } else {
            await authService.loginEmail(formData.email, formData.password);
            localStorage.setItem('hisee_user_name', formData.name || 'User');
            onLogin(formData.name || 'User', false);
        }
    } catch (err: any) { setError('حدث خطأ، حاول مرة أخرى'); } 
    finally { setIsLoading(false); }
  };

  const handleDevLogin = () => {
    if (formData.devKey === ACCESS_KEY) {
        localStorage.setItem('hisee_user_name', 'HiSee VIP');
        onLogin('HiSee VIP', true);
    } else setError('المفتاح الخاص غير صحيح');
  };

  // --- RENDER INVITE MODE ---
  if (inviteId) {
      return (
        <div className="fixed inset-0 z-[999] bg-[#0a0c10] flex flex-col items-center justify-center p-6 font-light overflow-hidden" dir="rtl">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
            <div className="absolute top-0 inset-x-0 h-2/3 bg-gradient-to-b from-emerald-900/40 via-emerald-900/10 to-transparent pointer-events-none"></div>

            <div className="relative z-10 w-full max-w-sm text-center">
                
                {/* Inviter Avatar with Glow */}
                <div className="relative w-32 h-32 mx-auto mb-8 animate-in zoom-in duration-700">
                    <div className="absolute inset-0 bg-emerald-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                    <div className="w-full h-full rounded-full p-1 bg-gradient-to-tr from-emerald-500 to-teal-400 relative">
                        <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${inviteId}`} 
                            className="w-full h-full object-cover rounded-full bg-[#0a0c10]" 
                            alt="Inviter" 
                        />
                    </div>
                    <div className="absolute -bottom-2 right-0 bg-white text-black p-2 rounded-full shadow-lg border-4 border-[#0a0c10]">
                        <UserPlus size={18} />
                    </div>
                </div>

                <h2 className="text-3xl font-black text-white italic mb-3 tracking-tighter drop-shadow-lg">دعوة حصرية</h2>
                <p className="text-slate-300 text-sm mb-10 leading-relaxed font-medium bg-black/30 backdrop-blur-md p-4 rounded-2xl border border-white/5">
                    صديقك بانتظارك على <span className="text-emerald-400 font-bold">HiSee Pro</span>.<br/>
                    انضم الآن لتكتشف عالماً جديداً من التواصل.
                </p>

                {canInstall && (
                    <button 
                        onClick={handleInstallClick}
                        className="w-full py-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl animate-pulse flex items-center justify-center gap-3 mb-4 hover:scale-[1.02] transition-transform"
                    >
                        <Download size={20} /> تثبيت التطبيق وتواصل
                    </button>
                )}

                <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-6 shadow-2xl">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">الدخول المباشر</h3>
                    
                    <div className="space-y-3">
                        <input type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={e => handleChange('email', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none dir-ltr focus:border-emerald-500/50 transition-colors placeholder:text-slate-600" />
                        <div className="relative"><input type={showPassword ? "text" : "password"} placeholder="كلمة المرور" value={formData.password} onChange={e => handleChange('password', e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500/50 transition-colors placeholder:text-slate-600" /><button onClick={() => setShowPassword(!showPassword)} className="absolute left-4 top-3.5 text-slate-500 hover:text-white transition-colors">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
                    </div>

                    {error && <div className="mt-4 text-xs text-rose-400 font-bold text-center bg-rose-500/10 py-2 rounded-xl border border-rose-500/20">{error}</div>}

                    <button onClick={handleAuth} disabled={isLoading} className="w-full mt-6 py-4 bg-white text-black rounded-2xl font-black shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center gap-2">
                        {isLoading ? <Loader2 className="animate-spin" /> : 'قبول الدعوة والدخول'}
                    </button>
                    
                    <button onClick={() => setInviteId(null)} className="mt-4 text-[10px] text-slate-500 font-bold hover:text-white underline">
                        تجاهل والذهاب للرئيسية
                    </button>
                </div>
            </div>
        </div>
      );
  }

  // --- NORMAL LOGIN RENDER ---
  return (
    <div className="fixed inset-0 z-[999] bg-[#0a0c10] flex flex-col items-center justify-center p-6 font-light" dir="rtl">
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-emerald-900/20 to-transparent pointer-events-none"></div>
        
        {/* Automatic Install FAB - Shows ONLY if native prompt is ready */}
        {canInstall && (
            <button 
                onClick={handleInstallClick}
                className="absolute top-6 left-6 z-[1000] bg-white text-black px-4 py-2 rounded-full font-bold text-xs shadow-xl animate-bounce flex items-center gap-2"
            >
                <Download size={14} /> تثبيت التطبيق
            </button>
        )}

        <div className="relative z-10 w-full max-w-sm">
            {/* ORIGINAL 3D LOGO RESTORED */}
            <div className="mb-12 text-center">
                <div className="hs-logo-3d text-7xl mb-4 mx-auto w-fit cursor-pointer hover:scale-110 transition-transform">
                    <span className="hs-monogram-bar left"></span>
                    <span className="hs-monogram-bar right"></span>
                    <span className="hs-monogram-s">S</span>
                </div>
                <h1 className="text-3xl font-black text-white italic tracking-tighter mt-4">HiSee <span className="text-emerald-500">Pro</span></h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] mt-1">الجيل القادم من التواصل</p>
            </div>

            {!showDevAccess ? (
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-6 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-500">
                    <div className="flex bg-black/20 p-1 rounded-2xl mb-6">
                        <button onClick={() => setMode('login')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === 'login' ? 'bg-white text-black' : 'text-slate-400'}`}>تسجيل دخول</button>
                        <button onClick={() => setMode('signup')} className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === 'signup' ? 'bg-white text-black' : 'text-slate-400'}`}>حساب جديد</button>
                    </div>

                    <div className="space-y-3">
                        {mode === 'signup' && <input type="text" placeholder="الاسم الكامل" value={formData.name} onChange={e => handleChange('name', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500/50 transition-colors" />}
                        <input type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={e => handleChange('email', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none dir-ltr focus:border-emerald-500/50 transition-colors" />
                        <div className="relative"><input type={showPassword ? "text" : "password"} placeholder="كلمة المرور" value={formData.password} onChange={e => handleChange('password', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500/50 transition-colors" /><button onClick={() => setShowPassword(!showPassword)} className="absolute left-4 top-3.5 text-slate-500 hover:text-white transition-colors">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
                    </div>

                    {error && <div className="mt-4 text-xs text-rose-400 font-bold text-center bg-rose-500/10 py-2 rounded-xl border border-rose-500/20">{error}</div>}
                    {successMsg && <div className="mt-4 text-xs text-emerald-400 font-bold text-center bg-emerald-500/10 py-2 rounded-xl border border-emerald-500/20">{successMsg}</div>}

                    <button onClick={handleAuth} disabled={isLoading} className="w-full mt-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-black shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center gap-2">
                        {isLoading ? <Loader2 className="animate-spin" /> : (mode === 'login' ? 'دخول' : 'إنشاء حساب')}
                    </button>

                    <button onClick={() => setShowDevAccess(true)} className="w-full mt-4 text-[10px] text-slate-500 font-bold hover:text-white transition-colors">دخول خاص (VIP)</button>
                </div>
            ) : (
                <div className="bg-black/40 border border-amber-500/30 rounded-[2.5rem] p-6 shadow-2xl text-center animate-in zoom-in duration-300">
                    <ShieldCheck size={32} className="text-amber-500 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-white mb-4">مدخل المطورين</h3>
                    <input type="password" placeholder="MEMBER KEY" value={formData.devKey} onChange={e => handleChange('devKey', e.target.value)} className="w-full bg-black/60 border border-amber-500/30 rounded-2xl p-3 text-center text-white text-sm mb-4 tracking-widest outline-none focus:border-amber-500" />
                    <button onClick={handleDevLogin} className="w-full py-3 bg-amber-600 rounded-xl text-white font-bold mb-2 hover:bg-amber-500 transition-colors">دخول</button>
                    <button onClick={() => setShowDevAccess(false)} className="text-xs text-slate-400 hover:text-white">إلغاء</button>
                </div>
            )}
        </div>
    </div>
  );
};

export default LoginView;

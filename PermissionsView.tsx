
import React, { useState } from 'react';
import { Camera, Mic, MapPin, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

interface Props {
  onGranted: () => void;
}

const PermissionsView: React.FC<Props> = ({ onGranted }) => {
  const [step, setStep] = useState(0); // 0: Intro, 1: Requesting, 2: Success
  const [status, setStatus] = useState({ camera: false, mic: false, location: false });

  const requestPermissions = async () => {
    setStep(1);
    try {
      // 1. Camera & Mic
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStatus(prev => ({ ...prev, camera: true, mic: true }));
      
      // Stop stream immediately just to test permissions
      stream.getTracks().forEach(track => track.stop());

      // 2. Location (Optional but requested)
      if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
              () => setStatus(prev => ({ ...prev, location: true })),
              () => console.warn("Location denied"), // Optional
              { timeout: 5000 }
          );
      }

      setTimeout(() => {
          setStep(2);
          // Save state to local storage so we don't ask again
          localStorage.setItem('hisee_permissions_granted', 'true');
          setTimeout(onGranted, 1500); // Auto proceed after success animation
      }, 1000);

    } catch (error) {
      console.error("Permissions denied", error);
      alert("يجب السماح بالوصول للكاميرا والميكروفون لاستخدام التطبيق.");
      setStep(0);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] bg-[#0a0c10] flex flex-col items-center justify-center p-6 text-white font-light text-center" dir="rtl">
        {/* Background Ambient */}
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-emerald-900/20 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10 max-w-sm w-full">
            <div className="mb-8 flex justify-center">
                <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-emerald-500/20 animate-in zoom-in duration-500">
                    {step === 2 ? <CheckCircle2 size={48} className="text-white animate-bounce" /> : <ShieldCheck size={48} className="text-white" />}
                </div>
            </div>

            <h2 className="text-2xl font-black mb-4 animate-in slide-in-from-bottom-2 delay-100">
                {step === 2 ? "تم الإعداد بنجاح!" : "إعداد حسابك"}
            </h2>
            
            <p className="text-slate-400 text-sm mb-10 leading-relaxed animate-in slide-in-from-bottom-2 delay-200">
                {step === 2 
                    ? "أهلاً بك في عالم HiSee. جاري نقلك للرئيسية..." 
                    : "لتقديم أفضل تجربة تواصل، يحتاج تطبيق HiSee للوصول إلى الكاميرا والميكروفون."}
            </p>

            <div className="space-y-4 mb-10 animate-in slide-in-from-bottom-2 delay-300">
                <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500 ${status.camera ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-white/5 border-white/5'}`}>
                    <div className={`p-2 rounded-full ${status.camera ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400'}`}>
                        <Camera size={20} />
                    </div>
                    <div className="text-right flex-1">
                        <h3 className="font-bold text-sm">الكاميرا</h3>
                        <p className="text-[10px] text-slate-500">لالتقاط الصور والبث المباشر</p>
                    </div>
                    {status.camera && <CheckCircle2 size={18} className="text-emerald-500" />}
                </div>

                <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500 ${status.mic ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-white/5 border-white/5'}`}>
                    <div className={`p-2 rounded-full ${status.mic ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400'}`}>
                        <Mic size={20} />
                    </div>
                    <div className="text-right flex-1">
                        <h3 className="font-bold text-sm">الميكروفون</h3>
                        <p className="text-[10px] text-slate-500">للرسائل الصوتية والمكالمات</p>
                    </div>
                    {status.mic && <CheckCircle2 size={18} className="text-emerald-500" />}
                </div>
            </div>

            {step !== 2 && (
                <button 
                    onClick={requestPermissions}
                    className="w-full py-4 bg-white text-black rounded-2xl font-black text-sm uppercase tracking-wide shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 animate-in fade-in delay-500"
                >
                    {step === 1 ? "جاري التحقق..." : "سماح ومتابعة"} <ArrowRight size={18} className="rotate-180" />
                </button>
            )}
        </div>
    </div>
  );
};

export default PermissionsView;


import React, { useState } from 'react';
import { X, Save, User, Rss, MapPin, Hash, ArrowRight } from 'lucide-react';
import { translations } from '../translations';
import { Language } from '../types';

interface Props {
  lang: Language;
  currentName: string;
  currentBio: string;
  currentWebsite: string;
  currentLocation: string;
  currentInterests: string;
  onSave: (newName: string, newBio: string, newWebsite: string, newLocation: string, newInterests: string) => void;
  onClose: () => void;
}

const EditProfileModal: React.FC<Props> = ({ lang, currentName, currentBio, currentWebsite, currentLocation, currentInterests, onSave, onClose }) => {
  const t = translations[lang];
  const [name, setName] = useState(currentName);
  const [bio, setBio] = useState(currentBio);
  const [website, setWebsite] = useState(currentWebsite);
  const [location, setLocation] = useState(currentLocation);
  const [interests, setInterests] = useState(currentInterests);

  const handleSave = () => {
    onSave(name, bio, website, location, interests);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
      <div className="glass p-8 rounded-[3rem] w-full max-w-md border border-white/10 shadow-2xl flex flex-col gap-6 max-h-[90vh] overflow-y-auto no-scrollbar">
        
        <div className="flex items-center gap-4 mb-2">
          <button 
            onClick={onClose} 
            className="p-2.5 bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
            aria-label={t.onBack}
          >
            <ArrowRight size={24} aria-hidden="true" />
          </button>
          <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter flex-1">
            {t.editAccount}
          </h2>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="username-input" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mr-2">{t.username}</label>
            <input
              id="username-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white outline-none focus:border-emerald-500/50 shadow-inner"
              placeholder={t.username}
            />
          </div>

          <div className="space-y-3">
            <label htmlFor="bio-input" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mr-2">{t.userBio}</label>
            <textarea
              id="bio-input"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-xs font-medium h-32 resize-none placeholder:text-slate-700 outline-none focus:border-emerald-500/50 shadow-inner leading-relaxed"
              placeholder={t.userBio}
            />
          </div>

          <div className="space-y-3">
            <label htmlFor="website-input" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mr-2">{t.userWebsite}</label>
            <input
              id="website-input"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white outline-none focus:border-emerald-500/50 shadow-inner"
              placeholder="https://yourwebsite.com"
            />
          </div>

          <div className="space-y-3">
            <label htmlFor="location-input" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mr-2">{t.userLocation}</label>
            <input
              id="location-input"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white outline-none focus:border-emerald-500/50 shadow-inner"
              placeholder="مدينتك، دولتك"
            />
          </div>

          <div className="space-y-3">
            <label htmlFor="interests-input" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mr-2">{t.userInterests}</label>
            <textarea
              id="interests-input"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-xs font-medium h-24 resize-none placeholder:text-slate-700 outline-none focus:border-emerald-500/50 shadow-inner leading-relaxed"
              placeholder="مثل: #تصوير، #ألعاب، #فلوق، #سفر"
            />
          </div>
        </div>

        <div className="flex gap-4 mt-8 sticky bottom-0 pt-4 bg-slate-950/20 backdrop-blur-md">
          <button 
            onClick={onClose} 
            className="flex-1 py-5 bg-slate-900 text-slate-500 font-black text-xs uppercase tracking-widest rounded-2xl border border-white/5 hover:bg-slate-800 transition-all"
          >
            {t.cancel}
          </button>
          <button 
            onClick={handleSave} 
            className="flex-[2] py-5 bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-emerald-500"
          >
            <Save size={18} aria-hidden="true" /> {t.saveChanges}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;


import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, Globe, Link2 } from 'lucide-react';
import { getGeminiResponse, ResearchOptions } from '../services/geminiService';
import { ChatMessage, Language } from '../types';
import { translations } from '../translations';

interface Props {
  lang: Language;
}

const AIChat: React.FC<Props> = ({ lang }) => {
  const t = translations[lang as keyof typeof translations] || translations.en;
  const isRtl = t.dir === 'rtl';

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: t.aiAssistantWelcome, timestamp: new Date() } 
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // Fix: Updated type to match the values used ('content', 'social', 'standard')
  const [researchMode, setResearchMode] = useState<'content' | 'social' | 'standard'>('standard');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    const options: ResearchOptions = {
      contentDiscovery: researchMode === 'content',
      socialInsights: researchMode === 'social'
    };

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage, timestamp: new Date() }]);
    
    setIsLoading(true);
    const { text, sources } = await getGeminiResponse(userMessage, options);
    
    let modelText = text;
    if (text === "API_QUOTA_EXCEEDED") {
      modelText = t.apiQuotaExceeded + "\n\n" + t.apiQuotaExceededHelp;
    } else if (text === "AI_BRIDGE_ERROR") {
      modelText = t.aiBridgeError + "\n\n" + t.aiBridgeErrorHelp;
    }

    setMessages(prev => [...prev, { 
      role: 'model', 
      text: modelText, 
      timestamp: new Date(),
      sources: text === "API_QUOTA_EXCEEDED" || text === "AI_BRIDGE_ERROR" ? [] : sources
    }]);
    setIsLoading(false);
  };

  const modules = [
    { id: 'standard', label: 'عام', icon: <Sparkles size={12} aria-hidden="true" /> },
    { id: 'content', label: 'صناعة محتوى', icon: <Bot size={12} aria-hidden="true" /> },
    { id: 'social', label: 'تواصل اجتماعي', icon: <Globe size={12} aria-hidden="true" /> }
  ];

  return (
    <div className="flex flex-col h-[500px] bg-slate-900/40 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-2xl relative">
      <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-500/10 rounded-xl flex items-center justify-center border border-rose-500/20 shadow-sm">
            <Sparkles size={16} className="text-rose-400" aria-hidden="true" />
          </div>
          <div className="text-right">
            <div className="flex items-center select-none font-black tracking-tighter gap-2" dir="ltr">
              {/* NEW HS STACKED 3D LOGO */}
              <div className="hs-logo-3d text-3xl">
                  <span className="hs-monogram-bar left"></span>
                  <span className="hs-monogram-bar right"></span>
                  <span className="hs-monogram-s">S</span>
              </div>
              <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black bg-white/5 px-1.5 py-0.5 rounded-md" style={{ fontFamily: 'Plus Jakarta Sans' }}>AI</span>
            </div>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center border ${msg.role === 'user' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-white/5 text-indigo-400'}`}>
              {msg.role === 'user' ? <User size={14} aria-hidden="true" /> : <Bot size={14} aria-hidden="true" />}
            </div>
            <div className={`max-w-[85%] space-y-3 ${msg.role === 'user' ? 'text-end' : 'text-start'}`}>
              <div className={`inline-block p-4 rounded-2xl text-[11px] font-black leading-relaxed ${
                msg.role === 'user' ? 'bg-rose-600 text-white rounded-tr-none' : 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-white/10'
              }`}>
                {msg.text}
              </div>
              
              {msg.sources && msg.sources.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {msg.sources.map((source, sIdx) => (
                    <a key={sIdx} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 pl-1 pr-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[9px] text-emerald-300">
                      <Link2 size={10} className="shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-[120px] font-black uppercase tracking-tight">{source.title}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start items-center gap-3 animate-pulse">
             <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center border border-white/5">
               <Loader2 size={14} className="animate-spin text-rose-400" aria-hidden="true" />
             </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-4 bg-slate-950/80 border-t border-white/10">
        <div className="relative">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} className="w-full bg-slate-900 border border-white/10 rounded-xl py-3.5 px-6 text-[11px] font-black text-white outline-none focus:border-rose-500" />
          <button type="submit" disabled={!input.trim() || isLoading} className={`absolute top-1.5 p-2.5 bg-rose-600 text-white rounded-lg transition-all ${isRtl ? 'left-1.5' : 'right-1.5'}`} aria-label={t.send}>
            <Send size={16} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default AIChat;

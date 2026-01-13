
import React, { useState } from 'react';
import { Chat } from '../types';
import { db } from '../services/db';
import { Search, UserPlus, MessageCircle, MoreVertical, ArrowRight, X, Users, QrCode } from 'lucide-react';
import { translations } from '../translations';
import { peerService } from '../services/peerService';

interface Props {
  onSelectChat: (chat: Chat) => void;
  onViewUserProfile: (userId: string) => void;
  onBack: () => void;
}

const ContactsView: React.FC<Props> = ({ onSelectChat, onViewUserProfile, onBack }) => {
  const t = translations.ar;
  const [search, setSearch] = useState('');
  const [contacts, setContacts] = useState<Chat[]>(db.getChats());

  const [showAddModal, setShowAddModal] = useState(false);
  const [targetId, setTargetId] = useState('');
  const [requestStatus, setRequestStatus] = useState<'idle'|'sending'|'sent'>('idle');

  const handleSendRequest = () => {
      if (!targetId.trim()) return;
      setRequestStatus('sending');
      
      // Simulate network delay slightly for UX
      setTimeout(() => {
          peerService.sendFriendRequest(
              targetId.trim(),
              'مستخدم HiSee', // Default name sent in request
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${peerService.getMyId()}`
          );
          setRequestStatus('sent');
      }, 800);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0a0c10] p-6 md:p-10 overflow-hidden">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2.5 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all"><ArrowRight size={24} /></button>
                <div>
                    <h1 className="text-3xl font-bold mb-1">{t.friends}</h1>
                    <p className="text-slate-500 text-sm">{t.youHave} {contacts.length - 1} {t.friendsAdded}</p>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="relative flex-1 md:w-80">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                        type="text" 
                        placeholder={t.searchFriend}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-3 pr-12 pl-4 text-sm focus:border-emerald-500/50 outline-none transition-all"
                    />
                </div>
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  <UserPlus size={22} />
                </button>
            </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto no-scrollbar pb-24">
            {contacts.filter(c => c.id !== 'hisee-ai-bot' && c.user.name.toLowerCase().includes(search.toLowerCase())).map(contact => (
                <div key={contact.id} className="glass p-6 rounded-[2.5rem] flex flex-col items-center text-center group hover:border-emerald-500/30 transition-all">
                    <div className="relative mb-4">
                        <img src={contact.user.avatar} className="w-20 h-20 rounded-[1.5rem] bg-slate-800 object-cover" alt={contact.user.name} />
                        <div className={`absolute -bottom-1 -left-1 w-5 h-5 rounded-full border-4 border-[#0a0c10] ${contact.isOnline ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                    </div>
                    <h3 className="font-bold mb-1">{contact.user.name}</h3>
                    <p className="text-xs text-slate-500 mb-6 font-mono">@{contact.id.slice(0,8)}..</p>
                    <div className="flex items-center gap-3 w-full">
                        <button onClick={() => onSelectChat(contact)} className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-3 text-xs font-bold hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2">
                            <MessageCircle size={14} /> {t.chat}
                        </button>
                        <button className="w-12 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white"><MoreVertical size={16} /></button>
                    </div>
                </div>
            ))}
            {contacts.length <= 1 && (
                <div className="col-span-full flex flex-col items-center justify-center py-20 opacity-30">
                    <Users size={64} className="mb-4" />
                    <p className="text-sm font-bold">قائمتك فارغة. أضف أصدقاء الآن!</p>
                </div>
            )}
        </div>

        {/* Manual ID Add Modal */}
        {showAddModal && (
          <div className="absolute inset-0 z-[100] bg-[#0a0c10] backdrop-blur-xl flex flex-col animate-in fade-in zoom-in-95 duration-200 justify-center items-center p-6" onClick={(e) => e.stopPropagation()}>
             <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[3rem] p-8 shadow-2xl relative">
                 <button onClick={() => setShowAddModal(false)} className="absolute top-6 left-6 p-2 bg-white/5 rounded-full hover:bg-white/10 text-white"><X size={20}/></button>
                 
                 <div className="text-center mt-4 mb-8">
                     <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl mx-auto mb-6 flex items-center justify-center border border-emerald-500/20">
                         <QrCode size={40} className="text-emerald-500" />
                     </div>
                     <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">إضافة صديق</h3>
                     <p className="text-xs text-slate-400 leading-relaxed font-medium">
                         أدخل رقم المعرف (ID) الخاص بصديقك لإرسال طلب صداقة مباشر.
                     </p>
                 </div>

                 <div className="space-y-4">
                     <input 
                        type="text" 
                        placeholder="أدخل المعرف هنا (مثال: u-123456)"
                        value={targetId}
                        onChange={(e) => { setTargetId(e.target.value); setRequestStatus('idle'); }}
                        className="w-full bg-black/40 rounded-2xl p-4 border border-white/10 text-center font-mono text-emerald-400 outline-none focus:border-emerald-500"
                     />
                     <button 
                        onClick={handleSendRequest}
                        disabled={!targetId || requestStatus !== 'idle'}
                        className={`w-full py-4 rounded-2xl font-black uppercase tracking-[0.2em] shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 ${
                            requestStatus === 'sent' 
                            ? 'bg-emerald-600 text-white cursor-default'
                            : requestStatus === 'sending'
                                ? 'bg-white/10 text-slate-400 cursor-wait'
                                : 'bg-white text-black hover:bg-slate-200'
                        }`}
                     >
                         {requestStatus === 'sent' ? 'تم الإرسال!' : requestStatus === 'sending' ? 'جاري البحث...' : 'إرسال طلب'}
                     </button>
                 </div>
                 <p className="text-[10px] text-center mt-6 text-slate-500">يجب أن يكون الطرف الآخر متصلاً لقبول الطلب.</p>
             </div>
          </div>
        )}
    </div>
  );
};

export default ContactsView;


import React from 'react';
import { Bell, Heart, UserPlus, Star, Info, ArrowRight, Check, X } from 'lucide-react';
import { translations } from '../translations';
import { NotificationItem, Chat } from '../types';
import { db } from '../services/db';
import { peerService } from '../services/peerService';

interface Props {
  notifications: NotificationItem[];
  onBack: () => void;
  isUiVisible: boolean;
  onToggleUi: () => void;
  myId: string;
}

const NotificationsView: React.FC<Props> = ({ notifications, onBack, isUiVisible, onToggleUi, myId }) => {
  const t = translations.ar;

  const handleAcceptRequest = (noti: NotificationItem) => {
      // 1. Create Chat Entry Locally
      const newChat: Chat = {
          id: noti.fromUserId,
          user: {
              id: noti.fromUserId,
              name: noti.fromUserName,
              avatar: noti.fromUserAvatar,
              status: 'online'
          },
          lastMessage: '👋 مرحباً! تم قبول الصداقة.',
          timestamp: 'الآن',
          unreadCount: 0,
          isOnline: true
      };
      db.saveChat(newChat);

      // 2. Send Accept Signal to Sender
      peerService.acceptFriendRequest(
          noti.fromUserId, 
          'مستخدم HiSee', // Should ideally pull real name from profile state, defaulting for now
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${myId}`
      );

      alert(`أصبحت الآن صديقاً لـ ${noti.fromUserName}`);
  };

  return (
    <div 
        className="flex flex-col h-full w-full bg-[#0a0c10] p-6 md:p-10 overflow-hidden"
        onClick={(e) => {
            if (!(e.target as HTMLElement).closest('button')) {
                onToggleUi();
            }
        }}
    >
        <header className={`mb-10 flex items-center gap-4 transition-all duration-300 ${isUiVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full'}`}>
            <button onClick={onBack} className="p-2.5 bg-transparent rounded-xl text-slate-400 hover:text-white transition-all" aria-label={t.onBack}><ArrowRight size={24} aria-hidden="true" /></button>
            <div>
                <h1 className="text-3xl font-bold mb-1">{t.notifications}</h1>
                <p className="text-slate-500 text-sm">طلبات الصداقة والإشعارات.</p>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-24">
            {notifications.length === 0 && (
                <div className="text-center text-slate-500 mt-20 opacity-50">
                    <Bell size={48} className="mx-auto mb-4" />
                    <p>لا توجد إشعارات جديدة</p>
                </div>
            )}

            {notifications.map(noti => (
                <div key={noti.id} className={`glass p-5 rounded-3xl flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer group ${!noti.isRead ? 'border-l-4 border-l-emerald-500' : ''}`}>
                    <div className="flex items-center gap-5">
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center relative shrink-0">
                            {noti.type === 'friend_request' && <UserPlus className="text-emerald-500" size={20} />}
                            {noti.type === 'request_accepted' && <Check className="text-blue-500" size={20} />}
                            {noti.type === 'like' && <Heart className="text-rose-500" size={20} />}
                            <img src={noti.fromUserAvatar} className="absolute inset-0 w-full h-full object-cover rounded-2xl opacity-50" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-200">
                                <span className="text-emerald-500">{noti.fromUserName}</span> {
                                    noti.type === 'friend_request' ? 'أرسل لك طلب صداقة' :
                                    noti.type === 'request_accepted' ? 'قبل طلب صداقتك' :
                                    noti.type === 'like' ? 'أعجب بمنشورك' : 'إشعار جديد'
                                }
                            </p>
                            <p className="text-[10px] text-slate-500 mt-1">{noti.timestamp}</p>
                        </div>
                    </div>
                    
                    {noti.type === 'friend_request' && (
                        <div className="flex gap-2">
                            <button onClick={() => handleAcceptRequest(noti)} className="p-2 bg-emerald-600 rounded-xl text-white hover:bg-emerald-500"><Check size={16} /></button>
                            <button className="p-2 bg-white/10 rounded-xl text-slate-400 hover:text-white"><X size={16} /></button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    </div>
  );
};

export default NotificationsView;

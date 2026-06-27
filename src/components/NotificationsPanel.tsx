import React from 'react';
import { motion } from 'motion/react';
import { Bell, Heart, MessageCircle, UserPlus, Check, X, ArrowLeft, Sparkles, CheckCheck } from 'lucide-react';
import { AppNotification, User } from '../types';
import { rushService } from '../firebase';

interface NotificationsPanelProps {
  currentUser: User;
  onClose: () => void;
  onNotificationsUpdated: () => void;
  onOpenPost: (postId: string) => void;
}

export default function NotificationsPanel({
  currentUser,
  onClose,
  onNotificationsUpdated,
  onOpenPost
}: NotificationsPanelProps) {
  const notifications = rushService.getNotifications(currentUser.uid);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllAsRead = () => {
    rushService.markNotificationsAsRead(currentUser.uid);
    onNotificationsUpdated();
  };

  const handleAcceptFriend = (id: string, senderId: string) => {
    rushService.acceptFriendRequest(currentUser.uid, id, senderId);
    onNotificationsUpdated();
  };

  const handleRejectFriend = (id: string) => {
    rushService.rejectFriendRequest(currentUser.uid, id);
    onNotificationsUpdated();
  };

  const formatDistance = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Agora mesmo';
    if (mins < 60) return `há ${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `há ${hours}h`;
    return `há ${Math.floor(hours / 24)}d`;
  };

  return (
    <div className="absolute inset-0 z-50 bg-white dark:bg-zinc-950 flex flex-col select-none">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full h-full flex flex-col overflow-hidden text-zinc-800 dark:text-zinc-100"
      >
        {/* Header bar */}
        <div className="p-3.5 border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-950/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-905 text-zinc-500 rounded-full cursor-pointer transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <span className="text-[12px] font-black tracking-tight text-zinc-900 dark:text-zinc-50 font-sans uppercase">
                Notificações
              </span>
              <span className="text-[9px] text-zinc-400 font-mono">
                {unreadCount > 0 ? `${unreadCount} novas atividades` : 'Nenhuma novidade'}
              </span>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-[9.5px] font-bold text-pink-500 hover:text-pink-600 flex items-center gap-1 cursor-pointer bg-pink-500/10 px-2.5 py-1 rounded-full transition"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Lidas
            </button>
          )}
        </div>

        {/* Stream lists */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5 custom-scrollbar bg-zinc-50/50 dark:bg-zinc-950/20">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-zinc-400 dark:text-zinc-500 gap-2 my-auto">
              <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-450 border border-zinc-200/40 dark:border-zinc-800">
                <Bell className="w-5 h-5" />
              </div>
              <span className="text-[11.5px] font-bold">Sem atividades disponíveis</span>
              <p className="text-[9.5px] text-zinc-400 max-w-[200px] leading-relaxed">
                Interaja com as bolhas e publique conteúdos no mural para receber curtidas, comentários e interações de amizades!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {notifications.map(notif => {
                const isUnread = !notif.read;
                return (
                  <motion.div
                    key={notif.id}
                    layoutId={`notif-item-${notif.id}`}
                    className={`p-3 rounded-2xl border transition flex items-start gap-2.5 ${
                      isUnread
                        ? 'bg-white dark:bg-zinc-900 border-pink-550/30 shadow-sm shadow-pink-500/5'
                        : 'bg-white/70 dark:bg-zinc-900/60 border-zinc-200/50 dark:border-zinc-850/80'
                    }`}
                  >
                    {/* User profile picture */}
                    <div className="relative shrink-0">
                      <img
                        src={notif.senderAvatar}
                        alt={notif.senderName}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-100 dark:border-zinc-800"
                        referrerPolicy="no-referrer"
                      />
                      {/* Icon overlay depending on notification type */}
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px] border border-white dark:border-zinc-900 shadow-sm">
                        {notif.type === 'like' && (
                          <span className="bg-red-550 w-full h-full rounded-full flex items-center justify-center text-[7px]">❤️</span>
                        )}
                        {notif.type === 'comment' && (
                          <span className="bg-cyan-550 w-full h-full rounded-full flex items-center justify-center text-[7px]">💬</span>
                        )}
                        {notif.type === 'friend_request' && (
                          <span className="bg-pink-550 w-full h-full rounded-full flex items-center justify-center text-[7px]">👥</span>
                        )}
                        {notif.type === 'friend_accept' && (
                          <span className="bg-emerald-550 w-full h-full rounded-full flex items-center justify-center text-[7px]">🤝</span>
                        )}
                        {notif.type === 'system' && (
                          <span className="bg-amber-550 w-full h-full rounded-full flex items-center justify-center text-[7px]">✨</span>
                        )}
                      </span>
                    </div>

                    {/* Text logic */}
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-zinc-900 dark:text-zinc-50 truncate">
                          {notif.senderName}
                        </span>
                        <span className="text-[8px] font-mono text-zinc-400 shrink-0">
                          {formatDistance(notif.createdAt)}
                        </span>
                      </div>

                      <span className="text-[9.5px] leading-relaxed text-zinc-650 dark:text-zinc-350 font-sans">
                        {notif.content}
                      </span>

                      {/* Display Buttons for friend request notifications - Instagram activity design */}
                      {notif.type === 'friend_request' && (
                        <div className="flex items-center gap-2 mt-1.5 pt-1">
                          <button
                            onClick={() => handleAcceptFriend(notif.id, notif.senderId)}
                            className="bg-pink-500 hover:bg-pink-600 text-white font-extrabold text-[9px] uppercase px-3 py-1.5 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
                          >
                            Aceitar Amizade
                          </button>
                          <button
                            onClick={() => handleRejectFriend(notif.id)}
                            className="bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-650 dark:text-zinc-300 font-extrabold text-[9px] uppercase px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                          >
                            Recusar
                          </button>
                        </div>
                      )}

                      {/* Option to open the post related to like or comment */}
                      {notif.postId && (
                        <button
                          onClick={() => onOpenPost(notif.postId!)}
                          className="text-[9px] text-pink-550 dark:text-pink-400 font-bold hover:underline self-start mt-1 flex items-center gap-1"
                        >
                          Ver Postagem ➜
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

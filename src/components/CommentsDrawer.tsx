import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, User, ChevronRight } from 'lucide-react';
import { Post, Comment, User as UserType } from '../types';
import { rushService } from '../firebase';

interface CommentsDrawerProps {
  post: Post;
  currentUser: UserType;
  onClose: () => void;
  onCommentAdded: () => void;
}

export default function CommentsDrawer({ post, currentUser, onClose, onCommentAdded }: CommentsDrawerProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');

  const loadComments = () => {
    const list = rushService.getComments(post.id);
    setComments(list);
  };

  useEffect(() => {
    loadComments();
  }, [post.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    rushService.addComment(post.id, currentUser, newCommentText);
    setNewCommentText('');
    loadComments();
    onCommentAdded();
  };

  return (
    <div id={`comments-drawer-${post.id}`} className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end">
      
      {/* Sliding Dialog panel */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 24, stiffness: 220 }}
        className="w-full bg-white dark:bg-zinc-950 rounded-t-[38px] p-5 flex flex-col max-h-[75%] overflow-hidden border-t border-zinc-200 dark:border-zinc-900"
      >
        
        {/* Notch Header */}
        <div className="w-12 h-1 bg-zinc-350 dark:bg-zinc-850 rounded-full mx-auto mb-3 pointer-events-none"></div>

        {/* Modal Title */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 mb-3">
          <div className="flex flex-col">
            <span className="text-xs font-black dark:text-zinc-550 font-mono uppercase text-pink-500">Respostas no Mural</span>
            <span className="text-[10px] text-zinc-500">Post de {post.authorName}</span>
          </div>
          <button 
            id="close-comments-btn"
            onClick={onClose}
            className="p-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900/80 dark:hover:bg-zinc-800 rounded-full cursor-pointer transition text-zinc-600 dark:text-zinc-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comments scrolling list section */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-3.5 pr-1 custom-scrollbar my-1">
          {comments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
              <span className="text-3xl text-zinc-300">💬</span>
              <p className="text-[11px] text-zinc-500 max-w-[180px]">Nenhuma resposta ainda. Seja o primeiro a interagir!</p>
            </div>
          ) : (
            comments.map(c => (
              <div key={c.id} className="flex gap-2.5 items-start text-xs text-slate-800 dark:text-zinc-200 animate-fade-in">
                <img 
                  src={c.authorAvatar} 
                  alt={c.authorName} 
                  className="w-7.5 h-7.5 rounded-full object-cover border border-zinc-100 dark:border-zinc-900 mt-0.5"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 bg-zinc-50 dark:bg-zinc-900/50 p-2.5 rounded-2xl border border-zinc-100 dark:border-zinc-900">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100">{c.authorName}</span>
                    <span className="text-[9px] text-zinc-450 dark:text-zinc-500 font-mono font-bold">
                      {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300 font-sans">
                    {c.content}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Write Comment Form box */}
        <form onSubmit={handleSubmit} className="border-t border-zinc-100 dark:border-zinc-900/80 pt-3 mt-2 flex items-center gap-2">
          <input 
            id="comment-input-field"
            type="text"
            placeholder="Comente neste post..."
            aria-label="Write a comment"
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            maxLength={1000}
            className="flex-1 h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-850 dark:text-zinc-150 rounded-2xl focus:outline-none focus:border-pink-500"
            required
          />
          <button 
            id="btn-comment-submit"
            type="submit"
            className="w-10 h-10 bg-pink-500 hover:bg-pink-600 disabled:bg-zinc-800 disabled:text-zinc-650 rounded-full flex items-center justify-center text-white cursor-pointer transition active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>

      </motion.div>
    </div>
  );
}

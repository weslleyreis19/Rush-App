import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Sparkles, 
  ArrowRight,
  Send,
  MoreHorizontal,
  Bookmark
} from 'lucide-react';
import { Post, User, Comment } from '../types';
import { rushService } from '../firebase';

interface PostCardProps {
  key?: string;
  post: Post;
  currentUser: User;
  onPostUpdated: () => void;
  onOpenComments: (post: Post) => void;
}

export default function PostCard({ post, currentUser, onPostUpdated, onOpenComments }: PostCardProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editImageUrl, setEditImageUrl] = useState(post.imageUrl || '');
  const [isFollowing, setIsFollowing] = useState(rushService.isFollowing(currentUser.uid, post.authorId));
  
  const isLiked = post.likedBy.includes(currentUser.uid);
  const isSaved = rushService.isPostSaved(post.id, currentUser.uid);

  const handleFollowToggle = () => {
    const nextStatus = rushService.toggleFollow(currentUser.uid, post.authorId);
    setIsFollowing(nextStatus);
    onPostUpdated();
  };

  const handleLike = () => {
    rushService.likePost(post.id, currentUser.uid);
    onPostUpdated();
  };

  const handleSave = () => {
    rushService.toggleSavePost(post.id, currentUser.uid);
    onPostUpdated();
  };

  const handleShare = () => {
    // Copy a simulated clipboard link
    setCopied(true);
    navigator.clipboard?.writeText(`https://rushclap.app/mural/post/${post.id}`).catch(() => {});
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (!editContent.trim()) return;
    rushService.editPost(post.id, editContent.trim(), editImageUrl.trim() || undefined);
    setIsEditing(false);
    onPostUpdated();
  };

  return (
    <motion.div 
      id={`post-card-${post.id}`}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800/80 rounded-3xl p-4 flex flex-col gap-3 relative transition hover:shadow-md shadow-zinc-100 dark:shadow-none"
    >
      
      {/* Top Author Metadata and Bubble label */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img 
            src={post.authorAvatar} 
            alt={post.authorName} 
            className="w-10 h-10 rounded-full object-cover border border-zinc-100 dark:border-zinc-800"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 truncate">{post.authorName}</span>
              {post.authorId !== currentUser.uid && (
                <button
                  onClick={handleFollowToggle}
                  className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase transition scale-90 ${
                    isFollowing
                      ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700'
                      : 'bg-pink-500 text-white hover:bg-pink-600'
                  }`}
                  title={isFollowing ? "Remover Amizade" : "Adicionar Amigo"}
                >
                  {isFollowing ? 'Amigo ✓' : 'Seguir +'}
                </button>
              )}
            </div>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono tracking-tight truncate">{post.authorUsername}</span>
          </div>
        </div>

        {/* Bubble tag identifier and edit action */}
        <div className="flex items-center gap-1.5">
          {post.authorId === currentUser.uid && !isEditing && (
            <button
              onClick={() => {
                setIsEditing(true);
                setEditContent(post.content);
                setEditImageUrl(post.imageUrl || '');
              }}
              className="text-[10px] bg-pink-500/10 hover:bg-pink-500/20 text-pink-500 font-mono font-bold px-2.5 py-1 rounded-full transition cursor-pointer"
            >
              Editar
            </button>
          )}
          <span className="text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 px-3 py-1.5 rounded-full border border-zinc-150 dark:border-zinc-800/40">
            {post.bubbleName}
          </span>
        </div>
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-2 mt-1">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full min-h-[80px] p-2.5 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl focus:outline-none focus:border-pink-500 text-zinc-800 dark:text-zinc-100"
            placeholder="No que você está pensando?"
          />
          <div className="flex flex-col gap-1">
            <label className="text-[8px] uppercase tracking-wider font-mono text-zinc-500">URL da Imagem de Fundo (opcional)</label>
            <input
              type="text"
              value={editImageUrl}
              onChange={(e) => setEditImageUrl(e.target.value)}
              className="w-full p-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-pink-500 text-zinc-800 dark:text-zinc-100"
              placeholder="https://images.unsplash.com/..."
            />
          </div>
          <div className="flex items-center justify-end gap-2 mt-1">
            <button
              onClick={() => setIsEditing(false)}
              className="text-[10px] px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:hover:bg-zinc-800 font-semibold rounded-lg text-zinc-650 dark:text-zinc-300 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveEdit}
              className="text-[10px] px-3 py-1.5 bg-pink-500 hover:bg-pink-600 font-bold rounded-lg text-white transition cursor-pointer shadow-sm shadow-pink-500/15"
            >
              Salvar Post
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Main Post Body Caption */}
          <p className="text-[12.5px] leading-relaxed text-zinc-800 dark:text-zinc-200 mt-1">
            {post.content}
          </p>

          {/* Image Attachment (if loaded) */}
          {post.imageUrl && (
            <div className="w-full h-44 rounded-2xl overflow-hidden relative border border-zinc-150 dark:border-zinc-800/65 mt-1 bg-zinc-50 dark:bg-zinc-950">
              <img 
                src={post.imageUrl} 
                alt="Mural media" 
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </>
      )}

      {/* Bottom Interface Interactions Buttons Panel */}
      <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/60 pt-2.5 mt-1">
        <div className="flex items-center gap-4">
          
          {/* LIKES TRIGGER BUTTON */}
          <button 
            id={`btn-like-${post.id}`}
            onClick={handleLike}
            className={`flex items-center gap-1 text-[11px] font-semibold tracking-tight transition cursor-pointer p-1 rounded-lg ${
              isLiked 
                ? 'text-pink-500 bg-pink-50 dark:bg-pink-950/20' 
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
          >
            <Heart className={`w-4 h-4 transition-transform ${isLiked ? 'fill-current scale-110' : ''}`} />
            <span>{post.likesCount} claps</span>
          </button>

          {/* COMMENTS PANEL EXTENDER */}
          <button 
            id={`btn-comment-${post.id}`}
            onClick={() => onOpenComments(post)}
            className="flex items-center gap-1.5 text-[11px] font-semibold tracking-tight text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition p-1 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.commentsCount} comentários</span>
          </button>

        </div>

        <div className="flex items-center gap-1">
          {/* BOOKMARK TRIGGER ACTION */}
          <button 
            id={`btn-save-${post.id}`}
            onClick={handleSave}
            className={`p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition cursor-pointer flex items-center justify-center ${
              isSaved 
                ? 'text-pink-500' 
                : 'text-zinc-500 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
            title={isSaved ? "Desmarcar post" : "Salvar post"}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* SHARE TRIGGER ACTION */}
          <button 
            id={`btn-share-${post.id}`}
            onClick={handleShare}
            className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 dark:hover:text-zinc-200 rounded-full transition cursor-pointer flex items-center justify-center relative"
            title="Compartilhar"
          >
            {copied ? (
              <span className="absolute right-7 bg-zinc-950 text-white border border-zinc-800 text-[9px] px-2 py-0.5 rounded-full font-mono whitespace-nowrap">
                Copiado!
              </span>
            ) : null}
            <Share2 className="w-4 h-4" />
          </button>
        </div>

      </div>

    </motion.div>
  );
}

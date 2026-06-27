import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Camera, 
  Globe, 
  Users, 
  Settings, 
  Plus, 
  Image as ImageIcon, 
  Sparkles, 
  X, 
  Check, 
  Info,
  Compass,
  Lock,
  UserCheck,
  Send,
  MessageSquare
} from 'lucide-react';
import { Bubble, Post, User, LiveMessage } from '../types';
import { rushService } from '../firebase';
import PostCard from './PostCard';
import PullToRefresh from './PullToRefresh';

interface CommunityViewProps {
  bubble: Bubble;
  currentUser: User;
  posts: Post[];
  onClose: () => void;
  onPostAdded: () => void;
  onBubbleUpdated: () => void;
  onJoinLeave: () => void;
  onOpenComments: (post: Post) => void;
  onRefresh?: () => Promise<void> | void;
}

export default function CommunityView({ 
  bubble, 
  currentUser, 
  posts, 
  onClose, 
  onPostAdded, 
  onBubbleUpdated,
  onJoinLeave,
  onOpenComments,
  onRefresh
}: CommunityViewProps) {
  
  // State variables
  const [subTab, setSubTab] = useState<'discussion' | 'live-chat' | 'about'>('discussion');
  const [isEditing, setIsEditing] = useState(false);
  const [showPostingArea, setShowPostingArea] = useState(false);
  
  // Live Chat state
  const [liveMessages, setLiveMessages] = useState<LiveMessage[]>(() => rushService.getLiveMessages(bubble.id));
  const [liveInput, setLiveInput] = useState('');

  const handleSendLiveMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveInput.trim()) return;

    rushService.sendLiveMessage(bubble.id, currentUser, liveInput.trim());
    setLiveInput('');
    setLiveMessages(rushService.getLiveMessages(bubble.id));
  };

  useEffect(() => {
    setLiveMessages(rushService.getLiveMessages(bubble.id));
    setSubTab('discussion');
  }, [bubble.id]);
  
  // New Post inputs
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImageUrl, setNewPostImageUrl] = useState('');
  
  // Edit Community inputs (Facebook-style)
  const [editName, setEditName] = useState(bubble.name);
  const [editDescription, setEditDescription] = useState(bubble.description);
  const [editCoverUrl, setEditCoverUrl] = useState(bubble.coverUrl || '');
  
  // Notification / error feedback
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const isJoined = currentUser.joinedBubbles.includes(bubble.id);

  // Submit new post inside this community
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    rushService.addPost(
      bubble.id, 
      bubble.name, 
      currentUser, 
      newPostContent.trim(), 
      newPostImageUrl.trim() || undefined
    );

    setNewPostContent('');
    setNewPostImageUrl('');
    setShowPostingArea(false);
    onPostAdded();
    
    setFeedbackMsg('Pensamento publicado no mural da comunidade! 🚀');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Submit community changes (Facebook style)
  const handleSaveCommunityDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editDescription.trim()) return;

    rushService.updateBubble(
      bubble.id, 
      editName.trim(), 
      editDescription.trim(), 
      editCoverUrl.trim() || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'
    );

    setIsEditing(false);
    onBubbleUpdated();

    setFeedbackMsg('Comunidade atualizada de forma espetacular! 🌟');
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Helper template covers generator for easy one-click selection
  const templateCovers = [
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80', // Música
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80', // Tech
    'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=80', // Fotografia
    'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80', // Games
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80'  // Moda
  ];

  return (
    <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 h-full relative overflow-hidden">
      
      {/* 1. Header Navigation Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200/60 dark:border-zinc-900 select-none">
        <button 
          onClick={onClose}
          className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-pink-500 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-[10px] font-bold font-mono uppercase tracking-tight">Voltar</span>
        </button>
        
        <span className="text-[11px] font-black font-mono uppercase bg-pink-500/10 text-pink-500 px-2.5 py-0.5 rounded-full">
          Comunidade
        </span>

        {/* Edit settings icon action */}
        <button
          onClick={() => {
            setEditName(bubble.name);
            setEditDescription(bubble.description);
            setEditCoverUrl(bubble.coverUrl || '');
            setIsEditing(!isEditing);
          }}
          className="text-zinc-650 dark:text-zinc-400 hover:text-pink-500 transition hover:scale-105 active:scale-95 cursor-pointer p-1"
          title="Editar Comunidade (Facebook-style)"
        >
          <Settings className="w-4.5 h-4.5" />
        </button>
      </div>

      <PullToRefresh onRefresh={onRefresh || (() => {})} className="flex-1 flex flex-col relative">

      {/* Floating feedback message */}
      <AnimatePresence>
        {feedbackMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 left-4 right-4 z-40 bg-zinc-900 border border-zinc-850 p-2.5 rounded-xl shadow-lg text-[10px] font-sans font-semibold text-white flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-500 animate-pulse shrink-0" />
            <span>{feedbackMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. COVER BANNER (FACEBOOK DESIGN) */}
      <div className="w-full h-36 bg-zinc-200 dark:bg-zinc-900 relative shrink-0">
        <img 
          src={bubble.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'} 
          alt="Capa da Comunidade" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-black/30"></div>
        
        {/* Alterar Capa Facebook camera helper */}
        <button
          onClick={() => {
            setEditName(bubble.name);
            setEditDescription(bubble.description);
            setEditCoverUrl(bubble.coverUrl || '');
            setIsEditing(true);
          }}
          className="absolute bottom-2.5 right-2.5 bg-black/60 hover:bg-black/85 backdrop-blur-xs text-white p-1.5 rounded-lg text-[9px] font-bold flex items-center gap-1 border border-white/10 transition cursor-pointer"
        >
          <Camera className="w-3 h-3" />
          <span>Alterar capa</span>
        </button>

        {/* Joined Status Badge */}
        {isJoined && (
          <div className="absolute top-2.5 left-2.5 bg-pink-500 text-white rounded-full p-1 border border-pink-400 flex items-center gap-1 shadow-sm px-2">
            <UserCheck className="w-3 h-3" />
            <span className="text-[8px] font-bold uppercase tracking-wider font-mono">Membro</span>
          </div>
        )}
      </div>

      {/* 3. COMMUNITY METADATA SHEET (FACEBOOK LAYOUT) */}
      <div className="relative bg-white dark:bg-zinc-950 px-4 pb-3 pt-4 border-b border-zinc-200/60 dark:border-zinc-900 flex flex-col gap-2 shadow-xs shrink-0 select-none">
        {/* Community Name & Actions */}
        <div className="flex flex-col gap-1.5 text-left">
          <div className="flex items-center justify-between gap-2.5">
            <h3 className="text-md font-black text-zinc-900 dark:text-zinc-50 leading-tight">
              {bubble.name}
            </h3>
            
            {/* Join Leave button */}
            <button 
              onClick={onJoinLeave}
              className={`px-3 py-1.5 rounded-full text-[9px] uppercase font-bold tracking-wider transition hover:scale-102 cursor-pointer shrink-0 ${
                isJoined
                  ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                  : 'bg-pink-500 hover:bg-pink-600 text-white shadow-sm shadow-pink-500/15'
              }`}
            >
              {isJoined ? 'Sair do grupo' : 'Participar'}
            </button>
          </div>

          {/* Icon and Category Tag row */}
          <div className="flex items-center gap-2 flex-wrap text-zinc-500 dark:text-zinc-400 font-mono text-[9px]">
            <span className="flex items-center gap-0.5 font-bold uppercase tracking-wider text-pink-500">
              <Compass className="w-3.5 h-3.5" />
              <span>{bubble.category}</span>
            </span>
            <span className="text-zinc-300 dark:text-zinc-800">•</span>
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3" />
              <span>Grupo Público</span>
            </span>
            <span className="text-zinc-300 dark:text-zinc-800">•</span>
            <span className="flex items-center gap-1 font-semibold text-zinc-600 dark:text-zinc-300">
              <Users className="w-3 h-3" />
              <span>{bubble.memberCount} clappers</span>
            </span>
          </div>

          <p className="text-[10.5px] text-zinc-550 dark:text-zinc-400 font-sans leading-relaxed mt-1">
            {bubble.description}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-t border-zinc-100 dark:border-zinc-900/60 mt-2.5 pt-2 gap-4">
          <button
            onClick={() => setSubTab('discussion')}
            className={`text-[10px] font-extrabold uppercase pb-1 cursor-pointer transition ${
              subTab === 'discussion' 
                ? 'text-pink-500 border-b-2 border-pink-500 scale-102' 
                : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Mural
          </button>
          <button
            onClick={() => setSubTab('live-chat')}
            className={`text-[10px] font-extrabold uppercase pb-1 cursor-pointer transition flex items-center gap-1 ${
              subTab === 'live-chat' 
                ? 'text-pink-500 border-b-2 border-pink-500 scale-102' 
                : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            <span>Comunidades ao vivo 💬</span>
          </button>
          <button
            onClick={() => setSubTab('about')}
            className={`text-[10px] font-extrabold uppercase pb-1 cursor-pointer transition ${
              subTab === 'about' 
                ? 'text-pink-500 border-b-2 border-pink-500 scale-102' 
                : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Sobre
          </button>
        </div>
      </div>

      {/* 4. FACEBOOK GROUP OPTIONS EDITING OR FEED OR INFORMATION */}
      <div className="flex-1 p-4 flex flex-col gap-4">
        
        {/* EDIT COMMUNITY MODAL INLINE (FACEBOOK STYLE EDIT) */}
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl flex flex-col gap-3 overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                <span className="text-[10.5px] font-black uppercase text-pink-500 flex items-center gap-1 select-none">
                  <Settings className="w-3.5 h-3.5" /> Editar Perfil do Grupo (Facebook)
                </span>
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="text-zinc-400 hover:text-zinc-650 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveCommunityDetails} className="flex flex-col gap-3 text-left">
                <div className="flex flex-col gap-1">
                  <label className="text-[8.5px] uppercase font-mono tracking-wider text-zinc-400 font-extrabold">Nome da Comunidade</label>
                  <input 
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-2 rounded-xl text-[11px] font-sans text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="Ex: Música eletrônica pesada"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[8.5px] uppercase font-mono tracking-wider text-zinc-400 font-extrabold">Sobre / Descrição do Grupo</label>
                  <textarea 
                    required
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-2 rounded-xl text-[11px] font-sans text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-pink-500 min-h-[50px] leading-relaxed"
                    placeholder="Descreva o propósito da comunidade..."
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[8.5px] uppercase font-mono tracking-wider text-zinc-400 font-extrabold">URL de Foto de Capa (Facebook Style)</label>
                  <input 
                    type="text"
                    value={editCoverUrl}
                    onChange={(e) => setEditCoverUrl(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-2 rounded-xl text-[10px] font-sans text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                {/* Cover presets helper */}
                <div className="flex flex-col gap-1">
                  <span className="text-[7.5px] uppercase font-mono tracking-wider text-zinc-500 font-bold">Ou escolha uma capa predefinida:</span>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                    {templateCovers.map((url, i) => (
                      <button 
                        key={i}
                        type="button" 
                        onClick={() => setEditCoverUrl(url)}
                        className={`w-14 h-9 rounded-lg overflow-hidden border shrink-0 transition ${
                          editCoverUrl === url ? 'border-pink-500 ring-2 ring-pink-500/20' : 'border-zinc-250 dark:border-zinc-800'
                        }`}
                      >
                        <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-850/60">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="text-[9px] font-bold uppercase tracking-wider px-3 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-550 dark:text-zinc-300 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="text-[9px] font-bold uppercase tracking-wider px-3.5 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition shadow-sm shadow-pink-500/15"
                  >
                    Salvar Mudanças
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SUBTAB PAGE 1: DISCUSSION (MURAL DO COLETIVO) */}
        {subTab === 'discussion' && (
          <div className="flex flex-col gap-4">
            
            {/* FACEBOOK IN-GROUP NEW POST WRITING AREA */}
            {isJoined ? (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800/80 rounded-2xl p-3 shadow-zinc-100 dark:shadow-none select-none">
                {showPostingArea ? (
                  <form onSubmit={handleCreatePost} className="flex flex-col gap-2.5 text-left">
                    <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-850 pb-2">
                      <img src={currentUser.avatarUrl} className="w-7 h-7 rounded-full object-cover" referrerPolicy="no-referrer" />
                      <div className="flex flex-col">
                        <span className="text-[10px] font-extrabold">{currentUser.name}</span>
                        <span className="text-[7.5px] font-mono text-zinc-400">Escrevendo em {bubble.name}</span>
                      </div>
                    </div>

                    <textarea
                      required
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      rows={3}
                      className="w-full bg-transparent border-0 p-0 text-xs text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-0 resize-none"
                      placeholder={`No que você está pensando, ${currentUser.name.split(' ')[0]}? Compartilhe com os membros...`}
                      autoFocus
                    />

                    {/* Image URL Input overlay */}
                    <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950 p-2 rounded-xl border border-zinc-150 dark:border-zinc-800">
                      <ImageIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <input 
                        type="text"
                        placeholder="Adicionar link de imagem do Unsplash..."
                        value={newPostImageUrl}
                        onChange={(e) => setNewPostImageUrl(e.target.value)}
                        className="w-full bg-transparent border-0 p-0 text-[9px] focus:outline-none focus:ring-0 placeholder-zinc-500 h-3.5 text-zinc-700 dark:text-zinc-300"
                      />
                    </div>

                    <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-zinc-100 dark:border-zinc-850">
                      <span className="text-[7px] font-mono text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-950 px-2 py-0.5 rounded-md">
                        Mural Públ.
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setNewPostContent('');
                            setNewPostImageUrl('');
                            setShowPostingArea(false);
                          }}
                          className="text-[9px] px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 rounded-md font-bold text-zinc-650 transition cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="text-[9px] px-3.5 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded-md font-bold transition cursor-pointer shadow-sm shadow-pink-500/15"
                        >
                          Publicar
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div 
                    onClick={() => setShowPostingArea(true)}
                    className="flex items-center gap-2.5 cursor-pointer text-left focus:outline-none"
                  >
                    <img 
                      src={currentUser.avatarUrl} 
                      className="w-8 h-8 rounded-full object-cover border border-zinc-150/40 dark:border-zinc-800" 
                      referrerPolicy="no-referrer" 
                    />
                    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-zinc-400 text-[10px] hover:bg-zinc-100/50 dark:hover:bg-zinc-900/60 transition flex items-center justify-between select-none">
                      <span>No que você está pensando? Escreva algo aqui...</span>
                      <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 dark:text-amber-400 p-3 rounded-2xl text-[10px] leading-relaxed text-left flex items-start gap-2 select-none">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold uppercase tracking-wide text-[9px] mb-0.5">Grupo Protegido</h4>
                  <p>Participe deste grupo para conseguir postar e interagir diretamente no mural da comunidade.</p>
                </div>
              </div>
            )}

            {/* FEED LIST OF POSTS */}
            <div className="flex flex-col gap-4 mt-1">
              <div className="flex items-center justify-between px-1 select-none">
                <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-400 font-extrabold">Publicações Recentes ({posts.length})</span>
                <span className="text-[8.5px] font-sans text-zinc-500">Mural moderado</span>
              </div>

              {posts.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-8 rounded-2xl flex flex-col items-center justify-center gap-2 select-none text-center">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center rounded-2xl border border-zinc-150 dark:border-zinc-855 text-zinc-400">
                    <Compass className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <span className="text-xs font-bold text-zinc-500">Silêncio na bolha</span>
                  <p className="text-[10px] text-zinc-400 max-w-[200px] leading-relaxed">Não há publicações neste mural ainda. Seja o primeiro a postar!</p>
                </div>
              ) : (
                posts.map(p => (
                  <PostCard 
                    key={p.id}
                    post={p}
                    currentUser={currentUser}
                    onPostUpdated={onPostAdded}
                    onOpenComments={onOpenComments}
                  />
                ))
              )}
            </div>

          </div>
        )}

        {/* SUBTAB PAGE 3: LIVE CHAT (COMUNIDADES AO VIVO EM TEMPO REAL) */}
        {subTab === 'live-chat' && (
          <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl h-full overflow-hidden p-3 min-h-[360px]">
            {/* Header info */}
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-850 pb-2 mb-2 select-none">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-black uppercase text-zinc-900 dark:text-zinc-100 leading-tight">Canal de Voz & Chat</span>
                <span className="text-[8px] text-zinc-450 dark:text-zinc-400 font-mono">Bate-papo ativo em tempo real com {bubble.memberCount} clappers</span>
              </div>
            </div>

            {/* Live Message History */}
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 p-1 max-h-[250px]">
              {liveMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-center select-none text-zinc-400">
                  <MessageSquare className="w-8 h-8 opacity-40 mb-1" />
                  <span className="text-[9px]">Nenhuma mensagem ainda. Envie a primeira!</span>
                </div>
              ) : (
                liveMessages.map((msg) => {
                  const isMe = msg.senderId === currentUser.uid;
                  return (
                    <div key={msg.id} className={`flex gap-2 text-left items-start max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : 'self-start'}`}>
                      <img src={msg.senderAvatar} className="w-6.5 h-6.5 rounded-full object-cover mt-0.5" referrerPolicy="no-referrer" />
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 select-none">
                          <span className="text-[8.5px] font-extrabold text-zinc-800 dark:text-zinc-200">{msg.senderName}</span>
                          <span className="text-[7px] font-mono text-zinc-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className={`p-2.5 rounded-2xl text-[10.5px] leading-snug break-all ${
                          isMe 
                            ? 'bg-pink-500 text-white rounded-tr-none shadow-sm shadow-pink-500/10' 
                            : 'bg-zinc-100 dark:bg-zinc-950 text-zinc-850 dark:text-zinc-150 rounded-tl-none'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Send Message Area */}
            {isJoined ? (
              <form onSubmit={handleSendLiveMessage} className="mt-2.5 flex items-center gap-2 border-t border-zinc-100 dark:border-zinc-850 pt-2.5">
                <input 
                  type="text"
                  placeholder="Envie uma mensagem em tempo real..."
                  value={liveInput}
                  onChange={(e) => setLiveInput(e.target.value)}
                  maxLength={250}
                  className="flex-1 h-9 px-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-[10.5px] text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500 font-sans"
                />
                <button
                  type="submit"
                  disabled={!liveInput.trim()}
                  className="w-9 h-9 bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition cursor-pointer shrink-0 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div className="mt-2.5 border-t border-zinc-100 dark:border-zinc-850 pt-4 flex flex-col items-center justify-center text-center gap-2">
                <span className="text-[9.5px] text-zinc-500 leading-snug">Você precisa participar do grupo para mandar mensagens ao vivo nesta comunidade.</span>
                <button
                  onClick={onJoinLeave}
                  className="px-4 py-1.5 bg-pink-500 hover:bg-pink-600 text-white text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer shadow-sm"
                >
                  Participar da Comunidade
                </button>
              </div>
            )}
          </div>
        )}

        {/* SUBTAB PAGE 2: ABOUT (INFORMAÇÕES ADICIONAIS DO FACEBOOK) */}
        {subTab === 'about' && (
          <div className="flex flex-col gap-3 text-left">
            <h4 className="text-[11px] font-black uppercase text-pink-500 tracking-wider">Sobre esta comunidade</h4>
            
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-805 rounded-2xl p-3.5 flex flex-col gap-3">
              <div className="flex gap-2.5 items-start">
                <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 font-semibold text-zinc-700 dark:text-zinc-300">
                  <Globe className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-bold">Grupo Público e Visível</span>
                  <span className="text-[9px] text-zinc-400 leading-normal">Qualquer membro do showroom do Rush pode encontrar e visualizar as publicações deste canal. No entanto, para postar, é necessário ser participante.</span>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 font-semibold text-zinc-700 dark:text-zinc-300">
                  <Lock className="w-4 h-4 text-zinc-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-bold">Segurança e Moderação</span>
                  <span className="text-[9px] text-zinc-400 leading-normal">Seguimos as diretrizes de etiqueta do Rush. Linguagem inapropriada ou comportamento tóxico acarretará remoção da bolha.</span>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 font-semibold text-zinc-700 dark:text-zinc-300">
                  <Users className="w-4 h-4 text-pink-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-bold">Estatísticas Operacionais</span>
                  <span className="text-[9px] text-zinc-400 leading-normal">Há mais de {bubble.memberCount} membros participando no orkutômetro do Rush de bolhas hoje.</span>
                </div>
              </div>
            </div>

            {/* Group Rules Facebook-style */}
            <h4 className="text-[11px] font-black uppercase text-pink-500 tracking-wider mt-2">Regras criativas do Grupo</h4>
            <div className="bg-zinc-100/55 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col gap-3 font-sans text-[10px] leading-relaxed select-none">
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-zinc-900 dark:text-zinc-100">1. Seja amigável e cortês</span>
                <span className="text-zinc-450 dark:text-zinc-400">Criamos um ambiente acolhedor. Tratemos uns aos outros com respeito genuíno.</span>
              </div>
              <div className="flex flex-col gap-0.5 border-t border-zinc-200/40 dark:border-zinc-800/40 pt-2">
                <span className="font-bold text-zinc-900 dark:text-zinc-100">2. Escreva conteúdos construtivos</span>
                <span className="text-zinc-450 dark:text-zinc-400">Publique fotos, ideias, códigos e áudios que impulsionem a comunidade esteticamente.</span>
              </div>
              <div className="flex flex-col gap-0.5 border-t border-zinc-200/40 dark:border-zinc-800/40 pt-2">
                <span className="font-bold text-zinc-900 dark:text-zinc-100">3. Sem spam ou anúncios intrusivos</span>
                <span className="text-zinc-450 dark:text-zinc-400">Mantenha o foco nos tópicos originais do grupo e das bolhas sociais da rede.</span>
              </div>
            </div>
          </div>
        )}

      </div>
      </PullToRefresh>
    </div>
  );
}

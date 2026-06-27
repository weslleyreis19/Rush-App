import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  X, 
  User, 
  Layers, 
  Camera, 
  Users, 
  MessageSquare, 
  Heart,
  Tag,
  Compass
} from 'lucide-react';
import { Bubble, Post, Moment, User as UserType } from '../types';
import { rushService } from '../firebase';

interface GlobalSearchModalProps {
  currentUser: UserType;
  bubbles: Bubble[];
  posts: Post[];
  moments: Moment[];
  onClose: () => void;
  onOpenCommunity: (bubble: Bubble) => void;
  onOpenComments: (post: Post) => void;
  onSelectUserToChat?: (userId: string) => void;
}

type SearchTab = 'all' | 'profiles' | 'subjects' | 'moments' | 'communities';

export default function GlobalSearchModal({
  currentUser,
  bubbles,
  posts,
  moments,
  onClose,
  onOpenCommunity,
  onOpenComments,
  onSelectUserToChat
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('all');
  const [contacts, setContacts] = useState<UserType[]>([]);
  const [followedUids, setFollowedUids] = useState<string[]>([]);

  useEffect(() => {
    // Load other users/contacts
    const allContacts = rushService.getChatContacts();
    setContacts(allContacts);
    
    // Load initially followed uids
    const initiallyFollowed = allContacts
      .filter(c => rushService.isFollowing(currentUser.uid, c.uid))
      .map(c => c.uid);
    setFollowedUids(initiallyFollowed);
  }, [currentUser.uid]);

  const handleToggleFollow = (uid: string) => {
    const isNowFollowing = rushService.toggleFollow(currentUser.uid, uid);
    if (isNowFollowing) {
      setFollowedUids(prev => [...prev, uid]);
    } else {
      setFollowedUids(prev => prev.filter(id => id !== uid));
    }
  };

  // Filter systems
  const lowercaseQuery = query.trim().toLowerCase();

  // 1. Filter Profiles
  const filteredProfiles = query.trim() === '' ? [] : contacts.filter(c => 
    c.name.toLowerCase().includes(lowercaseQuery) || 
    c.username.toLowerCase().includes(lowercaseQuery)
  );

  // 2. Filter Posts/Assuntos (Mural)
  const filteredPosts = query.trim() === '' ? [] : posts.filter(p => 
    p.content.toLowerCase().includes(lowercaseQuery) || 
    p.bubbleName.toLowerCase().includes(lowercaseQuery) ||
    p.authorName.toLowerCase().includes(lowercaseQuery)
  );

  // 3. Filter Moments/Vibes
  const filteredMoments = query.trim() === '' ? [] : moments.filter(m => 
    (m.caption && m.caption.toLowerCase().includes(lowercaseQuery)) ||
    m.authorName.toLowerCase().includes(lowercaseQuery)
  );

  // 4. Filter Communities (Bolhas)
  const filteredCommunities = query.trim() === '' ? [] : bubbles.filter(b => 
    b.name.toLowerCase().includes(lowercaseQuery) || 
    b.description.toLowerCase().includes(lowercaseQuery) ||
    b.category.toLowerCase().includes(lowercaseQuery)
  );

  const totalResults = filteredProfiles.length + filteredPosts.length + filteredMoments.length + filteredCommunities.length;

  return (
    <div className="absolute inset-0 z-50 bg-white dark:bg-zinc-950 select-none flex flex-col">
      {/* Container Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="w-full h-full bg-white dark:bg-zinc-955 flex flex-col overflow-hidden text-zinc-800 dark:text-zinc-100"
      >
        
        {/* Search header with bar */}
        <div className="p-3 border-b border-zinc-150 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-950/40 flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black tracking-widest text-pink-500 font-mono flex items-center gap-1.5 matches">
              <Search className="w-3.5 h-3.5" /> Busca Global Rush
            </span>
            <button 
              onClick={onClose}
              className="p-1 px-2 text-[10px] font-bold text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition bg-zinc-200 dark:bg-zinc-900 rounded-full cursor-pointer"
            >
              Fechar ×
            </button>
          </div>

          <div className="relative">
            <input 
              type="text"
              placeholder="Pesquise por perfis, hashtags, vibes ou bolhas..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl py-3 pl-10 pr-4 text-xs font-sans text-zinc-800 dark:text-zinc-100 placeholder-zinc-450 focus:outline-none focus:border-pink-500/80 focus:ring-1 focus:ring-pink-500/20"
              autoFocus
            />
            <Search className="w-4 h-4 text-zinc-450 absolute left-3.5 top-3.5" />
            {query && (
              <button 
                onClick={() => setQuery('')}
                className="absolute right-3.5 top-3.5 text-zinc-450 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Subtabs for filters */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 mt-1 custom-scrollbar">
            {[
              { id: 'all', label: 'Tudo' },
              { id: 'profiles', label: `Perfis (${filteredProfiles.length})` },
              { id: 'subjects', label: `Mural (${filteredPosts.length})` },
              { id: 'moments', label: `Vibes (${filteredMoments.length})` },
              { id: 'communities', label: `Bolhas (${filteredCommunities.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SearchTab)}
                className={`shrink-0 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition ${
                  activeTab === tab.id 
                    ? 'bg-pink-500 text-white' 
                    : 'bg-white dark:bg-zinc-900 text-zinc-550 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-850'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Stream area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar bg-zinc-50/50 dark:bg-zinc-950/20">
          {query.trim() === '' ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-450 gap-2">
              <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-400">
                <Search className="w-5 h-5 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-bold">O que você está procurando hoje?</span>
              <p className="text-[9.5px] max-w-[220px] leading-relaxed text-zinc-400">Digite palavras-chave para encontrar novos clappers, discussões ou as bolhas mais vibrantes da comunidade.</p>
            </div>
          ) : totalResults === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-450 gap-1.5">
              <span className="text-2xl">🔍</span>
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-300">Nenhum resultado para &quot;{query}&quot;</span>
              <p className="text-[9.5px] max-w-[200px] leading-relaxed text-zinc-400">Tente ajustar a sua busca usando palavras mais comuns ou verifique a ortografia.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4 text-left">
              
              {/* SECTION: PROFILES */}
              {(activeTab === 'all' || activeTab === 'profiles') && filteredProfiles.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-400 font-mono pl-0.5">Perfis sociais ({filteredProfiles.length})</span>
                  <div className="grid grid-cols-1 gap-2">
                    {filteredProfiles.map(u => (
                      <div 
                        key={u.uid}
                        className="bg-white dark:bg-zinc-900 p-2.5 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <img src={u.avatarUrl} className="w-8 h-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                          <div className="flex flex-col">
                            <span className="text-[10.5px] font-bold text-zinc-900 dark:text-zinc-50">{u.name}</span>
                            <span className="text-[8.5px] font-mono text-zinc-400">{u.username}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleToggleFollow(u.uid)}
                            className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1.5 rounded-lg transition ${
                              followedUids.includes(u.uid)
                                ? 'bg-zinc-150 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700'
                                : 'bg-pink-500/15 text-pink-600 dark:text-pink-400 hover:bg-pink-500 hover:text-white'
                            }`}
                          >
                            {followedUids.includes(u.uid) ? 'Amigo ✓' : 'Seguir +'}
                          </button>
                          {onSelectUserToChat && (
                            <button
                              onClick={() => {
                                onSelectUserToChat(u.uid);
                                onClose();
                              }}
                              className="text-[9px] font-bold uppercase tracking-wider px-2 py-1.5 bg-pink-500/10 hover:bg-pink-500 hover:text-white transition text-pink-500 rounded-lg"
                            >
                              Mensagem
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: COMMUNITIES (BOLHAS) */}
              {(activeTab === 'all' || activeTab === 'communities') && filteredCommunities.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-400 font-mono pl-0.5">Comunidades ({filteredCommunities.length})</span>
                  <div className="flex flex-col gap-2">
                    {filteredCommunities.map(b => (
                      <div 
                        key={b.id}
                        onClick={() => {
                          onOpenCommunity(b);
                          onClose();
                        }}
                        className="bg-white dark:bg-zinc-900 p-2.5 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl flex flex-col gap-1.5 cursor-pointer hover:border-pink-500/35 transition text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10.5px] font-extrabold text-pink-500 hover:underline">{b.name}</span>
                          <span className="text-[8px] font-mono bg-pink-500/10 text-pink-500 px-1.5 py-0.5 rounded-md font-bold uppercase">{b.category}</span>
                        </div>
                        <p className="text-[9.5px] text-zinc-500 dark:text-zinc-400 line-clamp-1">{b.description}</p>
                        <div className="flex items-center gap-1.5 text-[8.5px] text-zinc-400 font-mono">
                          <Users className="w-2.5 h-2.5" />
                          <span>{b.memberCount} clappers</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: POSTS (MURAL) */}
              {(activeTab === 'all' || activeTab === 'subjects') && filteredPosts.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-400 font-mono pl-0.5">Mural & Assuntos ({filteredPosts.length})</span>
                  <div className="flex flex-col gap-2">
                    {filteredPosts.map(p => (
                      <div 
                        key={p.id}
                        className="bg-white dark:bg-zinc-900 p-2.5 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <img src={p.authorAvatar} className="w-5 h-5 rounded-full object-cover" referrerPolicy="no-referrer" />
                            <span className="text-[9.5px] font-bold">{p.authorName}</span>
                          </div>
                          <span className="text-[8.5px] font-sans text-pink-500 font-bold bg-pink-500/5 px-2 rounded-full">{p.bubbleName}</span>
                        </div>
                        
                        <p className="text-[10px] text-zinc-650 dark:text-zinc-300 line-clamp-2 leading-relaxed">{p.content}</p>

                        <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/40 pt-1.5 mt-0.5">
                          <div className="flex items-center gap-3 text-zinc-400 text-[9px]">
                            <span className="flex items-center gap-0.5"><Heart className="w-2.5 h-2.5 text-pink-500 shrink-0" /> {p.likesCount}</span>
                            <span className="flex items-center gap-0.5"><MessageSquare className="w-2.5 h-2.5 shrink-0" /> {p.commentsCount}</span>
                          </div>
                          
                          <button
                            onClick={() => {
                              onOpenComments(p);
                              onClose();
                            }}
                            className="text-[8.5px] font-bold text-pink-500 hover:underline cursor-pointer"
                          >
                            Ver post completo
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: MOMENTS (VIBES) */}
              {(activeTab === 'all' || activeTab === 'moments') && filteredMoments.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[8.5px] font-bold uppercase tracking-widest text-zinc-400 font-mono pl-0.5">Momentos & Vibes ({filteredMoments.length})</span>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredMoments.map(m => (
                      <div 
                        key={m.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl overflow-hidden flex flex-col h-28 relative group"
                      >
                        <img src={m.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
                        <div className="absolute bottom-2 left-2 right-2 flex flex-col text-left">
                          <div className="flex items-center gap-1 mb-1">
                            <img src={m.authorAvatar} className="w-3.5 h-3.5 rounded-full object-cover border border-white/20" referrerPolicy="no-referrer" />
                            <span className="text-[7.5px] font-extrabold text-white truncate max-w-[70px]">{m.authorName}</span>
                          </div>
                          <p className="text-[8px] text-zinc-200 line-clamp-1 italic">{m.caption || 'Sem legenda'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </motion.div>
    </div>
  );
}

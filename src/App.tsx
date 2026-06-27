import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Music, 
  Code, 
  Camera, 
  Gamepad2, 
  Sparkles, 
  LogOut, 
  Plus, 
  Search, 
  Bell, 
  User as UserIcon, 
  Smartphone, 
  Laptop, 
  Check, 
  Users, 
  Moon, 
  Sun, 
  Database, 
  Cpu, 
  Layers, 
  Globe, 
  ExternalLink,
  MessageCircle,
  HelpCircle,
  X,
  Share2
} from 'lucide-react';
import { User, Bubble, Post, Comment, Moment } from './types';
import { rushService, isRealFirebase } from './firebase';
import PhoneContainer from './components/PhoneContainer';
import AuthScreen from './components/AuthScreen';
import PostCard from './components/PostCard';
import CreatePostModal from './components/CreatePostModal';
import StoriesGrid from './components/StoriesGrid';
import CommentsDrawer from './components/CommentsDrawer';
import EditProfileModal from './components/EditProfileModal';
import PrivateChatView from './components/PrivateChatView';
import CommunityView from './components/CommunityView';
import PullToRefresh from './components/PullToRefresh';
import GlobalSearchModal from './components/GlobalSearchModal';
import NotificationsPanel from './components/NotificationsPanel';
import CreateBubbleModal from './components/CreateBubbleModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  
  // Theme and viewing state
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeBubbleFilter, setActiveBubbleFilter] = useState<string | null>(null);
  
  // Global search modal trigger
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);

  // Profile history tabs state
  const [profileActiveTab, setProfileActiveTab] = useState<'profile-posts' | 'profile-vibes' | 'profile-bubbles' | 'profile-saved'>('profile-posts');
  
  // Track open chat target
  const [chatTargetUserId, setChatTargetUserId] = useState<string | null>(null);

  // Active mobile view tab (used under single-phone layout or mobile screen)
  const [mobileTab, setMobileTab] = useState<'mural' | 'moments' | 'bubbles' | 'conversas' | 'perfil'>('mural');
  
  // Active desktop tab for Phone Mockup 2
  const [desktopView, setDesktopView] = useState<'discover' | 'chat'>('discover');
  
  // Currently open community profile & mural (Facebook style)
  const [openCommunity, setOpenCommunity] = useState<Bubble | null>(null);
  
  // Modals and action overlays
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateBubble, setShowCreateBubble] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [activePostComments, setActivePostComments] = useState<Post | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Load initial app data
  const loadData = () => {
    const user = rushService.getCurrentUser();
    setCurrentUser(user);
    setBubbles(rushService.getBubbles());
    setPosts(rushService.getPosts(activeBubbleFilter || undefined));
    setMoments(rushService.getMoments());
    if (user) {
      const list = rushService.getNotifications(user.uid);
      setUnreadNotificationsCount(list.filter(n => !n.read).length);
    }
  };

  useEffect(() => {
    if (isRealFirebase) {
      rushService.syncFromFirestore().then(() => {
        loadData();
      });
    } else {
      loadData();
    }
  }, [activeBubbleFilter]);

  // Simulated background pushing notifications
  useEffect(() => {
    if (!currentUser) return;
    
    // Simulate initial delayed background check
    const timer = setTimeout(() => {
      const simulatedAlerts = [
        {
          senderName: 'Lucas Oliveira',
          senderAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          type: 'like' as const,
          title: 'Nova curtida ❤️',
          content: 'Lucas Oliveira curtiu o seu momento recente!',
        },
        {
          senderName: 'Beatriz Santos',
          senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          type: 'comment' as const,
          title: 'Novo comentário 💬',
          content: 'Beatriz Santos comentou no seu mural: "Caramba, que vibe sensacional!"',
        },
        {
          senderName: 'Mateus Silva',
          senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
          type: 'friend_request' as const,
          title: 'Solicitação de Amizade 👥',
          content: 'Mateus Silva te enviou uma solicitação de amizade. Deseja aceitar?',
        }
      ];

      const chosen = simulatedAlerts[Math.floor(Math.random() * simulatedAlerts.length)];
      
      rushService.addNotification(
        currentUser.uid,
        'simulated_sender_' + Math.floor(Math.random() * 1000),
        chosen.senderName,
        chosen.senderAvatar,
        chosen.type,
        chosen.title,
        chosen.content
      );
      
      // Update ui flags
      loadData();
      
      // Popping toast notification
      showNotice(`🔔 PUSH: ${chosen.senderName} - ${chosen.title}`);
    }, 22000);

    return () => clearTimeout(timer);
  }, [currentUser?.uid]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    showNotice(`Bem-vindo, ${user.name}! Connected via ${user.provider.toUpperCase()}.`);
    loadData();
  };

  const handleLogout = () => {
    rushService.logout();
    setCurrentUser(null);
    setActiveBubbleFilter(null);
    showNotice('Sessão encerrada com sucesso.');
  };

  const handleJoinLeaveBubble = (bubbleId: string) => {
    if (!currentUser) return;
    const isJoined = currentUser.joinedBubbles.includes(bubbleId);
    
    let result;
    if (isJoined) {
      result = rushService.leaveBubble(bubbleId, currentUser.uid);
      showNotice(`Você saiu da bolha.`);
    } else {
      result = rushService.joinBubble(bubbleId, currentUser.uid);
      showNotice(`Você entrou na nova bolha! 🎉`);
    }
    
    setBubbles(result.bubbles);
    setCurrentUser(result.user);
  };

  const refreshPosts = () => {
    setPosts(rushService.getPosts(activeBubbleFilter || undefined));
  };

  const refreshMoments = () => {
    setMoments(rushService.getMoments());
  };

  const showNotice = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  // Icon mapper helper
  const renderBubbleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Music': return <Music className="w-4 h-4" />;
      case 'Code': return <Code className="w-4 h-4" />;
      case 'Camera': return <Camera className="w-4 h-4" />;
      case 'Gamepad2': return <Gamepad2 className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const filteredBubbles = bubbles.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'dark bg-zinc-950 text-zinc-100' : 'bg-[#d9e6f7] text-black'} font-sans`}>
      
      {/* 1. Global Notice Overlay banner banner */}
      <AnimatePresence>
        {notificationMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 border border-pink-500/30 text-pink-400 px-5 py-3 rounded-full text-xs font-semibold shadow-[0_10px_35px_rgba(244,63,94,0.15)] flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
            <span>{notificationMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
        {/* 2. Top Navigation Bar Dashboard */}
      {!currentUser ? (
        /* Full screen Auth view for non-logged in users */
        <div id="full-screen-auth" className="flex-1 flex items-center justify-center p-4 bg-zinc-950">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800 flex">
            <AuthScreen onLoginSuccess={handleLoginSuccess} />
          </div>
        </div>
      ) : (
        /* Unlocked responsive full-screen app workspace */
        <div id="responsive-app-container" className={`flex-1 flex flex-col w-full h-[100dvh] max-h-[100dvh] ${isDarkMode ? 'bg-zinc-950' : 'bg-[#d9e6f7] text-black'} overflow-hidden relative`}>
          
          {/* Main Top Navigation panel with brand and layout tools */}
          <div id="app-top-navbar" className={`px-4 py-3 border-b ${isDarkMode ? 'border-zinc-900 bg-zinc-950/40' : 'border-[#b4cbdf] bg-[#bfd4ec]/90 text-black'} backdrop-blur-md flex items-center justify-between z-30 shrink-0 select-none`}>
            <div className="flex items-center gap-2">
              <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-850" referrerPolicy="no-referrer" />
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-zinc-550">Membro</span>
                <span className="text-[11px] font-black tracking-tight text-pink-500 max-w-[140px] truncate leading-tight">{currentUser.name}</span>
              </div>
            </div>

            {/* Custom Brand Logo */}
            <div className="flex items-center gap-2 select-none">
              <span className="text-sm font-black bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 bg-clip-text text-transparent">Rush</span>
              <span className="text-[9px] bg-pink-550/15 text-pink-550 px-2 py-0.5 rounded-full font-mono uppercase font-bold text-center">Bolhas</span>
            </div>

            {/* Actions panel */}
            <div className="flex items-center gap-1.5 select-none font-sans">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="w-7 h-7 bg-zinc-200/80 hover:bg-zinc-300 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-300 rounded-full flex items-center justify-center transition cursor-pointer"
                title="Alterar o modo"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button 
                id="btn-search-mobile"
                onClick={() => setShowGlobalSearch(true)} 
                className="w-7 h-7 bg-zinc-200/80 hover:bg-zinc-300 dark:bg-zinc-900 dark:hover:bg-zinc-805 text-pink-505 rounded-full flex items-center justify-center font-black transition hover:scale-105 active:scale-95 cursor-pointer"
                title="Busca Global"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </button>
              <button 
                id="btn-notifications-mobile"
                onClick={() => setShowNotifications(true)}
                className="w-7 h-7 bg-zinc-200/80 hover:bg-zinc-300 dark:bg-zinc-900 dark:hover:bg-zinc-805 text-pink-505 rounded-full flex items-center justify-center relative font-black transition hover:scale-105 active:scale-95 cursor-pointer"
                title="Ver Notificações"
              >
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] bg-red-500 text-white text-[7.5px] font-black rounded-full flex items-center justify-center px-0.5 leading-none">
                    {unreadNotificationsCount}
                  </span>
                )}
                <Bell className="w-4 h-4 text-zinc-550 hover:text-pink-500 dark:text-zinc-404" />
              </button>
              <button onClick={() => setShowCreatePost(true)} className="w-7 h-7 bg-pink-500 rounded-full flex items-center justify-center text-white font-black hover:bg-pink-600 transition">
                <Plus className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 relative overflow-hidden">
            {/* Desktop Side-by-Side dual view presentation */}
            <div className="hidden">
              
              {/* PHONE MOCKUP 1: THE ACTIVE MURAL (FEED & DISCOVERY) */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span> Viewport 01: Mural do Rush
                </span>
                
                <PhoneContainer title="Rush Mural">
                  <div className="flex-1 flex flex-col bg-zinc-50 dark:bg-zinc-950 p-4 gap-4 relative">
                    
                    {/* Phone Header panel */}
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2">
                        <img 
                          src={currentUser.avatarUrl} 
                          alt="Me" 
                          className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-800"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold leading-none">Bem-vindo</span>
                          <span className="text-[11px] font-black tracking-tight text-pink-500 truncate max-w-[120px]">{currentUser.name}</span>
                        </div>
                      </div>

                      {/* Filter label indicator */}
                      {activeBubbleFilter ? (
                        <button 
                          onClick={() => setActiveBubbleFilter(null)}
                          className="text-[9px] bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-1 rounded-full font-bold flex items-center gap-1"
                        >
                          <span>Sair do filtro ×</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button 
                            id="btn-search-desktop"
                            onClick={() => setShowGlobalSearch(true)} 
                            className="w-7 h-7 bg-zinc-200 hover:bg-zinc-350 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 text-pink-500 rounded-full flex items-center justify-center font-bold shadow-sm transition hover:scale-105 active:scale-95 cursor-pointer"
                            title="Busca Global de Perfis, Momentos, Assuntos e Bolhas"
                          >
                            <Search className="w-4 h-4 stroke-[2.5]" />
                          </button>
                          <button onClick={() => setShowCreatePost(true)} className="w-7 h-7 bg-pink-500 text-white rounded-full flex items-center justify-center font-bold shadow-sm transition hover:bg-pink-600">
                            <Plus className="w-4.5 h-4.5 stroke-[3]" />
                          </button>
                          <button 
                            id="btn-notifications-desktop"
                            onClick={() => setShowNotifications(true)}
                            className="w-7 h-7 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-pink-500 rounded-full flex items-center justify-center relative font-bold shadow-sm transition hover:scale-105 active:scale-95 cursor-pointer"
                            title="Ver Notificações"
                          >
                            {unreadNotificationsCount > 0 && (
                              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] bg-red-500 text-white text-[7.5px] font-black rounded-full flex items-center justify-center px-0.5 leading-none">
                                {unreadNotificationsCount}
                              </span>
                            )}
                            <Bell className="w-4 h-4 text-zinc-500 hover:text-pink-500 dark:text-zinc-400" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick Horizontal category list filter bubbles */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] uppercase tracking-widest font-mono text-zinc-400 pl-1">Filtrar por Bolha</span>
                      <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                        <button
                          onClick={() => setActiveBubbleFilter(null)}
                          className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition border ${
                            activeBubbleFilter === null 
                              ? 'bg-zinc-900 text-white border-zinc-800 dark:bg-pink-500 dark:border-pink-500' 
                              : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          Todas 🌈
                        </button>
                        {bubbles.map(b => (
                          <button
                            key={b.id}
                            onClick={() => setActiveBubbleFilter(b.id)}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold transition border ${
                              activeBubbleFilter === b.id 
                                ? 'bg-zinc-900 text-white border-zinc-800 dark:bg-pink-500 dark:border-pink-500' 
                                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-250 dark:border-zinc-800'
                            }`}
                          >
                            {b.name.split(' ')[0]} {b.name.split(' ').slice(1).join(' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Posts Mural Feed stream */}
                    <PullToRefresh 
                      onRefresh={async () => {
                        await new Promise((resolve) => setTimeout(resolve, 800));
                        loadData();
                        showNotice('Mural atualizado com sucesso! 🔄');
                      }} 
                      className="flex-1 pr-1"
                    >
                      <div className="flex flex-col gap-4 pt-1">
                        {posts.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                            <span className="text-4xl text-zinc-300 text-center">📭</span>
                            <p className="text-xs text-zinc-500 max-w-[200px]">Sem posts adicionados neste filtro. Compartilhe o primeiro!</p>
                            <button 
                              onClick={() => setShowCreatePost(true)}
                              className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-4 py-2 rounded-2xl font-bold cursor-pointer"
                            >
                              Criar Novo Post
                            </button>
                          </div>
                        ) : (
                          <AnimatePresence mode="popLayout">
                            {posts.map((p, index) => (
                              <motion.div
                                key={p.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
                                layout
                              >
                                <PostCard 
                                  post={p}
                                  currentUser={currentUser}
                                  // Ensure key gets passed nicely or let key represent state changes
                                  onPostUpdated={refreshPosts}
                                  onOpenComments={(post) => setActivePostComments(post)}
                                />
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        )}
                      </div>
                    </PullToRefresh>

                    {/* FLOATING ACTION BOTTOM WRITE BAR */}
                    <button 
                      onClick={() => setShowCreatePost(true)}
                      className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/20 flex items-center justify-center transition active:scale-95 hover:opacity-95"
                    >
                      <Plus className="w-6 h-6 stroke-[3]" />
                    </button>

                    {/* Shared Overlay drawer elements */}

                  </div>
                </PhoneContainer>
              </div>

              {/* PHONE MOCKUP 2: THE ACTIVE VIBES & BUBBLES LIST */}
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-1 select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span> Viewport 02: {desktopView === 'chat' ? 'Mensagens' : 'Vibes e Bolhas'}
                  </span>
                  
                  <button
                    onClick={() => setDesktopView(desktopView === 'chat' ? 'discover' : 'chat')}
                    className="text-[9px] font-bold font-mono tracking-wider uppercase bg-pink-500/10 hover:bg-pink-500/20 px-2.5 py-1 rounded-lg text-pink-500 transition cursor-pointer flex items-center gap-1 select-none"
                    title={desktopView === 'chat' ? "Voltar para Vibes e Comunidades" : "Ver Mensagens"}
                  >
                    {desktopView === 'chat' ? '🌍 Descobrir' : '💬 Mensagens'}
                  </button>
                </div>

                <PhoneContainer title={openCommunity ? openCommunity.name : (desktopView === 'chat' ? "Bate-Papo" : "Rush Discover")}>
                  {desktopView === 'chat' ? (
                    <PrivateChatView 
                      currentUser={currentUser}
                      onShowNotice={(msg) => showNotice(msg)}
                      initialContactId={chatTargetUserId}
                    />
                  ) : openCommunity ? (
                    <CommunityView 
                      bubble={openCommunity}
                      currentUser={currentUser}
                      posts={posts.filter(p => p.bubbleId === openCommunity.id)}
                      onClose={() => setOpenCommunity(null)}
                      onPostAdded={() => {
                        refreshPosts();
                        showNotice('Sua publicação foi postada no grupo! 📸');
                      }}
                      onBubbleUpdated={() => {
                        const updatedBubbles = rushService.getBubbles();
                        setBubbles(updatedBubbles);
                        const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                        if (currentOpen) {
                          setOpenCommunity(currentOpen);
                        }
                        showNotice('Comunidade atualizada de forma espetacular! 🌟');
                      }}
                      onJoinLeave={() => {
                        handleJoinLeaveBubble(openCommunity.id);
                        setTimeout(() => {
                          const updatedUser = rushService.getCurrentUser();
                          if (updatedUser) {
                            setCurrentUser(updatedUser);
                          }
                          const updatedBubbles = rushService.getBubbles();
                          setBubbles(updatedBubbles);
                          const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                          if (currentOpen) {
                            setOpenCommunity(currentOpen);
                          }
                        }, 50);
                      }}
                      onOpenComments={(p) => setActivePostComments(p)}
                      onRefresh={async () => {
                        await new Promise((resolve) => setTimeout(resolve, 800));
                        const updatedBubbles = rushService.getBubbles();
                        setBubbles(updatedBubbles);
                        const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                        if (currentOpen) {
                          setOpenCommunity(currentOpen);
                        }
                        refreshPosts();
                        showNotice('Dados da comunidade atualizados! 🔄');
                      }}
                    />
                  ) : (
                    <PullToRefresh 
                      onRefresh={async () => {
                        await new Promise((resolve) => setTimeout(resolve, 800));
                        loadData();
                        showNotice('Bolhas e vibes atualizadas! 🔄');
                      }}
                      className="p-4 flex-1"
                    >
                      <div className="flex flex-col gap-5">

                      {/* Moments Vertical Grid exactly like user uploaded picture */}
                      <StoriesGrid 
                        moments={moments}
                        currentUser={currentUser}
                        onMomentAdded={() => {
                          refreshMoments();
                          showNotice('Sua nova Vibe foi postada! 📸');
                        }}
                      />

                      {/* Joined and Browse-able bubbles communities split display */}
                      <div className="flex flex-col gap-3 mt-1 text-slate-800 dark:text-zinc-100">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black font-mono uppercase tracking-tight text-pink-500">Explore as Bolhas</span>
                          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 rounded-lg">
                            <Search className="w-3.5 h-3.5 text-zinc-400" />
                            <input 
                              id="search-input-field"
                              type="text"
                              placeholder="Buscar..."
                              aria-label="Search"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-14 bg-transparent text-[9px] focus:outline-none focus:ring-0 placeholder-zinc-550 h-3 text-zinc-700 dark:text-zinc-300 mt-0.5"
                            />
                          </div>
                        </div>

                        {/* Interactive Bolhas Grid list */}
                        <div className="flex flex-col gap-2.5">
                          {filteredBubbles.map(b => {
                            const isJoined = currentUser.joinedBubbles.includes(b.id);
                            return (
                              <div 
                                key={b.id}
                                className={`p-3 border rounded-2xl flex flex-col gap-2 transition hover:bg-zinc-100/50 dark:hover:bg-zinc-900/30 ${
                                  isJoined 
                                    ? 'bg-zinc-50 dark:bg-zinc-900/10 border-zinc-200 dark:border-zinc-850' 
                                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800/80 shadow-xs'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <div 
                                    onClick={() => setOpenCommunity(b)}
                                    className="flex items-center gap-2 cursor-pointer flex-1"
                                    title="Ver Mural e Perfil"
                                  >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800 text-pink-500`}>
                                      {renderBubbleIcon(b.icon)}
                                    </div>
                                    <div className="flex flex-col text-left">
                                      <span className="text-[11px] font-bold leading-tight hover:text-pink-500 transition">{b.name}</span>
                                      <span className="text-[9px] font-mono tracking-tight text-zinc-400">{b.memberCount} clappers</span>
                                    </div>
                                  </div>

                                  {/* Join Leave button */}
                                  <button 
                                    id={`btn-join-leave-${b.id}`}
                                    onClick={() => handleJoinLeaveBubble(b.id)}
                                    className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider transition hover:opacity-90 cursor-pointer ${
                                      isJoined
                                        ? 'bg-zinc-205 text-zinc-650 bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-300'
                                        : 'bg-pink-505 bg-pink-500 text-white'
                                    }`}
                                  >
                                    {isJoined ? 'Sair' : 'Participar'}
                                  </button>
                                </div>
                                <p 
                                  onClick={() => setOpenCommunity(b)}
                                  className="text-[10px] text-zinc-450 dark:text-zinc-400 leading-normal pl-0.5 text-left cursor-pointer hover:text-zinc-600 dark:hover:text-zinc-250"
                                  title="Ver Mural e Perfil"
                                >
                                  {b.description}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Footnote showing current logged device */}
                      <div className="border-t border-zinc-200/40 dark:border-zinc-900 pt-3.5 flex flex-col gap-1.5 text-slate-800 dark:text-zinc-100 mt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] uppercase tracking-widest font-mono text-zinc-550">Informações da Conta</span>
                          <button 
                            onClick={() => setShowEditProfile(true)}
                            className="text-[9px] uppercase font-bold text-pink-500 hover:text-pink-600 transition font-mono flex items-center gap-1 cursor-pointer focus:outline-none"
                          >
                            <UserIcon className="w-2.5 h-2.5" /> Editar
                          </button>
                        </div>
                        <div className="bg-zinc-100 dark:bg-zinc-900 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[10px] flex flex-col gap-1.5 dark:text-zinc-300">
                          <div className="flex items-center gap-2 mb-1 border-b border-zinc-200/50 dark:border-zinc-800 pb-1.5">
                            <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-800" referrerPolicy="no-referrer" />
                            <div className="flex flex-col text-left">
                              <span className="font-extrabold text-zinc-900 dark:text-zinc-100 leading-tight">{currentUser.name}</span>
                              <span className="text-[8px] font-mono text-zinc-400">{currentUser.username}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Email:</span>
                            <span className="font-semibold text-zinc-400 truncate max-w-[120px]">{currentUser.email}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Autenticação:</span>
                            <span className="text-pink-500 font-bold uppercase">{currentUser.provider}</span>
                          </div>
                        </div>
                      </div>

                      </div>
                    </PullToRefresh>
                  )}
                </PhoneContainer>
              </div>

            {/* Close hidden dual container */}
            </div>

            {/* Main Application Container */}
            <div className="flex flex-col w-full h-full relative overflow-hidden">
                    
                    <div className={`flex-1 flex flex-col ${isDarkMode ? 'bg-zinc-950' : 'bg-[#eef4fc] text-black'} relative overflow-hidden`}>

                      {/* Dynamic adaptive screens content */}
                  <div className={`flex-1 ${openCommunity || mobileTab === 'mural' || mobileTab === 'bubbles' || mobileTab === 'conversas' ? 'p-0 overflow-hidden' : 'p-4 overflow-y-auto custom-scrollbar gap-4'} flex flex-col relative`}>
                    
                    {openCommunity ? (
                      <CommunityView 
                        bubble={openCommunity}
                        currentUser={currentUser}
                        posts={posts.filter(p => p.bubbleId === openCommunity.id)}
                        onClose={() => setOpenCommunity(null)}
                        onPostAdded={() => {
                          refreshPosts();
                          showNotice('Sua publicação foi postada no grupo! 📸');
                        }}
                        onBubbleUpdated={() => {
                          const updatedBubbles = rushService.getBubbles();
                          setBubbles(updatedBubbles);
                          const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                          if (currentOpen) {
                            setOpenCommunity(currentOpen);
                          }
                          showNotice('Comunidade atualizada de forma espetacular! 🌟');
                        }}
                        onJoinLeave={() => {
                          handleJoinLeaveBubble(openCommunity.id);
                          setTimeout(() => {
                            const updatedUser = rushService.getCurrentUser();
                            if (updatedUser) {
                              setCurrentUser(updatedUser);
                            }
                            const updatedBubbles = rushService.getBubbles();
                            setBubbles(updatedBubbles);
                            const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                            if (currentOpen) {
                              setOpenCommunity(currentOpen);
                            }
                          }, 50);
                        }}
                        onOpenComments={(p) => setActivePostComments(p)}
                        onRefresh={async () => {
                          await new Promise((resolve) => setTimeout(resolve, 800));
                          const updatedBubbles = rushService.getBubbles();
                          setBubbles(updatedBubbles);
                          const currentOpen = updatedBubbles.find(b => b.id === openCommunity.id);
                          if (currentOpen) {
                            setOpenCommunity(currentOpen);
                          }
                          refreshPosts();
                          showNotice('Mural da comunidade atualizado! 🔄');
                        }}
                      />
                    ) : (
                      <AnimatePresence mode="wait">
                        {/* TAB PAGE 0: MURAL (FEED) */}
                        {mobileTab === 'mural' && (
                          <motion.div 
                            key="mural"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col flex-1 text-left overflow-hidden h-full"
                          >
                            <PullToRefresh
                              onRefresh={async () => {
                                await new Promise((resolve) => setTimeout(resolve, 800));
                                loadData();
                                showNotice('Mural atualizado com sucesso! 🔄');
                              }}
                              className="p-4"
                            >
                              <div className="flex flex-col gap-4">
                                {/* Categories pills filter */}
                                <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                                  <button
                                    onClick={() => setActiveBubbleFilter(null)}
                                    className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-black transition ${
                                      activeBubbleFilter === null ? 'bg-[#ff0084] text-white shadow-sm shadow-pink-500/20' : 'bg-[#eef4fc] dark:bg-sky-950/20 border border-[#4a75a0]/20 dark:border-sky-900/30 text-[#4a75a0] dark:text-sky-300'
                                    }`}
                                  >
                                    Geral 🌍
                                  </button>
                                  {bubbles.map(b => (
                                    <button
                                      key={b.id}
                                      onClick={() => setActiveBubbleFilter(b.id)}
                                      className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-semibold transition ${
                                        activeBubbleFilter === b.id ? 'bg-[#ff0084] text-white shadow-sm shadow-pink-500/20' : 'bg-[#eef4fc] dark:bg-sky-950/20 border border-[#4a75a0]/20 dark:border-sky-900/30 text-[#4a75a0] dark:text-sky-300'
                                      }`}
                                    >
                                      {b.name.split(' ')[0]}
                                    </button>
                                  ))}
                                </div>

                                 {/* Mural lists */}
                                 <div className="flex flex-col gap-4 flex-1">
                                   <AnimatePresence mode="popLayout">
                                     {posts.map((p, index) => (
                                       <motion.div
                                         key={p.id}
                                         initial={{ opacity: 0, y: 15 }}
                                         animate={{ opacity: 1, y: 0 }}
                                         exit={{ opacity: 0, scale: 0.95 }}
                                         transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
                                         layout
                                       >
                                         <PostCard 
                                           post={p}
                                           currentUser={currentUser}
                                           onPostUpdated={refreshPosts}
                                           onOpenComments={(post) => setActivePostComments(post)}
                                         />
                                       </motion.div>
                                     ))}
                                   </AnimatePresence>
                                 </div>
                              </div>
                            </PullToRefresh>
                          </motion.div>
                        )}

                    {/* TAB PAGE 1: VIBE STORIES */}
                    {mobileTab === 'moments' && (
                      <motion.div 
                        key="moments"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col flex-1"
                      >
                        <StoriesGrid 
                          moments={moments}
                          currentUser={currentUser}
                          onMomentAdded={() => {
                            refreshMoments();
                            showNotice('Sua nova Vibe foi postada! 📸');
                          }}
                        />
                      </motion.div>
                    )}

                    {/* TAB PAGE 2: EXPLORE BUBBLES */}
                    {mobileTab === 'bubbles' && (
                      <motion.div 
                        key="bubbles"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col text-slate-800 dark:text-zinc-100 flex-1 text-left overflow-hidden h-full"
                      >
                        <PullToRefresh
                          onRefresh={async () => {
                            await new Promise((resolve) => setTimeout(resolve, 800));
                            loadData();
                            showNotice('Bolhas e comunidades atualizadas! 🔄');
                          }}
                          className="p-4"
                        >
                          <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold font-mono tracking-wide text-pink-500">Filtrar Comunidades</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] uppercase font-bold text-zinc-500">{bubbles.length} Bolhas</span>
                                <button
                                  onClick={() => setShowCreateBubble(true)}
                                  className="px-2.5 py-1 bg-pink-500 hover:bg-pink-600 text-white rounded-full text-[9px] font-bold flex items-center gap-1 transition shadow-sm cursor-pointer"
                                  title="Criar nova comunidade da mesma maneira do app Hello"
                                >
                                  <Plus className="w-3 h-3 stroke-[2.5]" />
                                  <span>Nova Bolha</span>
                                </button>
                              </div>
                            </div>

                            {/* List */}
                            <div className="flex flex-col gap-2.5">
                              {bubbles.map(b => {
                                const isJoined = currentUser.joinedBubbles.includes(b.id);
                                return (
                                  <div key={b.id} className="p-3 border border-zinc-200 dark:border-zinc-850 bg-white/40 dark:bg-zinc-900/30 rounded-2xl flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                      <div 
                                        onClick={() => setOpenCommunity(b)}
                                        className="flex items-center gap-2 cursor-pointer flex-1"
                                        title="Ver Perfil e Mural"
                                      >
                                        <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800/80 flex items-center justify-center text-pink-500">
                                          {renderBubbleIcon(b.icon)}
                                        </div>
                                        <div className="flex flex-col text-left">
                                          <span className="text-[10px] font-bold hover:text-pink-500 transition">{b.name}</span>
                                          <span className="text-[8px] text-zinc-500">{b.memberCount} Membros</span>
                                        </div>
                                      </div>

                                      <button
                                        id={`mobile-join-${b.id}`}
                                        onClick={() => handleJoinLeaveBubble(b.id)}
                                        className={`px-3 py-1 bg-pink-500 text-white rounded-full text-[9px] font-bold ${
                                          isJoined ? 'bg-zinc-300 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300' : ''
                                        }`}
                                      >
                                        {isJoined ? 'Sair' : 'Participar'}
                                      </button>
                                    </div>
                                    <p 
                                      onClick={() => setOpenCommunity(b)}
                                      className="text-[10px] text-zinc-450 dark:text-zinc-400 font-sans leading-normal pl-0.5 text-left cursor-pointer hover:text-zinc-600 dark:hover:text-zinc-200"
                                      title="Ver Perfil e Mural"
                                    >
                                      {b.description}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </PullToRefresh>
                      </motion.div>
                    )}

                    {/* TAB PAGE 2.5: PRIVATE CONVERSATIONS CHAT VIEW */}
                    {mobileTab === 'conversas' && (
                      <motion.div 
                        key="conversas"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col flex-1 h-full w-full"
                      >
                        <PrivateChatView 
                          currentUser={currentUser}
                          onShowNotice={(msg) => showNotice(msg)}
                          initialContactId={chatTargetUserId}
                        />
                      </motion.div>
                    )}

                    {/* TAB PAGE 3: PERFIL DETAILS */}
                    {mobileTab === 'perfil' && (
                      <motion.div 
                        key="perfil"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-4 text-slate-800 dark:text-zinc-100 flex-1 text-left"
                      >
                        <div className="flex flex-col items-center text-center py-4 bg-gradient-to-br from-[#eef4fc] to-[#dce9f9] dark:from-zinc-900/90 dark:to-zinc-950/90 rounded-3xl border border-[#4a75a0]/15 dark:border-zinc-850 relative">
                          <button 
                            onClick={() => setShowEditProfile(true)}
                            className="absolute top-3.5 right-3.5 bg-[#ff0084] hover:bg-pink-600 text-white p-2 rounded-full shadow-md hover:scale-105 active:scale-95 transition cursor-pointer"
                            title="Editar Perfil"
                          >
                            <UserIcon className="w-3.5 h-3.5" />
                          </button>
                          <img src={currentUser.avatarUrl} className="w-16 h-16 rounded-full object-cover border-4 border-[#ff0084]/20 shadow-md" referrerPolicy="no-referrer" />
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 mt-2.5">{currentUser.name}</h4>
                          <span className="text-[10px] text-[#4a75a0] dark:text-sky-300 font-mono font-bold mt-0.5">{currentUser.username}</span>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-2 max-w-[200px] leading-relaxed italic">
                            &quot;Compartilhando vibrações no Rush oficial de comunidades com persistência robusta.&quot;
                          </p>
                        </div>

                        {/* Interactive counters */}
                        <div className="grid grid-cols-2 gap-3.5">
                          <div className="bg-[#eef4fc]/60 dark:bg-zinc-900/50 p-3 rounded-2xl border border-[#4a75a0]/15 dark:border-zinc-850 flex flex-col items-center cursor-pointer hover:bg-zinc-200/50 dark:hover:bg-zinc-900 transition" onClick={() => setProfileActiveTab('profile-bubbles')}>
                            <span className="text-xl font-black text-[#ff0084]">{currentUser.joinedBubbles.length}</span>
                            <span className="text-[9px] font-bold text-zinc-500 uppercase mt-1">Bolhas Unidas</span>
                          </div>
                          <div className="bg-[#eef4fc]/60 dark:bg-zinc-900/50 p-3 rounded-2xl border border-[#4a75a0]/15 dark:border-zinc-850 flex flex-col items-center cursor-pointer hover:bg-zinc-200/50 dark:hover:bg-zinc-900 transition" onClick={() => setProfileActiveTab('profile-posts')}>
                            <span className="text-xl font-black text-[#ff0084]">{posts.filter(p => p.authorId === currentUser.uid).length}</span>
                            <span className="text-[9px] font-bold text-zinc-500 uppercase mt-1">Publicações</span>
                          </div>
                        </div>

                        {/* Subtab selection for User History & Saved contents */}
                        <div className="flex border-b border-zinc-200 dark:border-zinc-800/80 text-xs font-bold leading-normal gap-1.5 pt-1.5">
                          <button 
                            id="profile-tab-posts"
                            onClick={() => setProfileActiveTab('profile-posts')}
                            className={`flex-1 pb-2 border-b-2 text-center transition cursor-pointer text-[10px] ${profileActiveTab === 'profile-posts' ? 'border-[#ff0084] text-[#ff0084]' : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'}`}
                          >
                            Meus Posts
                          </button>
                          <button 
                            id="profile-tab-vibes"
                            onClick={() => setProfileActiveTab('profile-vibes')}
                            className={`flex-1 pb-2 border-b-2 text-center transition cursor-pointer text-[10px] ${profileActiveTab === 'profile-vibes' ? 'border-[#ff0084] text-[#ff0084]' : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'}`}
                          >
                            Vibes
                          </button>
                          <button 
                            id="profile-tab-bubbles"
                            onClick={() => setProfileActiveTab('profile-bubbles')}
                            className={`flex-1 pb-2 border-b-2 text-center transition cursor-pointer text-[10px] ${profileActiveTab === 'profile-bubbles' ? 'border-[#ff0084] text-[#ff0084]' : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'}`}
                          >
                            Comunidades
                          </button>
                          <button 
                            id="profile-tab-saved"
                            onClick={() => setProfileActiveTab('profile-saved')}
                            className={`flex-1 pb-2 border-b-2 text-center transition cursor-pointer text-[10px] ${profileActiveTab === 'profile-saved' ? 'border-[#ff0084] text-[#ff0084]' : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'}`}
                            title="Ver Fotos/Vídeos Salvos"
                          >
                            Salvos 💾
                          </button>
                        </div>

                        {/* Rendering corresponding active dynamic history/archives */}
                        <div className="bg-white/50 dark:bg-zinc-950/20 p-1.5 rounded-2xl min-h-[140px]">
                          {profileActiveTab === 'profile-posts' && (
                            <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto custom-scrollbar">
                              {posts.filter(p => p.authorId === currentUser.uid).length === 0 ? (
                                <div className="text-center py-8 font-mono text-[10px] text-zinc-400 dark:text-zinc-650">Nenhum post publicado no seu mural ainda.</div>
                              ) : (
                                posts.filter(p => p.authorId === currentUser.uid).map(post => (
                                  <div key={post.id} className="bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-850 p-3 rounded-2xl flex flex-col gap-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[9px] font-black font-mono text-zinc-500 uppercase">{post.bubbleName}</span>
                                      <span className="text-[8px] text-zinc-400 font-mono">{new Date(post.createdAt).toLocaleDateString([], {day:'2-digit', month:'2-digit'})}</span>
                                    </div>
                                    <p className="text-[11px] line-clamp-3 text-zinc-800 dark:text-zinc-200 leading-normal">{post.content}</p>
                                    {post.imageUrl && (
                                      <img src={post.imageUrl} className="w-full h-18 object-cover rounded-xl border border-zinc-200 dark:border-zinc-800 mt-0.5" alt="Media" referrerPolicy="no-referrer" />
                                    )}
                                    <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-zinc-200/40 dark:border-zinc-800/60 text-[9px] font-bold text-pink-500">
                                      <span>{post.likesCount} claps • {post.commentsCount} comentários</span>
                                      <button onClick={() => setActivePostComments(post)} className="text-[8px] bg-pink-500/10 hover:bg-pink-500/20 px-2.5 py-0.5 rounded-full font-mono transition">Ver/Comentar</button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}

                          {profileActiveTab === 'profile-vibes' && (
                            <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                              {moments.filter(m => m.authorId === currentUser.uid).length === 0 ? (
                                <div className="col-span-2 text-center py-8 font-mono text-[10px] text-zinc-400 dark:text-zinc-650">Nenhuma Vibe publicada por você ainda.</div>
                              ) : (
                                moments.filter(m => m.authorId === currentUser.uid).map(moment => (
                                  <div key={moment.id} className="bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-250 dark:border-zinc-850 rounded-2xl overflow-hidden relative group aspect-square flex flex-col justify-end p-2">
                                    {moment.mediaType === 'video' ? (
                                      <video src={moment.imageUrl} className="absolute inset-0 w-full h-full object-cover" muted playsInline loop />
                                    ) : (
                                      <img src={moment.imageUrl} className="absolute inset-0 w-full h-full object-cover animate-fade-in" alt="My Vibe" referrerPolicy="no-referrer" />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                                    <div className="relative flex flex-col select-none text-white p-1">
                                      <span className="text-[9px] font-bold truncate">{moment.caption || 'Sem legenda'}</span>
                                      <span className="text-[7.5px] opacity-75 font-mono">{moment.likesCount} curtidas</span>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}

                          {profileActiveTab === 'profile-bubbles' && (
                            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                              {bubbles.filter(b => currentUser.joinedBubbles.includes(b.id)).length === 0 ? (
                                <div className="text-center py-8 font-mono text-[10px] text-zinc-400 dark:text-zinc-650">Você não participa de nenhuma Bolha ainda.</div>
                              ) : (
                                bubbles.filter(b => currentUser.joinedBubbles.includes(b.id)).map(bubble => (
                                  <div 
                                    key={bubble.id} 
                                    onClick={() => {
                                      setOpenCommunity(bubble);
                                      setMobileTab('bubbles'); // Also make sure it's on the bubbles screen wrapper
                                    }}
                                    className="bg-zinc-100/50 dark:bg-zinc-900/40 hover:bg-zinc-200/50 dark:hover:bg-zinc-900/60 p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-850 flex items-center justify-between cursor-pointer transition"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className="w-7 h-7 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center">
                                        {renderBubbleIcon(bubble.icon)}
                                      </div>
                                      <div className="flex flex-col text-left">
                                        <span className="text-[11px] font-bold text-zinc-900 dark:text-zinc-50">{bubble.name}</span>
                                        <span className="text-[8px] text-zinc-500 font-mono">{bubble.memberCount} membros</span>
                                      </div>
                                    </div>
                                    <span className="text-[8px] bg-pink-500 text-white font-bold font-mono px-2 py-0.5 rounded-full select-none">Ver Mural ➜</span>
                                  </div>
                                ))
                              )}
                            </div>
                          )}

                          {profileActiveTab === 'profile-saved' && (
                            <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto custom-scrollbar">
                              {posts.filter(p => rushService.isPostSaved(p.id, currentUser.uid)).length === 0 ? (
                                <div className="text-center py-8 flex flex-col gap-1 items-center justify-center">
                                  <span className="text-[10px] text-zinc-450 dark:text-zinc-550 font-mono">Nenhum item ou mídia salva.</span>
                                  <p className="text-[8px] text-zinc-400 max-w-[150px] leading-relaxed">Pressione o marcador de favoritos em posts para guardá-los com segurança.</p>
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 gap-2">
                                  {posts.filter(p => rushService.isPostSaved(p.id, currentUser.uid)).map(post => (
                                    <div 
                                      key={post.id} 
                                      className="bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-850 rounded-2xl overflow-hidden relative group flex flex-col hover:border-pink-550 transition cursor-pointer"
                                      title="Clique para Ver/Comentar"
                                      onClick={() => setActivePostComments(post)}
                                    >
                                      {post.imageUrl ? (
                                        <div className="h-20 w-full relative">
                                          <img src={post.imageUrl} className="w-full h-full object-cover" alt="Saved visual media" referrerPolicy="no-referrer" />
                                          <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[7.5px] font-mono px-1.5 py-0.5 rounded font-bold">Foto/Vídeo 📸</span>
                                        </div>
                                      ) : (
                                        <div className="h-20 w-full bg-zinc-200/80 dark:bg-zinc-800/80 flex items-center justify-center p-2 text-center text-zinc-500 dark:text-zinc-400 leading-normal">
                                          <span className="text-[9px] italic line-clamp-3 leading-normal">{post.content}</span>
                                        </div>
                                      )}
                                      <div className="p-2 flex flex-col gap-0.5 bg-zinc-50 dark:bg-zinc-900/50">
                                        <span className="text-[8px] font-black text-pink-500 uppercase truncate leading-none">{post.bubbleName}</span>
                                        <span className="text-[9px] font-bold text-zinc-900 dark:text-zinc-50 truncate">{post.authorName}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Sign out buttons */}
                        <div className="flex flex-col gap-2 mt-1">
                          <div className="bg-zinc-100 dark:bg-zinc-900 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[10px] flex flex-col gap-1 text-zinc-400">
                            <div className="flex items-center justify-between">
                              <span>Token ID:</span>
                              <span className="font-mono">{currentUser.uid.substring(0, 12)}...</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span>Provedor:</span>
                              <span className="font-bold text-pink-500 uppercase">{currentUser.provider}</span>
                            </div>
                          </div>
                          <button 
                            id="mobile-logout"
                            onClick={handleLogout}
                            className="h-10 border border-zinc-200 dark:border-zinc-800 hover:bg-red-500/10 hover:text-red-400 rounded-2xl text-[11px] font-bold uppercase tracking-wider font-mono cursor-pointer transition text-zinc-650 dark:text-zinc-400"
                          >
                            Sair do Rush
                          </button>
                        </div>
                      </motion.div>
                    )}
                      </AnimatePresence>
                    )}

                  </div>

                  {/* Ergonomic Tab Bar under single screen Viewport - Styled like Instagram */}
                  {/* Ergonomic Tab Bar under single screen Viewport - Styled like Orkut Moderno */}
                  <div className="h-16 border-t-2 border-[#ff0084]/20 bg-gradient-to-r from-[#e1ecfd] via-[#f2f7ff] to-[#e1ecfd] dark:from-zinc-900 dark:via-zinc-850 dark:to-zinc-900 flex items-center justify-around pb-safe pb-1 pt-1 z-40 select-none shadow-[0_-4px_16px_rgba(74,117,160,0.08)]">
                    <button 
                      id="tab-btn-mural"
                      onClick={() => setMobileTab('mural')}
                      className={`flex-1 h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition ${mobileTab === 'mural' ? 'text-[#ff0084] font-extrabold scale-102' : 'text-[#4a75a0] dark:text-zinc-400 hover:text-[#ff0084]'}`}
                    >
                      <Layers className="w-5 h-5" />
                      <span className="text-[9px] tracking-tight">Mural</span>
                    </button>
                    <button 
                      id="tab-btn-moments"
                      onClick={() => setMobileTab('moments')}
                      className={`flex-1 h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition ${mobileTab === 'moments' ? 'text-[#ff0084] font-extrabold scale-102' : 'text-[#4a75a0] dark:text-zinc-400 hover:text-[#ff0084]'}`}
                    >
                      <Camera className="w-5 h-5" />
                      <span className="text-[9px] tracking-tight">Vibe</span>
                    </button>
                    <button 
                      id="tab-btn-bubbles"
                      onClick={() => setMobileTab('bubbles')}
                      className={`flex-1 h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition ${mobileTab === 'bubbles' ? 'text-[#ff0084] font-extrabold scale-102' : 'text-[#4a75a0] dark:text-zinc-400 hover:text-[#ff0084]'}`}
                    >
                      <Users className="w-5 h-5" />
                      <span className="text-[9px] tracking-tight">Bolhas</span>
                    </button>
                    <button 
                      id="tab-btn-conversas"
                      onClick={() => setMobileTab('conversas')}
                      className={`flex-1 h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition ${mobileTab === 'conversas' ? 'text-[#ff0084] font-extrabold scale-102' : 'text-[#4a75a0] dark:text-zinc-400 hover:text-[#ff0084]'}`}
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-[9px] tracking-tight">Mensagens</span>
                    </button>
                    <button 
                      id="tab-btn-perfil"
                      onClick={() => setMobileTab('perfil')}
                      className={`flex-1 h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition ${mobileTab === 'perfil' ? 'text-[#ff0084] font-extrabold scale-102' : 'text-[#4a75a0] dark:text-zinc-400 hover:text-[#ff0084]'}`}
                    >
                      <UserIcon className="w-5 h-5" />
                      <span className="text-[9px] tracking-tight">Perfil</span>
                    </button>
                  </div>

                  {/* Bottom sheet overlays inside single-phone block */}
                  <AnimatePresence>
                    {showCreatePost && (
                      <CreatePostModal 
                        currentUser={currentUser}
                        bubbles={bubbles}
                        onClose={() => setShowCreatePost(false)}
                        onPostCreated={() => {
                          refreshPosts();
                          showNotice('Seu post foi ao ar! 🚀');
                        }}
                      />
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {showCreateBubble && (
                      <CreateBubbleModal 
                        currentUser={currentUser}
                        onClose={() => setShowCreateBubble(false)}
                        onBubbleCreated={(newB) => {
                          loadData();
                          setOpenCommunity(newB);
                          showNotice(`Sua bolha "${newB.name}" foi criada e você já participa! 🌟`);
                        }}
                      />
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {activePostComments && (
                      <CommentsDrawer 
                        post={activePostComments}
                        currentUser={currentUser}
                        onClose={() => setActivePostComments(null)}
                        onCommentAdded={refreshPosts}
                      />
                    )}
                  </AnimatePresence>

                   <AnimatePresence>
                    {showEditProfile && (
                      <EditProfileModal 
                        currentUser={currentUser}
                        onClose={() => setShowEditProfile(false)}
                        onProfileUpdated={(updatedUser) => {
                          setCurrentUser(updatedUser);
                          loadData();
                          showNotice('Perfil atualizado com sucesso! ✨');
                        }}
                      />
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {showGlobalSearch && (
                      <GlobalSearchModal 
                        currentUser={currentUser}
                        bubbles={bubbles}
                        posts={posts}
                        moments={moments}
                        onClose={() => setShowGlobalSearch(false)}
                        onOpenCommunity={(b) => {
                          setOpenCommunity(b);
                          setShowGlobalSearch(false);
                        }}
                        onOpenComments={(p) => {
                          setActivePostComments(p);
                          setShowGlobalSearch(false);
                        }}
                        onSelectUserToChat={(userId) => {
                          setChatTargetUserId(userId);
                          setMobileTab('conversas');
                          setDesktopView('chat');
                          setShowGlobalSearch(false);
                          showNotice('Conversa aberta nas Mensagens! 💬');
                        }}
                      />
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {showNotifications && (
                      <NotificationsPanel 
                        currentUser={currentUser}
                        onClose={() => setShowNotifications(false)}
                        onNotificationsUpdated={() => {
                          loadData();
                        }}
                        onOpenPost={(postId) => {
                          const foundPost = posts.find(p => p.id === postId);
                          if (foundPost) {
                            setActivePostComments(foundPost);
                          }
                          setShowNotifications(false);
                        }}
                      />
                    )}
                  </AnimatePresence>

                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

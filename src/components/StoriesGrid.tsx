import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Sparkles, Image, Check, Play, X, Upload, Trash2, Film, ChevronUp, ChevronDown } from 'lucide-react';
import { Moment, User } from '../types';
import { rushService } from '../firebase';

interface StoriesGridProps {
  moments: Moment[];
  currentUser: User;
  onMomentAdded: () => void;
}

const TEMPLATE_MOMENT_IMAGES = [
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=80'
];

const TRENDING_HASHTAGS = [
  { tag: '#Rush2026', category: 'Surgindo no Mundo', posts: '42.1k claps' },
  { tag: '#SynthWaveVibe', category: 'Na Comunidade Música', posts: '15.8k claps' },
  { tag: '#CleanCode', category: 'Na Comunidade Tech', posts: '8.3k claps' },
  { tag: '#SunsetAesthetics', category: 'Na Comunidade Fotografia', posts: '12.4k claps' },
  { tag: '#NextGenGaming', category: 'Na Comunidade Games', posts: '22.1k claps' },
  { tag: '#RetroEstilo', category: 'Surgindo no Mundo', posts: '6.9k claps' }
];

export default function StoriesGrid({ moments, currentUser, onMomentAdded }: StoriesGridProps) {
  const [showAddStory, setShowAddStory] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedImg, setSelectedImg] = useState(TEMPLATE_MOMENT_IMAGES[0]);
  const [customUrl, setCustomUrl] = useState('');
  const [selectedMoment, setSelectedMoment] = useState<Moment | null>(null);
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [tempCaption, setTempCaption] = useState('');

  // Index based navigation logic for vertical swiping "Passar pra baixo" like Hello Network
  const currentIndex = selectedMoment ? moments.findIndex(m => m.id === selectedMoment.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < moments.length - 1;

  const handlePrevMoment = () => {
    if (hasPrev) {
      const prevMom = moments[currentIndex - 1];
      setSelectedMoment(prevMom);
      setTempCaption(prevMom.caption || '');
      setIsEditingCaption(false);
    }
  };

  const handleNextMoment = () => {
    if (hasNext) {
      const nextMom = moments[currentIndex + 1];
      setSelectedMoment(nextMom);
      setTempCaption(nextMom.caption || '');
      setIsEditingCaption(false);
    } else {
      setSelectedMoment(null);
    }
  };

  const touchStartY = useRef(0);
  const touchEndY = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.targetTouches[0].clientY;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchEnd = () => {
    const diffY = touchStartY.current - touchEndY.current;
    if (diffY > 45) { // Swiped UP (moving down) -> next story
      handleNextMoment();
    } else if (diffY < -45) { // Swiped DOWN -> previous story
      handlePrevMoment();
    }
  };

  // Device file upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [previewType, setPreviewType] = useState<'image' | 'video' | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setIsReadingFile(true);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreviewUrl(result);
      if (file.type.startsWith('video/')) {
        setPreviewType('video');
      } else {
        setPreviewType('image');
      }
      setIsReadingFile(false);
    };
    reader.readAsDataURL(file);
    
    // Clear other paths
    setSelectedImg('');
    setCustomUrl('');
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setPreviewType(null);
    setSelectedImg(TEMPLATE_MOMENT_IMAGES[0]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalUrl = '';
    let finalMediaType: 'image' | 'video' = 'image';

    if (previewUrl && selectedFile) {
      finalUrl = previewUrl;
      finalMediaType = previewType === 'video' ? 'video' : 'image';
    } else {
      finalUrl = customUrl ? customUrl : selectedImg;
      const isVideoUrl = customUrl && (
        customUrl.endsWith('.mp4') || 
        customUrl.endsWith('.webm') || 
        customUrl.endsWith('.mov') || 
        customUrl.includes('mp4')
      );
      finalMediaType = isVideoUrl ? 'video' : 'image';
    }

    rushService.addMoment(
      currentUser,
      finalUrl,
      caption || undefined,
      finalMediaType
    );
    
    // Reset state
    setCaption('');
    setCustomUrl('');
    setSelectedFile(null);
    setPreviewUrl('');
    setPreviewType(null);
    setShowAddStory(false);
    onMomentAdded();
  };

  return (
    <div id="stories-grid-widget" className="flex flex-col gap-3">
      
      {/* Title Header Section */}
      <div className="flex flex-col gap-1 px-1">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black dark:text-zinc-50 flex items-center gap-1.5 font-mono uppercase tracking-tight text-pink-500">
            <Sparkles className="w-4 h-4 text-pink-400" />
            Vibes do Momento
          </h4>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase">{moments.length} vibes</span>
        </div>
        <p className="text-[10px] text-zinc-400 leading-snug">Visualise ou crie pílulas dinâmicas e confira as Vibes do momento abaixo.</p>
      </div>

      {/* Assuntos do Momento no Mundo & Comunidades section */}
      <div className="bg-zinc-100/60 dark:bg-zinc-900/40 border border-zinc-200/60 dark:border-zinc-800 rounded-[28px] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black font-mono tracking-wider text-pink-500 uppercase flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-pulse"></span>
            Assuntos do Momento (No Mundo & Comunidades)
          </span>
          <span className="text-[8px] bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono px-2 py-0.5 rounded">Trending Vibes</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {TRENDING_HASHTAGS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCaption(prev => prev ? prev + ' ' + item.tag : item.tag);
                // Informative prompt
                const alertText = `Hashtag ${item.tag} copiada! Preenchendo legenda da nova Vibe.`;
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(item.tag);
                }
              }}
              className="text-left bg-white dark:bg-zinc-950 p-2 text-xs rounded-2xl border border-zinc-150 dark:border-zinc-900 hover:border-pink-500/40 transition flex flex-col gap-0.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              title="Clique para adicionar à sua legenda!"
            >
              <span className="text-[10px] font-extrabold text-pink-500 truncate">{item.tag}</span>
              <div className="flex items-center justify-between text-[7.5px] font-mono text-zinc-450 dark:text-zinc-500">
                <span>{item.category}</span>
                <span>{item.posts}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Grid Layout conforming beautifully to uploaded reference */}
      <div className="grid grid-cols-2 gap-3.5">
        
        {/* FIRST CARD: THE VIBRANT PINK "+ CREATE" BUTTON STORY CARD */}
        <div 
          id="btn-trigger-story-box"
          onClick={() => setShowAddStory(true)}
          className="h-44 bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 rounded-[30px] p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:opacity-95 active:scale-97 transition relative overflow-hidden select-none shadow-sm shadow-pink-100 dark:shadow-none"
        >
          {/* Subtle circle overlay aesthetics */}
          <div className="absolute top-[-20px] right-[-20px] w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
          
          {/* Dynamic Plus Circle element */}
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-md mb-2.5">
            <Plus className="w-6 h-6 text-pink-500 stroke-[3]" />
          </div>

          <span className="text-white text-xs font-black uppercase tracking-widest font-mono">POSTAR VIBE</span>
          <span className="text-pink-100 text-[9px] font-medium leading-relaxed mt-1 max-w-[120px]">Publique a sua Vibe diária</span>
        </div>

        {/* Mapped Moments cards list representation */}
        {moments.map(m => {
          const isVideo = m.mediaType === 'video';
          return (
            <div 
              key={m.id}
              onClick={() => {
                setSelectedMoment(m);
                setTempCaption(m.caption || '');
                setIsEditingCaption(false);
              }}
              className="h-44 bg-zinc-150 dark:bg-zinc-900 rounded-[30px] relative overflow-hidden border border-zinc-200 dark:border-zinc-800 flex flex-col justify-end group shadow-xs cursor-pointer hover:shadow-md transition"
            >
              {/* Main moment background picture or video */}
              {isVideo ? (
                <video 
                  src={m.imageUrl} 
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <img 
                  src={m.imageUrl} 
                  alt={m.authorName} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              )}

              {/* Muted video tag indicator on card */}
              {isVideo && (
                <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md p-1.5 rounded-full z-20 text-white flex items-center justify-center scale-90">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </div>
              )}

              {/* Dark glassmorphic gradient overlay on bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 pointer-events-none"></div>

              {/* Content info wrapper */}
              <div className="relative z-20 p-3.5 flex flex-col gap-1 text-white">
                {/* Creator details and avatar */}
                <div className="flex items-center gap-1.5">
                  <img 
                    src={m.authorAvatar} 
                    alt={m.authorName} 
                    className="w-5.5 h-5.5 rounded-full object-cover border border-white/40"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[10px] font-bold text-white tracking-tight leading-none drop-shadow-sm truncate">{m.authorName}</span>
                </div>
                
                {/* Optional caption line */}
                {m.caption && (
                  <p className="text-[9px] text-zinc-150 truncate leading-relaxed font-mono italic opacity-90 drop-shadow-sm mt-0.5">
                    &quot;{m.caption}&quot;
                  </p>
                )}
              </div>
            </div>
          );
        })}

      </div>

      {/* POPUP MODAL ENABLING ADD STORY CARD FORM INLINE - FULL SCREEN AS REQUESTED */}
      {showAddStory && (
        <div 
          id="add-story-popup" 
          className="absolute inset-0 z-[50] bg-zinc-50 dark:bg-zinc-950 p-6 flex flex-col gap-4 animate-fade-in text-slate-800 dark:text-zinc-100 overflow-y-auto custom-scrollbar"
        >
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200/65 dark:border-zinc-900/80">
            <span className="text-sm font-black font-mono text-pink-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4.5 h-4.5 text-pink-400" />
              Nova Vibe do Momento
            </span>
            <button 
              type="button" 
              onClick={() => {
                handleClearFile();
                setShowAddStory(false);
              }}
              className="text-xs text-zinc-455 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 uppercase font-mono font-black border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-xl transition"
            >
              Cancelar
            </button>
          </div>

          <form onSubmit={handleCreateStory} className="flex flex-col gap-3">
            
            {/* Caption info */}
            <input 
              id="story-caption"
              type="text"
              placeholder="Adicione um título/vibe do momento..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full h-9 px-3 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-800 dark:text-zinc-150 focus:outline-none"
            />

            {/* DEVICE UPLOAD MODULE - HIGH POLISH */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[9px] uppercase tracking-widest font-mono text-zinc-400">Inserir do seu Dispositivo</span>
              
              {!previewUrl ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-zinc-300 dark:border-zinc-800 hover:border-pink-500 dark:hover:border-pink-500/50 bg-zinc-100/30 dark:bg-zinc-950/40 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center select-none"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,video/*"
                    className="hidden"
                  />
                  
                  {isReadingFile ? (
                    <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                      <div className="w-4 h-4 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-[10px] font-mono leading-none">Lendo arquivo...</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-1">
                        <Upload className="w-5 h-5 text-pink-500" />
                        <Film className="w-5 h-5 text-purple-500" />
                      </div>
                      <p className="text-[10px] font-semibold text-zinc-650 dark:text-zinc-400">Clique para enviar Foto ou Vídeo</p>
                      <span className="text-[8px] text-zinc-450 dark:text-zinc-500 font-mono">Vídeos, GIFs, Câmera ou Fotos locais</span>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-950 p-2 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-12 bg-black rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                      {previewType === 'video' ? (
                        <video src={previewUrl} className="w-full h-full object-cover" muted playsInline />
                      ) : (
                        <img src={previewUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      )}
                    </div>
                    
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200 truncate max-w-[140px]">
                        {selectedFile?.name || 'Mídia carregada'}
                      </span>
                      <span className="text-[8px] text-pink-500 uppercase font-mono font-black tracking-wider">
                        {previewType === 'video' ? '🎬 Vídeo Gravado' : '📸 Foto Escolhida'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleClearFile}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition"
                    title="Remover mídia"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Alternativos template selector (hidden if custom file is previewed to keep UI simple) */}
            {!previewUrl && (
              <>
                {/* Template Images Grid selection */}
                <div className="flex flex-col gap-1.5 mt-0.5">
                  <span className="text-[9px] uppercase tracking-widest font-mono text-zinc-400">Ou escolha uma foto de amostra</span>
                  <div className="flex gap-2">
                    {TEMPLATE_MOMENT_IMAGES.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedImg(img);
                          setCustomUrl('');
                        }}
                        className={`relative w-12 h-12 rounded-lg overflow-hidden border transition ${
                          selectedImg === img ? 'border-pink-500 scale-102 ring-2 ring-pink-500/20' : 'border-transparent'
                        }`}
                      >
                        <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        {selectedImg === img && (
                          <div className="absolute inset-0 bg-pink-500/10 flex items-center justify-center">
                            <Check className="w-4 h-4 text-pink-500 drop-shadow-sm stroke-[3]" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extra manual input link */}
                <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <Image className="w-4 h-4 text-zinc-500 shrink-0" />
                  <input 
                    id="story-custom-url"
                    type="url"
                    placeholder="Ou cole uma URL externa para a foto..."
                    value={customUrl}
                    onChange={(e) => {
                      setCustomUrl(e.target.value);
                      setSelectedImg('');
                    }}
                    className="w-full bg-transparent text-[10px] text-zinc-800 dark:text-zinc-200 placeholder-zinc-500 focus:outline-none mt-0.5"
                  />
                </div>
              </>
            )}

            {/* Submit quick story button */}
            <button 
              id="story-submit-btn"
              type="submit"
              className="w-full h-9 bg-pink-500 hover:bg-pink-600 font-bold rounded-xl text-xs text-white cursor-pointer transition text-center mt-1"
            >
              Publicar Momento
            </button>
          </form>
        </div>
      )}

      {/* Full screen interactive Story / Moment player popup overlay */}
      <AnimatePresence>
        {selectedMoment && (
          <div 
            id="moment-viewer-overlay"
            className="fixed inset-0 bg-black/95 backdrop-blur-md z-[60] flex flex-col justify-center items-center p-4 selection:bg-pink-500/30 select-none"
            onClick={() => setSelectedMoment(null)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div 
              className="relative max-w-sm w-full aspect-[9/16] bg-zinc-950 rounded-[40px] overflow-hidden border border-zinc-800/80 flex flex-col justify-between shadow-2xl animate-scale-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Vertical story pager button controllers on the side (Instagram Reels / Hello Network style) */}
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex flex-col gap-3.5 z-50 select-none">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevMoment();
                  }}
                  disabled={!hasPrev}
                  className={`p-2 rounded-full backdrop-blur-md transition ${
                    hasPrev 
                    ? 'bg-black/60 text-white hover:bg-black/80 hover:scale-105 active:scale-95 cursor-pointer shadow-md' 
                    : 'bg-black/20 text-zinc-650 cursor-not-allowed opacity-20'
                  }`}
                  title="Anterior (Deslizar para baixo)"
                >
                  <ChevronUp className="w-5 h-5 stroke-[2.5]" />
                </button>
                <div className="text-[8.5px] text-pink-400 font-mono font-black text-center select-none leading-none bg-black/60 py-1.5 px-1 rounded-lg border border-white/5">
                  {currentIndex + 1}
                  <div className="h-px bg-zinc-800 my-0.5"></div>
                  {moments.length}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextMoment();
                  }}
                  disabled={!hasNext}
                  className={`p-2 rounded-full backdrop-blur-md transition ${
                    hasNext 
                    ? 'bg-black/60 text-white hover:bg-black/80 hover:scale-105 active:scale-95 cursor-pointer shadow-md animate-bounce' 
                    : 'bg-black/20 text-zinc-650 cursor-not-allowed opacity-20'
                  }`}
                  title="Próximo (Deslizar para cima)"
                >
                  <ChevronDown className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Progress bar simulation on top */}
              <div className="absolute top-4 left-4 right-4 z-40 flex gap-1">
                <div className="h-0.75 flex-grow bg-white/20 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 7, ease: 'linear' }}
                    onAnimationComplete={() => setSelectedMoment(null)}
                    className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full"
                  />
                </div>
              </div>

              {/* Header author info */}
              <div className="absolute top-8 left-4 right-4 z-40 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent p-3 rounded-t-3xl">
                <div className="flex items-center gap-2">
                  <img 
                    src={selectedMoment.authorAvatar} 
                    alt={selectedMoment.authorName} 
                    className="w-8 h-8 rounded-full border border-white/30 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] font-extrabold text-white leading-none tracking-tight">{selectedMoment.authorName}</span>
                    <span className="text-[8px] text-zinc-300 font-mono mt-0.5">
                      {new Date(selectedMoment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedMoment(null)}
                  className="p-1.5 bg-black/20 hover:bg-black/40 hover:scale-105 active:scale-95 rounded-full transition text-white shrink-0 cursor-pointer"
                  title="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Media contents (fills fully screen) */}
              <div className="absolute inset-0 w-full h-full flex items-center justify-center z-10 bg-black">
                {selectedMoment.mediaType === 'video' ? (
                  <video 
                    src={selectedMoment.imageUrl} 
                    autoPlay 
                    loop 
                    muted={false}
                    controls={false}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img 
                    src={selectedMoment.imageUrl} 
                    alt={selectedMoment.authorName} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Bottom Caption layout panel overlay */}
              <div 
                className="absolute bottom-6 left-4 right-4 z-40 bg-zinc-950/75 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-white flex flex-col gap-2 text-left"
                onClick={(e) => e.stopPropagation()}
              >
                {isEditingCaption ? (
                  <div className="flex flex-col gap-2">
                    <input
                      type="text"
                      value={tempCaption}
                      onChange={(e) => setTempCaption(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-[10.5px] text-white focus:outline-none focus:border-pink-500 font-sans"
                      placeholder="Escrever legenda para esta Vibe..."
                      autoFocus
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setIsEditingCaption(false)}
                        className="text-[9px] font-bold px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => {
                          rushService.editMoment(selectedMoment.id, tempCaption.trim());
                          setSelectedMoment({ ...selectedMoment, caption: tempCaption.trim() });
                          setIsEditingCaption(false);
                          onMomentAdded();
                        }}
                        className="text-[9px] font-bold px-2.5 py-1.5 bg-pink-500 hover:bg-pink-600 text-white rounded-md transition cursor-pointer"
                      >
                        Salvar Legenda
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] text-zinc-50 font-sans leading-normal flex-1">
                      {selectedMoment.caption || <span className="opacity-45 italic text-[10px]">Sem legenda</span>}
                    </p>
                    {selectedMoment.authorId === currentUser.uid && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setTempCaption(selectedMoment.caption || '');
                          setIsEditingCaption(true);
                        }}
                        className="text-[9px] uppercase font-bold text-pink-400 hover:text-pink-300 font-mono tracking-tight shrink-0 flex items-center gap-0.5 cursor-pointer ml-1"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

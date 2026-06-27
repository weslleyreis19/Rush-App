import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Image, Sparkles, Smile, HelpCircle } from 'lucide-react';
import { User, Bubble } from '../types';
import { rushService } from '../firebase';

interface CreatePostModalProps {
  currentUser: User;
  bubbles: Bubble[];
  onClose: () => void;
  onPostCreated: () => void;
}

// Preset visual themes associated with each bubble for immediate gorgeous media mockup
const PHOTO_PRESETS = [
  { 
    id: 'pr1', 
    name: 'Sunset 🌅', 
    url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=800&auto=format&fit=crop&q=80' 
  },
  { 
    id: 'pr2', 
    name: 'Lo-Fi Studio 🎹', 
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80' 
  },
  { 
    id: 'pr3', 
    name: 'Neon Terminal 💻', 
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80' 
  },
  { 
    id: 'pr4', 
    name: 'Gamer Setup 🎮', 
    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80' 
  },
  { 
    id: 'pr5', 
    name: 'Vogue Portrait ✨', 
    url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop&q=80' 
  }
];

export default function CreatePostModal({ currentUser, bubbles, onClose, onPostCreated }: CreatePostModalProps) {
  const [content, setContent] = useState('');
  const [selectedBubbleId, setSelectedBubbleId] = useState('geral');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [customImage, setCustomImage] = useState('');
  const [showPresets, setShowPresets] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const targetBubble = bubbles.find(b => b.id === selectedBubbleId);
    const bubbleName = targetBubble ? targetBubble.name : 'Geral 🌍';
    const finalImage = customImage ? customImage : selectedImage;

    rushService.addPost(
      selectedBubbleId,
      bubbleName,
      currentUser,
      content,
      finalImage || undefined
    );

    onPostCreated();
    onClose();
  };

  return (
    <div id="create-post-modal-backdrop" className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end">
      
      {/* Container holding the responsive slide-up input form */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22 }}
        className="w-full bg-white dark:bg-zinc-950 rounded-t-[40px] px-6 pb-6 pt-5 flex flex-col max-h-[82%] overflow-y-auto border-t border-zinc-200 dark:border-zinc-900"
      >
        
        {/* Modal Notch/Handle for visual indicator */}
        <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-800 rounded-full mx-auto mb-4 pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-150">Compartilhar no Mural</h3>
          <button 
            id="close-modal-btn"
            onClick={onClose}
            className="p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full cursor-pointer transition text-zinc-600 dark:text-zinc-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Create Post Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Select Target Bubble Community */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Selecione a Bolha</label>
            <select 
              id="select-post-bubble"
              value={selectedBubbleId}
              onChange={(e) => setSelectedBubbleId(e.target.value)}
              className="w-full h-11 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-pink-500 text-zinc-700 dark:text-zinc-300"
            >
              <option value="geral">Geral 🌍</option>
              {bubbles.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Post Text Area */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">O que está acontecendo?</label>
            <textarea 
              id="textarea-post-content"
              placeholder="Invoque vibrações de positividade... Envie ideias para a comunidade!"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1500}
              className="w-full h-24 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none focus:ring-0 text-xs rounded-2xl resize-none text-zinc-800 dark:text-zinc-150"
              required
            ></textarea>
          </div>

          {/* Quick preset or custom image attachment */}
          <div className="flex flex-col gap-2 bg-zinc-50 dark:bg-zinc-900/60 p-3 rounded-2xl border border-zinc-150 dark:border-zinc-850">
            <div className="flex items-center justify-between">
              <button 
                id="toggle-presets-btn"
                type="button" 
                onClick={() => setShowPresets(!showPresets)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-pink-500 font-mono focus:outline-none"
              >
                <Image className="w-4 h-4 text-pink-400" />
                <span>{selectedImage ? 'Alterar Imagem' : 'Anexar Imagem Estética'}</span>
              </button>
              {selectedImage && (
                <button 
                  type="button" 
                  onClick={() => setSelectedImage(null)}
                  className="text-[10px] font-semibold text-zinc-500 hover:text-zinc-700"
                >
                  Remover
                </button>
              )}
            </div>

            {/* Carousel list of preloaded Unsplash templates */}
            {showPresets && (
              <div className="flex gap-2 overflow-x-auto pt-2 pb-1 custom-scrollbar">
                {PHOTO_PRESETS.map(pr => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => {
                      setSelectedImage(pr.url);
                      setCustomImage('');
                    }}
                    className={`shrink-0 p-1.5 border rounded-xl flex flex-col items-center gap-1 transition ${
                      selectedImage === pr.url 
                        ? 'border-pink-500 bg-pink-100/50 dark:bg-pink-900/10' 
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950'
                    }`}
                  >
                    <img 
                      src={pr.url} 
                      alt={pr.name} 
                      className="w-14 h-10 object-cover rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-[9px] font-mono text-zinc-600 dark:text-zinc-400">{pr.name}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Alternatively type a Custom image link */}
            <input 
              id="custom-image-url"
              type="url"
              placeholder="Ou cole uma URL customizada de imagem..."
              value={customImage}
              onChange={(e) => {
                setCustomImage(e.target.value);
                setSelectedImage(null);
              }}
              className="w-full h-8 px-3.5 bg-white dark:bg-zinc-950 text-[10px] rounded-lg border border-zinc-200 dark:border-zinc-800 placeholder-zinc-400 mt-2 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>

          {/* Display attached image thumbnail preview */}
          {(selectedImage || customImage) && (
            <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100">
              <img 
                src={customImage || selectedImage || ''} 
                alt="Preview" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                <span className="bg-zinc-950 text-white text-[8px] font-medium uppercase px-2 py-0.5 rounded-full font-mono">Pronto</span>
              </div>
            </div>
          )}

          {/* Submit & Cancel Action Block */}
          <div className="flex flex-col gap-2 mt-1">
            <button 
              id="publish-btn"
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:opacity-95 text-white rounded-3xl font-bold text-xs tracking-wide shadow-md cursor-pointer transition active:scale-98 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-pink-200" />
              <span>Publicar no Mural</span>
            </button>
            
            <button 
              id="cancel-post-btn"
              type="button"
              onClick={onClose}
              className="w-full h-11 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 rounded-3xl font-bold text-xs tracking-wide cursor-pointer transition active:scale-98 text-center"
            >
              Cancelar
            </button>
          </div>

        </form>

      </motion.div>
    </div>
  );
}

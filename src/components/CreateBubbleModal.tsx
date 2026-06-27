import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Music, Code, Camera, Gamepad2, Plus, Globe } from 'lucide-react';
import { User, Bubble } from '../types';
import { rushService } from '../firebase';

interface CreateBubbleModalProps {
  currentUser: User;
  onClose: () => void;
  onBubbleCreated: (newBubble: Bubble) => void;
}

const COVER_PRESETS = [
  { id: 'c1', name: 'Música 🎵', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80' },
  { id: 'c2', name: 'Código 💻', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80' },
  { id: 'c3', name: 'Câmera 📸', url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=80' },
  { id: 'c4', name: 'Games 🎮', url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80' },
  { id: 'c5', name: 'Estilo ✨', url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80' },
];

export default function CreateBubbleModal({ currentUser, onClose, onBubbleCreated }: CreateBubbleModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Geral');
  const [selectedIcon, setSelectedIcon] = useState('Sparkles');
  const [selectedCover, setSelectedCover] = useState(COVER_PRESETS[0].url);
  const [customCover, setCustomCover] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    const finalCover = customCover ? customCover : selectedCover;
    const newBubble = rushService.createBubble(
      name,
      description,
      category,
      selectedIcon,
      finalCover,
      currentUser.uid
    );

    // Auto join the creator to their own bubble community
    rushService.joinBubble(newBubble.id, currentUser.uid);

    onBubbleCreated(newBubble);
    onClose();
  };

  const iconsList = [
    { name: 'Sparkles', icon: <Sparkles className="w-4 h-4" />, label: 'Geral' },
    { name: 'Music', icon: <Music className="w-4 h-4" />, label: 'Música' },
    { name: 'Code', icon: <Code className="w-4 h-4" />, label: 'Tech' },
    { name: 'Camera', icon: <Camera className="w-4 h-4" />, label: 'Foto' },
    { name: 'Gamepad2', icon: <Gamepad2 className="w-4 h-4" />, label: 'Jogos' },
  ];

  return (
    <div id="create-bubble-modal-backdrop" className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end">
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22 }}
        className="w-full bg-white dark:bg-zinc-950 rounded-t-[40px] px-6 pb-6 pt-5 flex flex-col max-h-[85%] overflow-y-auto border-t border-zinc-200 dark:border-zinc-900"
      >
        <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-800 rounded-full mx-auto mb-4 pointer-events-none"></div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-150 uppercase tracking-tight">Criar Nova Comunidade</h3>
          <button 
            onClick={onClose}
            className="p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full cursor-pointer transition text-zinc-600 dark:text-zinc-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
          {/* Bubble Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Nome da Comunidade</label>
            <input 
              type="text"
              placeholder="Ex: Amantes do Café ☕, Devs do Brasil 💻"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full h-11 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-pink-500 text-zinc-800 dark:text-zinc-100"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Descrição / Apresentação</label>
            <textarea 
              placeholder="Descreva o propósito da comunidade, regras e o tipo de papos que vão rolar por aqui."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={400}
              className="w-full h-20 p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-pink-500 focus:outline-none focus:ring-0 text-xs rounded-2xl resize-none text-zinc-800 dark:text-zinc-100"
            ></textarea>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Categoria</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-pink-500 text-zinc-700 dark:text-zinc-300"
            >
              <option value="Geral">Geral 🌍</option>
              <option value="Fotografia">Fotografia 📸</option>
              <option value="Música">Música 🎵</option>
              <option value="Tecnologia">Tecnologia 💻</option>
              <option value="Jogos">Jogos 🎮</option>
              <option value="Moda">Moda & Estilo ✨</option>
            </select>
          </div>

          {/* Icon Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Escolha o Ícone</label>
            <div className="flex gap-2.5">
              {iconsList.map(item => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setSelectedIcon(item.name)}
                  className={`flex-1 py-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition ${
                    selectedIcon === item.name
                      ? 'border-pink-500 bg-pink-500/10 text-pink-500'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {item.icon}
                  <span className="text-[8px] font-bold uppercase tracking-wider">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cover Presets */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Imagem de Capa (Predefinida)</label>
            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {COVER_PRESETS.map(cover => (
                <button
                  type="button"
                  key={cover.id}
                  onClick={() => {
                    setSelectedCover(cover.url);
                    setCustomCover('');
                  }}
                  className={`shrink-0 rounded-xl overflow-hidden relative border-2 ${
                    selectedCover === cover.url && !customCover ? 'border-pink-500 scale-102 shadow-md' : 'border-transparent opacity-80'
                  }`}
                >
                  <img src={cover.url} className="w-20 h-12 object-cover" />
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <span className="text-[8px] font-black text-white px-1">{cover.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Cover URL */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-500">Ou use uma URL de Imagem Personalizada</label>
            <input 
              type="url"
              placeholder="https://images.unsplash.com/... (opcional)"
              value={customCover}
              onChange={(e) => setCustomCover(e.target.value)}
              className="w-full h-11 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-pink-500 text-zinc-800 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 bg-pink-500 hover:bg-pink-600 active:scale-98 transition rounded-2xl text-white text-xs font-black uppercase tracking-widest mt-2 cursor-pointer flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Criar Comunidade</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}

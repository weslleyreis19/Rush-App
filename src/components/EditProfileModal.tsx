import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, Upload, Trash2, Check, User, ShieldCheck, KeyRound, Phone, AlignLeft } from 'lucide-react';
import { User as UserType } from '../types';
import { rushService } from '../firebase';

interface EditProfileModalProps {
  currentUser: UserType;
  onClose: () => void;
  onProfileUpdated: (newData: UserType) => void;
}

export default function EditProfileModal({ currentUser, onClose, onProfileUpdated }: EditProfileModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'password'>('profile');
  
  // Profile settings state
  const [name, setName] = useState(currentUser.name);
  const [username, setUsername] = useState(currentUser.username);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl);
  
  // Password settings state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // File upload states
  const [isReading, setIsReading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setAvatarUrl(result);
      setIsReading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleClearAvatar = () => {
    setAvatarUrl('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let finalUsername = username.trim();
    if (finalUsername && !finalUsername.startsWith('@')) {
      finalUsername = '@' + finalUsername;
    }
    if (!finalUsername) {
      finalUsername = '@clapper';
    }

    const updatedUser = rushService.updateAccountSettings(currentUser.uid, {
      name: name.trim(),
      username: finalUsername,
      phone: phone.trim(),
      bio: bio.trim(),
      avatarUrl
    });

    onProfileUpdated(updatedUser);
    onClose();
  };

  const handleSubmitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError('As senhas digitadas não coincidem.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('A nova senha deve possuir pelo menos 6 caracteres.');
      return;
    }

    // Save password
    const updatedUser = rushService.updateAccountSettings(currentUser.uid, {
      name: currentUser.name,
      username: currentUser.username,
      phone: currentUser.phone || '',
      bio: currentUser.bio || '',
      passwordMock: newPassword
    });

    setPasswordSuccess('Senha alterada com sucesso! 🛡️');
    onProfileUpdated(updatedUser);
    
    // Clear fields
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div id="edit-profile-modal-backdrop" className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end">
      {/* Sliding dialog container */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22 }}
        className="w-full bg-white dark:bg-zinc-950 rounded-t-[40px] px-6 pb-6 pt-5 flex flex-col max-h-[90%] overflow-y-auto border-t border-zinc-200 dark:border-zinc-900"
      >
        {/* Drag handle */}
        <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-800 rounded-full mx-auto mb-4 pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] bg-pink-500/15 text-pink-500 px-3 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono self-start">
              Ajustes do Aplicativo
            </span>
            <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-50 mt-1 uppercase font-mono tracking-tight">Preferências & Segurança</h3>
          </div>
          <button 
            id="close-profile-modal-btn"
            onClick={onClose}
            className="p-1.5 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full cursor-pointer transition text-zinc-650 dark:text-zinc-350"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Configuration Segmented Tab bar */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-900 mb-5 p-1 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveSubTab('profile')}
            className={`flex-1 py-2.5 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 ${
              activeSubTab === 'profile'
                ? 'bg-white dark:bg-zinc-900 text-pink-500 shadow-xs border border-zinc-200/40 dark:border-zinc-800/40'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Editar Conta
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('password')}
            className={`flex-1 py-2.5 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 ${
              activeSubTab === 'password'
                ? 'bg-white dark:bg-zinc-900 text-pink-500 shadow-xs border border-zinc-200/40 dark:border-zinc-800/40'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Alterar Senha
          </button>
        </div>

        {/* Dynamic Forms rendered based on active SubTab */}
        <AnimatePresence mode="wait">
          {activeSubTab === 'profile' ? (
            <motion.form
              key="profile-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSubmitProfile}
              className="flex flex-col gap-4 text-left"
            >
              {/* Profile Image Area */}
              <div className="flex flex-col items-center gap-3 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-3xl border border-zinc-200/40 dark:border-zinc-850">
                <div className="relative group">
                  <img 
                    src={avatarUrl} 
                    alt="Preview" 
                    className="w-16 h-16 rounded-full object-cover border-4 border-pink-500/10 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-1.5 bg-pink-500 text-white rounded-full shadow-md hover:bg-pink-600 transition"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                </div>

                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-900 text-[9.5px] font-extrabold uppercase rounded-lg hover:bg-zinc-200 transition text-zinc-700 dark:text-zinc-300 flex items-center gap-1"
                  >
                    <Upload className="w-3 h-3 text-pink-550" /> Upload
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAvatar}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-550 rounded-lg transition"
                    title="Remover foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Display Name Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                  placeholder="Seu nome completo"
                />
              </div>

              {/* Username Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450">Nome de Usuário (@)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-black text-zinc-400">@</span>
                  <input
                    type="text"
                    required
                    value={username.startsWith('@') ? username.substring(1) : username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-10 pl-7 pr-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-mono font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="susan_jacob"
                  />
                </div>
              </div>

              {/* Phone Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-pink-500" /> WhatsApp / Telefone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                  placeholder="+55 (11) 98765-4321"
                />
              </div>

              {/* Bio description Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450 flex items-center gap-1">
                  <AlignLeft className="w-3 h-3 text-pink-500" /> Biografia / Slogan pessoal
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full min-h-[60px] p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-medium text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500 resize-none"
                  placeholder="Conte um pouco sobre as suas vibes ou conquistas..."
                />
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 border border-zinc-200 dark:border-zinc-800 rounded-xl text-[10px] font-mono font-extrabold uppercase tracking-wider text-zinc-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 bg-pink-500 text-white rounded-xl text-[10px] font-mono font-extrabold uppercase tracking-wider hover:bg-pink-600 transition shadow-sm"
                >
                  Confirmar Conta
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="password-form"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSubmitPassword}
              className="flex flex-col gap-4 text-left font-sans"
            >
              {passwordError && (
                <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-2xl text-red-500 text-[10px] font-bold">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 bg-emerald-550/10 border border-emerald-500/25 rounded-2xl text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                  {passwordSuccess}
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450">Senha Atual</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="••••••••"
                  />
                  <KeyRound className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450">Nova Senha</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <KeyRound className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9.5px] uppercase font-mono tracking-wider font-extrabold text-zinc-450">Confirmar Nova Senha</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-10 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <KeyRound className="w-4 h-4 text-zinc-400 absolute right-3.5 top-3" />
                </div>
              </div>

              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-10 border border-zinc-200 dark:border-zinc-800 rounded-xl text-[10px] font-mono font-extrabold uppercase tracking-wider text-zinc-500"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 bg-pink-500 text-white rounded-xl text-[10px] font-mono font-extrabold uppercase tracking-wider hover:bg-pink-600 transition shadow-sm"
                >
                  Alterar Senha
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

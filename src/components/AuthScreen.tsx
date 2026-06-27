import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Chrome, 
  Smartphone, 
  ArrowLeft, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2,
  Mail,
  SmartphoneIcon,
  Lock,
  Calendar,
  User as UserIconLucide
} from 'lucide-react';
import { User } from '../types';
import { rushService } from '../firebase';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [method, setMethod] = useState<'menu' | 'phone' | 'otp' | 'microsoft' | 'google' | 'email_login' | 'email_register'>('menu');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Email form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Microsoft provider mock state for visual input
  const [msEmail, setMsEmail] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  const resetState = () => {
    setMethod('menu');
    setPhoneNumber('');
    setOtpCode('');
    setErrorMessage('');
    setSuccessMsg('');
    setMsEmail('');
    setGoogleEmail('');
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setBirthDate('');
    setRememberMe(false);
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.trim().length < 8) {
      setErrorMessage('Insira um número de celular válido com pelo menos 8 dígitos.');
      return;
    }
    setErrorMessage('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setMethod('otp');
      setSuccessMsg('Código de verificação enviado! Tente "1234" ou "9999" para validar.');
    }, 1000);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode === '1234' || otpCode === '9999' || otpCode.length === 4) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        rushService.loginWithProvider('phone', { phone: phoneNumber })
          .then(user => onLoginSuccess(user))
          .catch(err => setErrorMessage(err.message));
      }, 800);
    } else {
      setErrorMessage('Código de verificação inválido. Use "1234" ou "9999".');
    }
  };

  const handleSocialConnect = (provider: 'google' | 'microsoft', emailStr: string, nameStr: string) => {
    if (!emailStr.trim()) {
      setErrorMessage('Por favor, informe seu email.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      rushService.loginWithProvider(provider, { email: emailStr, name: nameStr })
        .then(user => onLoginSuccess(user))
        .catch(err => setErrorMessage(err.message));
    }, 1200);
  };

  const handleGuestLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      rushService.loginAsGuest()
        .then(user => onLoginSuccess(user));
    }, 600);
  };

  const handleEmailLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Por favor, preencha todos os campos.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      try {
        const loggedUser = rushService.loginWithEmail(email, password);
        setSuccessMsg('Login realizado com sucesso! Inicializando...');
        setTimeout(() => {
          setLoading(false);
          onLoginSuccess(loggedUser);
        }, 800);
      } catch (err: any) {
        setLoading(false);
        setErrorMessage(err.message || 'Erro ao realizar login.');
      }
    }, 1000);
  };

  const handleEmailRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim() || !firstName.trim() || !lastName.trim() || !birthDate) {
      setErrorMessage('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    // Verify age constraint under 18 yrs
    const bDate = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - bDate.getFullYear();
    const m = today.getMonth() - bDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < bDate.getDate())) {
      age--;
    }

    if (age < 18) {
      setErrorMessage('Acesso proibido! O Rush é estritamente proibido para menores de 18 anos.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      try {
        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        const registeredUser = rushService.registerWithEmail(email, password, fullName, birthDate);
        setSuccessMsg('Conta criada com sucesso! Aproveite o Rush.');
        setTimeout(() => {
          setLoading(false);
          onLoginSuccess(registeredUser);
        }, 1200);
      } catch (err: any) {
        setLoading(false);
        setErrorMessage(err.message || 'Erro ao criar conta.');
      }
    }, 1000);
  };

  return (
    <div id="auth-screen-container" className="flex-1 flex flex-col justify-between bg-gradient-to-b from-zinc-950 via-slate-900 to-zinc-950 p-6 relative overflow-hidden select-none">
      
      {/* Visual Ambient Decorative Bubble Rings */}
      <div className="absolute top-[-40px] left-[-30px] w-48 h-48 rounded-full bg-pink-500/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-12 right-[-20px] w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>

      {/* Title Header Section */}
      <div className="flex flex-col items-center pt-10 text-center relative z-20">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 flex items-center justify-center shadow-[0_8px_30px_rgb(244,63,94,0.3)] mb-4"
        >
          {/* Logo Clapping Waves SVG */}
          <span className="text-3xl text-white font-black tracking-tighter">R</span>
        </motion.div>
        
        <h1 className="text-3xl font-black bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 bg-clip-text text-transparent tracking-tight">
          Rush
        </h1>
        <p className="text-xs text-zinc-400 mt-1.5 max-w-[240px]">
          Conecte-se às bolhas e compartilhe vibrações instantâneas.
        </p>
      </div>

      {/* Main Form/Menu Action Box */}
      <div className="flex-1 flex flex-col justify-center my-6 relative z-10">
        {errorMessage && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-3 text-red-400 text-xs flex items-start gap-2 mb-4 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 text-emerald-400 text-xs flex items-start gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
        {/* 1. Main Options Menu */}
        {method === 'menu' && (
          <motion.div 
            key="menu"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2.5"
          >
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1 pl-1">Faça login para continuar:</h2>
            
            <button 
              id="btn-login-email"
              onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('email_login'); }}
              className="w-full h-11 bg-pink-500 hover:bg-pink-600 text-white rounded-2xl flex items-center px-4 gap-3 text-xs font-bold cursor-pointer transition shadow-md shadow-pink-550/10"
            >
              <Mail className="w-4.5 h-4.5" />
              <span>Entrar na sua conta</span>
            </button>

            <button 
              id="btn-register-email"
              onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('email_register'); }}
              className="w-full h-11 bg-zinc-900 hover:bg-zinc-850 text-zinc-200 rounded-2xl flex items-center justify-center text-xs font-semibold cursor-pointer border border-zinc-800 transition shadow-sm"
            >
              <span>Não tem conta? Cadastre-se com E-mail</span>
            </button>

            <div className="relative my-2 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-900"></div>
              </div>
              <span className="relative z-10 px-3 bg-zinc-950 text-[9px] uppercase font-mono tracking-widest text-zinc-500">ou redes sociais</span>
            </div>

            <button 
              id="btn-login-google"
              onClick={() => setMethod('google')}
              className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
            >
              <Chrome className="w-4.5 h-4.5 text-rose-500" />
              <span>Cadastrar com Google</span>
            </button>

            <button 
              id="btn-login-microsoft"
              onClick={() => setMethod('microsoft')}
              className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
            >
              {/* Custom microsoft windows logo icon */}
              <div className="grid grid-cols-2 gap-0.5 w-4 h-4 text-blue-400">
                <div className="bg-orange-500 w-1.5 h-1.5"></div>
                <div className="bg-emerald-500 w-1.5 h-1.5"></div>
                <div className="bg-blue-500 w-1.5 h-1.5"></div>
                <div className="bg-amber-500 w-1.5 h-1.5"></div>
              </div>
              <span>Cadastrar com conta Microsoft</span>
            </button>

            <button 
              id="btn-login-phone"
              onClick={() => setMethod('phone')}
              className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
            >
              <Smartphone className="w-4.5 h-4.5 text-pink-400" />
              <span>Cadastrar com Nº Celular</span>
            </button>

            <div className="relative my-2 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-900"></div>
              </div>
              <span className="relative z-10 px-3 bg-zinc-950 text-[9px] uppercase font-mono tracking-widest text-zinc-500">visitante</span>
            </div>

            <button 
              id="btn-login-guest"
              onClick={handleGuestLogin}
              className="w-full h-9 bg-transparent hover:bg-zinc-900/50 text-zinc-500 hover:text-zinc-300 rounded-2xl flex items-center justify-center text-[11px] font-medium cursor-pointer transition border border-zinc-900"
            >
              Visualizar como Visitante Estrela
            </button>
          </motion.div>
        )}

        {/* E1. Email Login Screen */}
        {method === 'email_login' && (
          <motion.form 
            key="email_login"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleEmailLoginSubmit} 
            className="flex flex-col gap-3.5 text-left"
          >
            <div className="flex flex-col gap-1 mb-2">
              <span className="text-xl font-black text-white pl-1 tracking-tight">Entrar na sua conta</span>
              <div className="flex items-center gap-2 text-zinc-400">
                <button id="btn-back-login" type="button" onClick={resetState} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-zinc-300">Entrar com E-mail</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Endereço de E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input 
                  id="login-email-input"
                  type="email"
                  placeholder="exemplo@lindo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-9 pr-4 bg-zinc-900 border border-zinc-800 rounded-xl text-xs focus:outline-none focus:border-pink-500 text-zinc-100"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Senha de Acesso</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input 
                  id="login-pass-input"
                  type="password"
                  placeholder="Sua senha secreta"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-9 pr-4 bg-zinc-900 border border-zinc-800 rounded-xl text-xs focus:outline-none focus:border-pink-500 text-zinc-100"
                  required
                />
              </div>

              {/* Opção de lembrar dados abaixo da caixa de senha */}
              <div className="flex items-center gap-2 mt-1 px-1 select-none">
                <input 
                  id="remember-me-checkbox"
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded bg-zinc-900 border-zinc-800 text-pink-500 focus:ring-0 cursor-pointer accent-pink-500"
                />
                <label htmlFor="remember-me-checkbox" className="text-[11px] text-zinc-400 hover:text-zinc-300 transition cursor-pointer">
                  Lembrar dados
                </label>
              </div>
            </div>

            <button 
              id="btn-submit-email-login"
              type="submit" 
              disabled={loading}
              className="w-full h-11 bg-pink-500 disabled:bg-zinc-855 text-white rounded-2xl font-bold text-xs transition cursor-pointer hover:bg-pink-600 shadow-md shadow-pink-500/10 flex items-center justify-center mt-1"
            >
              {loading ? 'Acessando conta...' : 'Entrar no aplicativo'}
            </button>

            {/* Divisor "ou entrar com" para redes sociais no login */}
            <div className="relative my-2 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-900"></div>
              </div>
              <span className="relative z-10 px-3 bg-zinc-950 text-[9px] uppercase font-mono tracking-widest text-zinc-500">ou entrar com</span>
            </div>

            {/* Botões sociais e celular abaixo da caixa login e senha */}
            <div className="flex flex-col gap-2">
              <button 
                type="button"
                onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('google'); }}
                className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
              >
                <Chrome className="w-4.5 h-4.5 text-rose-500" />
                <span>Entrar com a conta Google</span>
              </button>

              <button 
                type="button"
                onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('microsoft'); }}
                className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
              >
                <div className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5">
                  <div className="bg-orange-500 w-1.5 h-1.5"></div>
                  <div className="bg-emerald-500 w-1.5 h-1.5"></div>
                  <div className="bg-blue-500 w-1.5 h-1.5"></div>
                  <div className="bg-amber-500 w-1.5 h-1.5"></div>
                </div>
                <span>Entrar com a conta Microsoft</span>
              </button>

              <button 
                type="button"
                onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('phone'); }}
                className="w-full h-10 bg-zinc-900/65 hover:bg-zinc-900 text-zinc-200 rounded-2xl flex items-center px-4 gap-3 text-xs font-medium cursor-pointer border border-zinc-800/80 transition"
              >
                <Smartphone className="w-4.5 h-4.5 text-pink-400" />
                <span>Entrar com o telefone</span>
              </button>
            </div>

            <button 
              type="button" 
              onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('email_register'); }}
              className="text-[10px] text-pink-400 hover:underline text-center mt-1"
            >
              Não tem uma conta? Crie uma agora!
            </button>
          </motion.form>
        )}

        {/* E2. Email Registration Screen (Criar Conta) */}
        {method === 'email_register' && (
          <motion.form 
            key="email_register"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleEmailRegisterSubmit} 
            className="flex flex-col gap-2.5 text-left max-h-[420px] overflow-y-auto pr-1 select-none custom-scrollbar pb-1"
          >
            <div className="flex items-center gap-2 text-zinc-400 mb-1 sticky top-0 bg-zinc-950/90 py-1.5 backdrop-blur-md z-10-register">
              <button id="btn-back-register" type="button" onClick={resetState} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-300">Criar Nova Conta</span>
            </div>

            <div className="bg-red-500/15 border border-red-500/30 rounded-xl p-2.5 text-red-400 text-[10px] flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>O Rush é estritamente proibido para menores de 18 anos. Sua data de nascimento será verificada.</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Nome</label>
                <div className="relative">
                  <UserIconLucide className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                  <input 
                    id="reg-first-name"
                    type="text"
                    placeholder="João"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-9 pl-8 pr-2 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] focus:outline-none focus:border-pink-500 text-zinc-100"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Sobrenome</label>
                <div className="relative">
                  <UserIconLucide className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                  <input 
                    id="reg-last-name"
                    type="text"
                    placeholder="Silva"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-9 pl-8 pr-2 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] focus:outline-none focus:border-pink-500 text-zinc-100"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Data de Nascimento</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input 
                  id="reg-birthdate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] focus:outline-none focus:border-pink-500 text-zinc-100 font-mono"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input 
                  id="reg-email"
                  type="email"
                  placeholder="seu_nome@design.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] focus:outline-none focus:border-pink-500 text-zinc-100"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[9px] uppercase font-mono tracking-widest text-zinc-400">Senha (Min. 6 caracteres)</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input 
                  id="reg-password"
                  type="password"
                  placeholder="Crie uma senha forte"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 bg-zinc-900 border border-zinc-800 rounded-xl text-[11px] focus:outline-none focus:border-pink-500 text-zinc-100"
                  required
                />
              </div>
            </div>

            <button 
              id="btn-submit-email-register"
              type="submit" 
              disabled={loading}
              className="w-full h-10 mt-1 bg-pink-505 bg-gradient-to-r from-pink-500 to-rose-500 disabled:from-zinc-800 disabled:to-zinc-800 text-white rounded-xl font-bold text-xs transition cursor-pointer hover:opacity-90 shadow-sm flex items-center justify-center shrink-0"
            >
              {loading ? 'Validando maioridade...' : 'Cadastrar e Entrar (18+)'}
            </button>

            <button 
              type="button" 
              onClick={() => { setErrorMessage(''); setSuccessMsg(''); setMethod('email_login'); }}
              className="text-[10px] text-pink-400 hover:underline text-center mt-1"
            >
              Já possui conta? Faça o Login
            </button>
          </motion.form>
        )}

        {/* 2. Phone Login Screen */}
        {method === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center gap-2 text-zinc-400 mb-1">
              <button type="button" onClick={resetState} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-300">Entrar via Celular</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-400">Número do Celular</label>
              <div className="relative">
                <SmartphoneIcon className="absolute left-3 top-3.5 w-4 h-4 text-zinc-500" />
                <input 
                  id="phone-number-input"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 bg-zinc-900 border border-zinc-800 rounded-3xl text-sm focus:outline-none focus:border-pink-500 text-zinc-100 font-mono"
                  required
                />
              </div>
            </div>

            <button 
              id="btn-send-otp"
              type="submit" 
              disabled={loading}
              className="w-full h-12 mt-2 bg-gradient-to-r from-pink-500 to-rose-500 disabled:from-zinc-800 disabled:to-zinc-800 text-white rounded-3xl font-semibold text-xs transition cursor-pointer hover:opacity-90 active:scale-97 shadow-[0_4px_15px_rgba(244,63,94,0.2)] flex items-center justify-center"
            >
              {loading ? 'Disparando código...' : 'Solicitar Código de Acesso'}
            </button>
          </form>
        )}

        {/* 3. Verification OTP Screen */}
        {method === 'otp' && (
          <form onSubmit={handleOtpVerify} className="flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center gap-2 text-zinc-400 mb-1">
              <button type="button" onClick={() => setMethod('phone')} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-300">Verificar Código SMS</span>
            </div>

            <p className="text-[11px] text-zinc-450 leading-relaxed bg-zinc-950/40 border border-zinc-800/50 p-2.5 rounded-xl">
              Um SMS de simulação foi disparado para <span className="font-mono text-zinc-300 font-semibold">{phoneNumber}</span>. 
              Digite o código recebido abaixo.
            </p>

            <div className="flex flex-col gap-1.5 text-center items-center justify-center">
              <label className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 self-start pl-1">Código de 4 dígitos</label>
              <input 
                id="otp-code-input"
                type="text"
                pattern="[0-9]*"
                maxLength={4}
                placeholder="••••"
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value);
                  setErrorMessage('');
                }}
                className="w-44 h-12 bg-zinc-900 border border-indigo-950 rounded-2xl text-center text-lg font-black tracking-[10px] focus:outline-none focus:border-pink-500 text-zinc-100"
                required
              />
            </div>

            <button 
              id="btn-verify-otp"
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-pink-500 to-rose-500 disabled:from-zinc-800 disabled:to-zinc-800 text-white rounded-3xl font-semibold text-xs transition cursor-pointer hover:opacity-90 shadow-sm flex items-center justify-center"
            >
              {loading ? 'Verificando...' : 'Confirmar e Entrar'}
            </button>
          </form>
        )}

        {/* 4. Custom Mock Google Flow */}
        {method === 'google' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center gap-2 text-zinc-400 mb-1">
              <button type="button" onClick={resetState} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-300">Autenticação Google</span>
            </div>

            <div className="bg-zinc-950/60 p-4 rounded-3xl border border-zinc-800 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <Chrome className="w-5 h-5 text-rose-500" />
                <span className="text-xs text-zinc-300 font-mono mt-0.5">google-auth.api.rush</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Insira qualquer endereço de email da sua conta Google para prosseguir com o login seguro.
              </p>

              <input 
                id="google-email"
                type="email"
                placeholder="seu.nome@gmail.com"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs focus:outline-none focus:border-pink-500 text-zinc-100"
              />

              <button 
                id="btn-google-sign"
                onClick={() => handleSocialConnect('google', googleEmail, googleEmail.split('@')[0])}
                disabled={loading}
                className="w-full h-10 bg-pink-500 hover:bg-pink-600 active:scale-97 text-white font-bold rounded-xl text-xs cursor-pointer transition text-center"
              >
                {loading ? 'Inicializando...' : 'Conectar com Google'}
              </button>
            </div>
          </div>
        )}

        {/* 5. Custom Mock Microsoft Flow */}
        {method === 'microsoft' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex items-center gap-2 text-zinc-400 mb-1">
              <button type="button" onClick={resetState} className="p-1.5 hover:bg-zinc-900 rounded-full text-zinc-300">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-300">Autenticação Microsoft</span>
            </div>

            <div className="bg-zinc-950/60 p-4 rounded-3xl border border-zinc-800 flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <div className="grid grid-cols-2 gap-0.5 w-4 h-4 text-blue-400">
                  <div className="bg-orange-500 w-1.5 h-1.5"></div>
                  <div className="bg-emerald-500 w-1.5 h-1.5"></div>
                  <div className="bg-blue-500 w-1.5 h-1.5"></div>
                  <div className="bg-amber-500 w-1.5 h-1.5"></div>
                </div>
                <span className="text-xs text-zinc-300 font-mono mt-0.5">login.live.com/oauth2</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Acesse a bolha Rush usando sua conta corporativa ou pessoal Outlook/Microsoft.
              </p>

              <input 
                id="microsoft-email"
                type="email"
                placeholder="vitor_mendes@outlook.com"
                value={msEmail}
                onChange={(e) => setMsEmail(e.target.value)}
                className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs focus:outline-none focus:border-pink-500 text-zinc-100"
              />

              <button 
                id="btn-microsoft-sign"
                onClick={() => handleSocialConnect('microsoft', msEmail, msEmail.split('@')[0])}
                disabled={loading}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 active:scale-97 text-white font-bold rounded-xl text-xs cursor-pointer transition text-center"
              >
                {loading ? 'Autenticando...' : 'Conectar com Microsoft'}
              </button>
            </div>
          </div>
        )}
        </AnimatePresence>
      </div>

      {/* App visual values bottom banner */}
      <div className="text-center relative z-20 pt-2 lg:pt-0">
        <div className="inline-flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800/60 px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-mono text-pink-500">
          <Sparkles className="w-3 h-3 text-pink-400" />
          <span>Comunidade por Bolhas</span>
        </div>
        <p className="text-[9px] text-zinc-550 mt-2">
          Ao prosseguir você concorda com os termos de privacidade do Rush de Google Play e Firebase Sandboxing.
        </p>
      </div>

    </div>
  );
}

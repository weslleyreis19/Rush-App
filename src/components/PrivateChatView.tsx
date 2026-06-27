import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  ArrowLeft, 
  Search, 
  Sparkles, 
  Smile, 
  MessageSquare, 
  Check, 
  Volume2, 
  UserCheck 
} from 'lucide-react';
import { User, PrivateMessage } from '../types';
import { rushService } from '../firebase';

interface PrivateChatViewProps {
  currentUser: User;
  onShowNotice?: (msg: string) => void;
  initialContactId?: string | null;
}

export default function PrivateChatView({ currentUser, onShowNotice, initialContactId }: PrivateChatViewProps) {
  const [contacts, setContacts] = useState<User[]>([]);
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [reputation, setReputation] = useState({ reliability: 2, coolness: 2, sexiness: 2 });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load contacts and private messages
  useEffect(() => {
    const loadedContacts = rushService.getChatContacts();
    setContacts(loadedContacts);
    
    const loadedMessages = rushService.getPrivateMessages(currentUser.uid);
    setMessages(loadedMessages);

    if (initialContactId) {
      const found = loadedContacts.find(c => c.uid === initialContactId);
      if (found) {
        setSelectedContact(found);
      }
    }
  }, [currentUser, initialContactId]);

  // Read message handler
  useEffect(() => {
    if (selectedContact) {
      rushService.markMessagesAsRead(currentUser.uid, selectedContact.uid);
      // Reload messages to update 'read' status
      const updatedMessages = rushService.getPrivateMessages(currentUser.uid);
      setMessages(updatedMessages);
      
      const rep = rushService.getReputation(selectedContact.uid);
      setReputation(rep);
      
      scrollToBottom();
    }
  }, [selectedContact, currentUser]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  useEffect(() => {
    if (selectedContact) {
      scrollToBottom();
    }
  }, [messages, selectedContact]);

  const handleVote = (type: 'reliability' | 'coolness' | 'sexiness', value: number) => {
    if (!selectedContact) return;
    const updated = rushService.voteReputation(selectedContact.uid, type, value);
    setReputation(updated);
    if (onShowNotice) {
      onShowNotice(`Reputação de ${selectedContact.name} atualizada no orkutômetro! 🌟`);
    }
  };

  // Status format string based on user demands (agora, há 1 minutos, dia e hora)
  const getSeenStatus = (message: PrivateMessage) => {
    if (!message.read) {
      return '';
    }
    const elapsedMs = Date.now() - new Date(message.createdAt).getTime();
    const elapsedMins = Math.floor(elapsedMs / (60 * 1000));
    
    if (elapsedMins < 1) {
      return 'visualizada agora';
    } else if (elapsedMins < 60) {
      return `visualizada há ${elapsedMins} minuto${elapsedMins > 1 ? 's' : ''}`;
    } else {
      const date = new Date(message.createdAt);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `visualizada em ${day}/${month}/2026 às ${hours}:${minutes}`;
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedContact) return;

    const userMessageContent = inputText.trim();
    setInputText('');

    // Save user message
    const msg = rushService.sendPrivateMessage(currentUser.uid, selectedContact.uid, userMessageContent);
    
    // Update local messages display state
    const allMessages = rushService.getPrivateMessages(currentUser.uid);
    setMessages(allMessages);
    scrollToBottom();

    // After 1 second, mark own messages as read to show the visualizada transition
    setTimeout(() => {
      const raw = localStorage.getItem('rushclap_private_messages');
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as PrivateMessage[];
          const updated = parsed.map(m => {
            if (m.senderId === currentUser.uid && m.receiverId === selectedContact.uid) {
              return { ...m, read: true };
            }
            return m;
          });
          localStorage.setItem('rushclap_private_messages', JSON.stringify(updated));
          setMessages(updated);
        } catch (err) {}
      }
    }, 1000);

    // Trigger highly interactive automatic intelligent companion response
    setIsTyping(true);
    
    setTimeout(() => {
      let replyContent = `Epa! Valeu pela mensagem. Adorei conversar com você! 😊`;
      
      const lower = userMessageContent.toLowerCase();
      if (lower.includes('oi') || lower.includes('olá') || lower.includes('tudo bem') || lower.includes('ola')) {
        replyContent = `E aí, ${currentUser.name}! Tudo ótimo por aqui e com você? Como está curtindo o Rush hoje? 🚀`;
      } else if (lower.includes('música') || lower.includes('synth') || lower.includes('beat') || lower.includes('som')) {
        replyContent = `Nossa, música é vida! Eu estava justamente mexendo nuns arranjos e filtros LFO agora mesmo. Você produz alguma coisa ou é mais de ouvir? 🎵🎧`;
      } else if (lower.includes('código') || lower.includes('programar') || lower.includes('dev') || lower.includes('tecnologia')) {
        replyContent = `Show de bola! Sou super fã de React e Node com TypeScript. Esse mural do Rush foi todo prototipado usando ideias limpas. Bora buildar algo juntos! 💻✨`;
      } else if (lower.includes('foto') || lower.includes('camera') || lower.includes('vibe') || lower.includes('mídia')) {
        replyContent = `Carregar foto e vídeo do dispositivo foi uma das melhores sacadas que adicionamos nos Momentos! Fica super dinâmico e leve. Viu as colagens de hoje? 📸🎞`;
      } else if (lower.includes('legal') || lower.includes('bom') || lower.includes('gostei')) {
        replyContent = `Que bacana que curtiu! É muito massa ver a comunidade crescendo e as bolhas interagindo. Qualquer novidade me dá um alô aqui por chat! 🙌`;
      } else {
        replyContent = `Que massa! Conversar por aqui é ótimo. O que você anda aprontando de bom nessas bolhas temáticas do momento? 🔥`;
      }

      rushService.sendPrivateMessage(selectedContact.uid, currentUser.uid, replyContent);
      
      const updatedMessages = rushService.getPrivateMessages(currentUser.uid);
      setMessages(updatedMessages);
      setIsTyping(false);
      scrollToBottom();
      
      if (onShowNotice) {
        onShowNotice(`Nova resposta de ${selectedContact.name} 💬`);
      }
    }, 1500);
  };

  // Helper code to resolve the last message text & unread count
  const getContactMeta = (contactUid: string) => {
    const threadMessages = messages.filter(
      m => (m.senderId === contactUid && m.receiverId === currentUser.uid) ||
           (m.senderId === currentUser.uid && m.receiverId === contactUid)
    );
    const sorted = [...threadMessages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const last = sorted[sorted.length - 1];
    
    // Count unread incoming messages
    const unreadCount = threadMessages.filter(m => m.senderId === contactUid && m.receiverId === currentUser.uid && !m.read).length;
    
    return {
      lastMessage: last ? last.content : 'Inicie uma conversa privada...',
      lastTime: last ? new Date(last.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
      unreadCount
    };
  };

  // Filter contacts based on search query
  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Messages of the active conversation thread
  const activeConversationMessages = messages.filter(m => {
    if (!selectedContact) return false;
    return (m.senderId === currentUser.uid && m.receiverId === selectedContact.uid) ||
           (m.senderId === selectedContact.uid && m.receiverId === currentUser.uid);
  }).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return (
    <div className="flex flex-col h-full bg-zinc-50 dark:bg-zinc-950 font-sans text-slate-800 dark:text-zinc-100 overflow-hidden relative">
      
      {/* Container wrapper using CSS-only switch for fluid mobile transitions */}
      <div className="flex h-full w-full relative">
        
        {/* SIDEBAR: CONTACTS LIST (Hidden in mobile viewport if contact is selected) - Styled like Orkut Moderno */}
        <div 
          className={`w-full md:w-80 shrink-0 border-r border-zinc-200 dark:border-zinc-900/80 flex flex-col h-full bg-gradient-to-b from-[#f0f4fc] to-[#eef4fc] dark:from-zinc-950 dark:to-zinc-900 transition-all duration-300 ${
            selectedContact ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header section inside search and contacts panel */}
          <div className="p-4 flex flex-col gap-3 border-b border-[#4a75a0]/15 dark:border-zinc-900/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black font-mono tracking-wider text-[#ff0084] uppercase">Mensagens</span>
              <span className="text-[9px] bg-[#ff0084]/10 text-[#ff0084] font-mono font-bold px-2.5 py-0.5 rounded-full select-none">
                Bate-papo ativo
              </span>
            </div>

            {/* Quick search input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                placeholder="Pesquisar contatos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-8.5 pl-9 pr-3 bg-white/80 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs placeholder-zinc-450 focus:outline-none dark:text-zinc-150 focus:border-[#ff0084]"
              />
            </div>
          </div>

          {/* List contacts items */}
          <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-1">
            {filteredContacts.length === 0 ? (
              <div className="text-center py-8 flex flex-col items-center justify-center gap-2">
                <MessageSquare className="w-6 h-6 text-zinc-300 dark:text-zinc-700" />
                <span className="text-[10px] text-zinc-400 font-mono">Nenhum contato encontrado</span>
              </div>
            ) : (
              filteredContacts.map(contact => {
                const meta = getContactMeta(contact.uid);
                const isSelected = selectedContact?.uid === contact.uid;
                return (
                  <button
                    key={contact.uid}
                    onClick={() => setSelectedContact(contact)}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 transition text-left cursor-pointer border ${
                      isSelected 
                        ? 'bg-white dark:bg-zinc-900 border-[#ff0084]/30 shadow-md shadow-[#ff0084]/5' 
                        : 'bg-white/45 dark:bg-zinc-950/25 border-[#4a75a0]/10 dark:border-zinc-800/10 hover:bg-white/80 dark:hover:bg-zinc-900/50'
                    }`}
                  >
                    {/* Contact avatar and status indicator */}
                    <div className="relative shrink-0">
                      <img 
                        src={contact.avatarUrl} 
                        alt={contact.name} 
                        className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-800" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-zinc-950 rounded-full"></span>
                    </div>

                    {/* Metadata text previews */}
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate">
                          {contact.name}
                        </span>
                        {meta.lastTime && (
                          <span className="text-[8px] text-zinc-400 font-mono shrink-0 ml-1">
                            {meta.lastTime}
                          </span>
                        )}
                      </div>
                      
                      <span className="text-[9px] text-zinc-400 font-mono leading-none mt-0.5">
                        {contact.username}
                      </span>

                      <span className={`text-[10px] truncate mt-1 ${
                        meta.unreadCount > 0 
                          ? 'font-extrabold text-[#ff0084]' 
                          : 'text-zinc-500 dark:text-zinc-400 font-normal'
                      }`}>
                        {meta.lastMessage}
                      </span>
                    </div>

                    {/* Unread badge dot */}
                    {meta.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-[#ff0084] text-white font-mono font-black text-[9px] rounded-full flex items-center justify-center shrink-0 shadow-sm shadow-[#ff0084]/20">
                        {meta.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* DETAILS/CHAT WINDOW (Fills viewport in mobile if a contact is selected) */}
        <div 
          className={`flex-1 flex flex-col h-full bg-zinc-50 dark:bg-zinc-950 transition-all duration-300 ${
            selectedContact ? 'flex' : 'hidden md:flex'
          }`}
        >
          {selectedContact ? (
            <>
              {/* Header profile bar */}
              <div className="h-16 px-4 border-b border-zinc-200 dark:border-zinc-900/60 bg-white dark:bg-zinc-950/80 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Exit private chat back button */}
                  <button 
                    onClick={() => setSelectedContact(null)}
                    className="p-1 px-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-zinc-500 cursor-pointer transition flex items-center gap-0.5 shrink-0"
                    title="Voltar aos contatos"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-[10px] uppercase font-bold font-mono tracking-tight hidden max-sm:inline text-[#ff0084]">Chats</span>
                  </button>

                  {/* Active user details */}
                  <img 
                    src={selectedContact.avatarUrl} 
                    alt={selectedContact.name} 
                    className="w-8.5 h-8.5 rounded-full object-cover border border-zinc-200 dark:border-zinc-850 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col min-w-0 text-left">
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate leading-tight">
                      {selectedContact.name}
                    </span>
                    <span className="text-[8px] text-zinc-450 dark:text-zinc-500 font-mono tracking-wide mt-0.5 flex items-center gap-1">
                      <UserCheck className="w-2.5 h-2.5 text-[#ff0084]" />
                      {selectedContact.username}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Orkutômetro de Reputação */}
                  <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 rounded-full select-none max-xs:hidden">
                    <span className="text-[7.5px] font-black font-mono tracking-tight text-zinc-400 dark:text-zinc-500 uppercase">Orkut:</span>
                    
                    {/* Confiável (smiley stars) */}
                    <button 
                      onClick={() => {
                        const nextVal = (reputation.reliability % 3) + 1;
                        handleVote('reliability', nextVal);
                      }}
                      className="flex items-center hover:scale-120 transition cursor-pointer" 
                      title="Clique para votar Confiável (1 a 3 estrelas)"
                    >
                      <span className="text-[10.5px] leading-none drop-shadow-xs">
                        {Array.from({ length: reputation.reliability }).map((_, i) => '⭐').join('') || '🤍'}
                      </span>
                    </button>

                    {/* Legal (thumbs up) */}
                    <button 
                      onClick={() => {
                        const nextVal = (reputation.coolness % 3) + 1;
                        handleVote('coolness', nextVal);
                      }}
                      className="flex items-center hover:scale-120 transition cursor-pointer" 
                      title="Clique para votar Legal (1 a 3 joinhas)"
                    >
                      <span className="text-[10.5px] leading-none drop-shadow-xs">
                        {Array.from({ length: reputation.coolness }).map((_, i) => '👍').join('') || '🤍'}
                      </span>
                    </button>

                    {/* Sexy (hearts/fires) */}
                    <button 
                      onClick={() => {
                        const nextVal = (reputation.sexiness % 3) + 1;
                        handleVote('sexiness', nextVal);
                      }}
                      className="flex items-center hover:scale-120 transition cursor-pointer" 
                      title="Clique para votar Sexy (1 a 3 corações)"
                    >
                      <span className="text-[10.5px] leading-none drop-shadow-xs">
                        {Array.from({ length: reputation.sexiness }).map((_, i) => '❤️').join('') || '🤍'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 font-mono text-[9px] bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 rounded-full font-bold uppercase shrink-0 select-none">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    <span>Online</span>
                  </div>
                </div>
              </div>

              {/* Chat Thread Messages area */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                
                {/* Intro warning banner */}
                <div className="bg-zinc-100/60 dark:bg-zinc-900/20 p-3 rounded-2xl text-center border border-dashed border-zinc-200 dark:border-zinc-850/60 mb-2 flex flex-col items-center gap-1">
                  <Sparkles className="w-4 h-4 text-[#ff0084]" />
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-450">
                    Criptografia peer-to-peer de ponta a ponta simulada. 
                    Envie mensagens para receber respostas inteligentes instantâneas!
                  </p>
                </div>

                {activeConversationMessages.map((m) => {
                  const isOwn = m.senderId === currentUser.uid;
                  return (
                    <div 
                      key={m.id}
                      className={`flex flex-col max-w-[85%] ${
                        isOwn ? 'self-end items-end' : 'self-start items-start'
                      }`}
                    >
                      <div 
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          isOwn 
                            ? 'bg-[#ff0084] text-white rounded-br-none shadow-sm' 
                            : 'bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 rounded-bl-none border border-zinc-100 dark:border-zinc-850'
                        }`}
                      >
                        <p>{m.content}</p>
                      </div>

                      <div className="flex items-center gap-1.5 mt-1 px-1 text-[8px] font-mono text-zinc-450 dark:text-zinc-550 select-none">
                        <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isOwn && (
                          <div className="flex items-center gap-0.5 text-[#ff0084] font-bold shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                            <span>{getSeenStatus(m) || 'enviado'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Simulated companion user typing animation */}
                {isTyping && (
                  <div className="self-start flex flex-col items-start max-w-[80%]">
                    <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl rounded-bl-none border border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#ff0084] rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-[#ff0084] rounded-full animate-bounce delay-100"></span>
                      <span className="w-1.5 h-1.5 bg-[#ff0084] rounded-full animate-bounce delay-200"></span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Footer message composer form */}
              <form 
                onSubmit={handleSendMessage} 
                className="p-3 border-t border-zinc-200 dark:border-zinc-900/60 bg-white dark:bg-zinc-950 flex items-center gap-2 shrink-0"
              >
                <input 
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Escreva a sua mensagem..."
                  className="flex-1 h-9.5 px-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs placeholder-zinc-400 focus:outline-none focus:border-[#ff0084] text-zinc-800 dark:text-zinc-100"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-9.5 h-9.5 bg-[#ff0084] hover:bg-pink-650 disabled:opacity-50 disabled:hover:bg-[#ff0084] text-white rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer shrink-0 shadow-sm shadow-[#ff0084]/10"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : (
            /* Intro state when no user is selected in wide split screens description area */
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-zinc-100/10 dark:bg-zinc-950/20 text-center select-none">
              <div className="w-16 h-16 bg-[#ff0084]/10 text-[#ff0084] rounded-full flex items-center justify-center mb-4 border border-[#ff0084]/10">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-black text-zinc-800 dark:text-zinc-200">Escolha um Contato</h4>
              <p className="text-[10px] text-zinc-400 font-mono mt-1 px-4 leading-relaxed max-w-xs">
                Selecione uma pessoa à esquerda na barra de conversas para iniciar um bate-papo privado instantâneo no Rush!
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

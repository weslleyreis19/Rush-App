import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider, 
  onAuthStateChanged,
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  collection, 
  addDoc, 
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  increment,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { User, Bubble, Post, Comment, Moment, PrivateMessage, AppNotification, LiveMessage } from './types';

// Operation types for strict Firestore error handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

// Global logger that matches specifications
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth ? auth.currentUser?.uid : 'mock_id',
      email: auth ? auth.currentUser?.email : 'mock@example.com',
      emailVerified: auth ? auth.currentUser?.emailVerified : true,
      isAnonymous: auth ? auth.currentUser?.isAnonymous : false,
      providerInfo: auth ? auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [] : []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Detect if real Firebase config is active / modified from mock
export const isRealFirebase = firebaseConfig.apiKey !== 'MOCK_FIREBASE_API_KEY' && !firebaseConfig.apiKey.includes('MY_');

let app;
let db: any = null;
let auth: any = null;

if (isRealFirebase) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    if (firebaseConfig.firestoreDatabaseId) {
      db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    } else {
      db = getFirestore(app);
    }
    auth = getAuth(app);
  } catch (error) {
    console.warn('Real Firebase initialization failed. Falling back to local state mode.', error);
  }
}

// High-Fidelity Mock Data Configuration
const INITIAL_BUBBLES: Bubble[] = [
  {
    id: 'b1',
    name: 'Música & Batidas 🎵',
    description: 'A bolha de novos lançamentos, beats alternativos, sintetizadores e recomendações de playlists.',
    category: 'música',
    icon: 'Music',
    color: 'fuchsia',
    bgClass: 'bg-fuchsia-50 dark:bg-fuchsia-950/20',
    textClass: 'text-fuchsia-600 dark:text-fuchsia-400',
    borderClass: 'border-fuchsia-200 dark:border-fuchsia-900/50',
    memberCount: 1240,
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    creatorId: 'mock_id'
  },
  {
    id: 'b2',
    name: 'Tech & Código 💻',
    description: 'Espaço dos desenvolvedores, tech-enthusiasts, entusiastas de IA e arquitetura robusta.',
    category: 'tecnologia',
    icon: 'Code',
    color: 'cyan',
    bgClass: 'bg-cyan-50 dark:bg-cyan-950/20',
    textClass: 'text-cyan-600 dark:text-cyan-400',
    borderClass: 'border-cyan-200 dark:border-cyan-900/50',
    memberCount: 2380,
    coverUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    creatorId: 'mock_id'
  },
  {
    id: 'b3',
    name: 'Fotografia & Estética 📸',
    description: 'Colagens e fatias da vida real. Capture a sua visão de mundo por ângulos incríveis.',
    category: 'arte',
    icon: 'Camera',
    color: 'amber',
    bgClass: 'bg-amber-50 dark:bg-amber-950/20',
    textClass: 'text-amber-600 dark:text-amber-400',
    borderClass: 'border-amber-200 dark:border-amber-900/50',
    memberCount: 950,
    coverUrl: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=80',
    creatorId: 'mock_id'
  },
  {
    id: 'b4',
    name: 'Arena Games 🎮',
    description: 'Bolha gamer oficial. Discuta novos lançamentos, e-sports favoritos e gameplays cotidianas.',
    category: 'games',
    icon: 'Gamepad2',
    color: 'emerald',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/20',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    borderClass: 'border-emerald-200 dark:border-emerald-900/50',
    memberCount: 1470,
    coverUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80',
    creatorId: 'mock_id'
  },
  {
    id: 'b5',
    name: 'Vibes & Moda ✨',
    description: 'Seu mural estético diário de tendências de vestuário, calçados e design de interiores.',
    category: 'moda',
    icon: 'Sparkles',
    color: 'rose',
    bgClass: 'bg-rose-50 dark:bg-rose-950/20',
    textClass: 'text-rose-600 dark:text-rose-400',
    borderClass: 'border-rose-200 dark:border-rose-900/50',
    memberCount: 880,
    coverUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80',
    creatorId: 'mock_id'
  }
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    bubbleId: 'b3',
    bubbleName: 'Fotografia & Estética 📸',
    authorId: 'user_susan',
    authorName: 'Susan Jacob',
    authorUsername: '@susan_jacob',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    content: 'O pôr do sol hoje atrás das colinas parecia uma tela pintada de aquarela dourada. "Sadness flies away on the wings of time" ⏳✨ Respire fundo e aproveite o presente.',
    imageUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=800&auto=format&fit=crop&q=80',
    likesCount: 24,
    likedBy: ['user_alan'],
    commentsCount: 2,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 mins ago
  },
  {
    id: 'p2',
    bubbleId: 'b1',
    bubbleName: 'Música & Batidas 🎵',
    authorId: 'user_alan',
    authorName: 'Alan Creative',
    authorUsername: '@alan_creative',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    content: 'Acabei de renderizar a nova faixa synthwave no meu estúdio caseiro! Que vibe cósmica deliciosa. O que acham dessa composição de transição?',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    likesCount: 15,
    likedBy: [],
    commentsCount: 1,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: 'p3',
    bubbleId: 'b2',
    bubbleName: 'Tech & Código 💻',
    authorId: 'user_john',
    authorName: 'Gabriel Reis',
    authorUsername: '@gabriel_code',
    authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    content: 'Lançando a Rush no canal de testes com suporte ao Firebase integrado! Arquitetura limpa em camadas, sincronização em tempo real e designs de bolhas responsivas. Hora de comemorar o build limpo! 🎉🚀',
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    likesCount: 42,
    likedBy: ['user_susan'],
    commentsCount: 3,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() // 5 hours ago
  }
];

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'c1',
    postId: 'p1',
    authorId: 'user_alan',
    authorName: 'Alan Creative',
    authorUsername: '@alan_creative',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    content: 'Esta composição simétrica está de tirar o fôlego! Qual lente você usou, Susan?',
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
  },
  {
    id: 'c2',
    postId: 'p1',
    authorId: 'user_john',
    authorName: 'Gabriel Reis',
    authorUsername: '@gabriel_code',
    authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    content: 'Espetacular! Dá uma sensação de tranquilidade profunda.',
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
  },
  {
    id: 'c3',
    postId: 'p2',
    authorId: 'user_susan',
    authorName: 'Susan Jacob',
    authorUsername: '@susan_jacob',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    content: 'Uau! Os graves estão absurdamente redondos, amei 🎧🕺',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

const INITIAL_MOMENTS: Moment[] = [
  {
    id: 'm1',
    authorId: 'user_susan',
    authorName: 'Susan Jacob',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500&auto=format&fit=crop&q=80',
    caption: 'Sunset mood',
    likesCount: 18,
    createdAt: new Date().toISOString()
  },
  {
    id: 'm2',
    authorId: 'user_alan',
    authorName: 'Alan Creative',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
    caption: 'Synth design loop',
    likesCount: 22,
    createdAt: new Date().toISOString()
  },
  {
    id: 'm3',
    authorId: 'user_john',
    authorName: 'Gabriel Reis',
    authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=80',
    caption: 'Work in progress',
    likesCount: 31,
    createdAt: new Date().toISOString()
  },
  {
    id: 'm4',
    authorId: 'gamer_chris',
    authorName: 'Chris Arena',
    authorAvatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop&q=80',
    caption: 'Noite de Raid!',
    likesCount: 12,
    createdAt: new Date().toISOString()
  }
];

// Local state initialization helper
function getLocalState<T>(key: string, initial: T): T {
  const data = localStorage.getItem(`rushclap_${key}`);
  if (!data) {
    localStorage.setItem(`rushclap_${key}`, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return initial;
  }
}

function saveLocalState<T>(key: string, data: T) {
  localStorage.setItem(`rushclap_${key}`, JSON.stringify(data));
}

// Ensure local states are initialized
getLocalState('bubbles', INITIAL_BUBBLES);
getLocalState('posts', INITIAL_POSTS);
getLocalState('comments', INITIAL_COMMENTS);
getLocalState('moments', INITIAL_MOMENTS);

// EXPORTED SERVICES
export const rushService = {
  async syncFromFirestore(): Promise<void> {
    if (!isRealFirebase || !db) return;
    try {
      // 1. Sync Bubbles (and seed if empty)
      const bubblesSnap = await getDocs(collection(db, 'bubbles'));
      if (bubblesSnap.empty) {
        for (const b of INITIAL_BUBBLES) {
          await setDoc(doc(db, 'bubbles', b.id), b);
        }
      } else {
        const dbBubbles: Bubble[] = [];
        bubblesSnap.forEach(doc => {
          dbBubbles.push(doc.data() as Bubble);
        });
        saveLocalState('bubbles', dbBubbles);
      }

      // 2. Sync Posts
      const postsSnap = await getDocs(collection(db, 'posts'));
      if (!postsSnap.empty) {
        const dbPosts: Post[] = [];
        postsSnap.forEach(doc => {
          dbPosts.push(doc.data() as Post);
        });
        const localPosts = getLocalState('posts', INITIAL_POSTS);
        const merged = [...dbPosts];
        localPosts.forEach(lp => {
          if (!merged.some(mp => mp.id === lp.id)) {
            merged.push(lp);
          }
        });
        saveLocalState('posts', merged);
      }

      // 3. Sync Moments
      const momentsSnap = await getDocs(collection(db, 'moments'));
      if (!momentsSnap.empty) {
        const dbMoments: Moment[] = [];
        momentsSnap.forEach(doc => {
          dbMoments.push(doc.data() as Moment);
        });
        const localMoments = getLocalState('moments', INITIAL_MOMENTS);
        const merged = [...dbMoments];
        localMoments.forEach(lm => {
          if (!merged.some(mm => mm.id === lm.id)) {
            merged.push(lm);
          }
        });
        saveLocalState('moments', merged);
      }

      // 4. Sync Comments
      const commentsSnap = await getDocs(collection(db, 'comments'));
      if (!commentsSnap.empty) {
        const dbComments: Comment[] = [];
        commentsSnap.forEach(doc => {
          dbComments.push(doc.data() as Comment);
        });
        const localComments = getLocalState('comments', INITIAL_COMMENTS);
        const merged = [...dbComments];
        localComments.forEach(lc => {
          if (!merged.some(mc => mc.id === lc.id)) {
            merged.push(lc);
          }
        });
        saveLocalState('comments', merged);
      }
    } catch (e) {
      console.warn('Firestore sync failed:', e);
    }
  },

  getRegisteredUsers(): any[] {
    const raw = localStorage.getItem('rush_registered_users');
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  registerWithEmail(email: string, password: string, name: string, birthDate: string): User {
    // Check if age is under 18
    const bDate = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - bDate.getFullYear();
    const m = today.getMonth() - bDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < bDate.getDate())) {
      age--;
    }
    if (age < 18) {
      throw new Error('Acesso proibido! A rede social Rush só é permitida para maiores de 18 anos.');
    }

    const users = this.getRegisteredUsers();
    if (users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Este email já está cadastrado.');
    }

    const newUser: User = {
      uid: 'email_user_' + Date.now().toString(),
      name,
      username: '@' + name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '_') + '_' + Math.floor(100 + Math.random() * 900),
      email: email.toLowerCase(),
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      joinedBubbles: ['b1', 'b2'],
      createdAt: new Date().toISOString(),
      provider: 'email'
    };

    // Save user record
    users.push({
      uid: newUser.uid,
      email: newUser.email,
      password,
      name: newUser.name,
      birthDate,
      userObject: newUser
    });
    localStorage.setItem('rush_registered_users', JSON.stringify(users));

    this.saveUserLocally(newUser);
    return newUser;
  },

  loginWithEmail(email: string, password: string): User {
    const users = this.getRegisteredUsers();
    const found = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) {
      throw new Error('Email ou senha incorretos.');
    }

    const bDate = new Date(found.birthDate);
    const today = new Date();
    let age = today.getFullYear() - bDate.getFullYear();
    const m = today.getMonth() - bDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < bDate.getDate())) {
      age--;
    }
    if (age < 18) {
      throw new Error('Acesso proibido! A rede social Rush só é permitida para maiores de 18 anos.');
    }

    this.saveUserLocally(found.userObject);
    return found.userObject;
  },

  // Authentication services
  async loginWithProvider(provider: 'google' | 'microsoft' | 'phone', extraDetails?: any): Promise<User> {
    if (isRealFirebase && auth) {
      try {
        let firebaseProvider;
        if (provider === 'google') {
          firebaseProvider = new GoogleAuthProvider();
          const result = await signInWithPopup(auth, firebaseProvider);
          return await this.syncFirebaseUser(result.user, 'google');
        } else if (provider === 'microsoft') {
          firebaseProvider = new OAuthProvider('microsoft.com');
          const result = await signInWithPopup(auth, firebaseProvider);
          return await this.syncFirebaseUser(result.user, 'microsoft');
        } else {
          // Phone Auth simulation (can also use standard recaptcha login)
          const mockUser: User = {
            uid: 'phone_' + Date.now().toString().slice(-6),
            name: `User ${extraDetails?.phone || 'Móvel'}`,
            username: `@m_` + Date.now().toString().slice(-4),
            email: `${extraDetails?.phone || 'mobile'}@rushclap.com`,
            avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
            joinedBubbles: ['b1', 'b2'],
            createdAt: new Date().toISOString(),
            provider: 'phone'
          };
          this.saveUserLocally(mockUser);
          return mockUser;
        }
      } catch (error) {
        console.error('Firebase Auth error, entering mock session instead:', error);
      }
    }

    // Default High-Fidelity Mock Authentication flow
    let mockUser: User;
    if (provider === 'google') {
      mockUser = {
        uid: 'g_user_' + Math.random().toString(36).substr(2, 9),
        name: extraDetails?.name || 'Vitor Silveira (Google)',
        username: '@vitor_google',
        email: extraDetails?.email || 'vitor.silveira@gmail.com',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: ['b1', 'b2'],
        createdAt: new Date().toISOString(),
        provider: 'google'
      };
    } else if (provider === 'microsoft') {
      mockUser = {
        uid: 'ms_user_' + Math.random().toString(36).substr(2, 9),
        name: extraDetails?.name || 'Alice Mendes (Microsoft)',
        username: '@alice_outlook',
        email: extraDetails?.email || 'alice.mendes@outlook.com',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: ['b1', 'b3'],
        createdAt: new Date().toISOString(),
        provider: 'microsoft'
      };
    } else {
      mockUser = {
        uid: 'phone_user_' + Math.random().toString(36).substr(2, 9),
        name: `Clapper ${extraDetails?.phone || 'Premium'}`,
        username: `@phone_${Math.floor(1000 + Math.random() * 9000)}`,
        email: 'contato_celular@rushclap.com',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: ['b1', 'b2', 'b4'],
        createdAt: new Date().toISOString(),
        provider: 'phone'
      };
    }

    this.saveUserLocally(mockUser);
    return mockUser;
  },

  async loginAsGuest(): Promise<User> {
    const guestUser: User = {
      uid: 'guest_' + Math.random().toString(36).substr(2, 9),
      name: 'Explorador Rush',
      username: '@explorador',
      email: 'guest@rushclap.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      joinedBubbles: ['b1', 'b2', 'b3'],
      createdAt: new Date().toISOString(),
      provider: 'guest'
    };
    this.saveUserLocally(guestUser);
    return guestUser;
  },

  updateProfile(userId: string, name: string, username: string, avatarUrl: string): User {
    const curUser = this.getCurrentUser();
    if (curUser && curUser.uid === userId) {
      curUser.name = name;
      curUser.username = username;
      curUser.avatarUrl = avatarUrl;
      this.saveUserLocally(curUser);
      
      // Update historical posts, moments and comments for realistic showroom
      const posts = getLocalState('posts', INITIAL_POSTS);
      const updatedPosts = posts.map(p => {
        if (p.authorId === userId) {
          return { ...p, authorName: name, authorUsername: username, authorAvatar: avatarUrl };
        }
        return p;
      });
      saveLocalState('posts', updatedPosts);

      const comments = getLocalState('comments', INITIAL_COMMENTS);
      const updatedComments = comments.map(c => {
        if (c.authorId === userId) {
          return { ...c, authorName: name, authorUsername: username, authorAvatar: avatarUrl };
        }
        return c;
      });
      saveLocalState('comments', updatedComments);

      const moments = getLocalState('moments', INITIAL_MOMENTS);
      const updatedMoments = moments.map(m => {
        if (m.authorId === userId) {
          return { ...m, authorName: name, authorAvatar: avatarUrl };
        }
        return m;
      });
      saveLocalState('moments', updatedMoments);
      
      return curUser;
    }
    return curUser!;
  },

  saveUserLocally(user: User) {
    localStorage.setItem('rushclap_current_user', JSON.stringify(user));
  },

  getCurrentUser(): User | null {
    const user = localStorage.getItem('rushclap_current_user');
    if (!user) return null;
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  },

  logout() {
    if (isRealFirebase && auth) {
      signOut(auth).catch(err => console.error(err));
    }
    localStorage.removeItem('rushclap_current_user');
  },

  async syncFirebaseUser(firebaseUser: FirebaseUser, provider: 'google' | 'microsoft'): Promise<User> {
    const userRef = doc(db, 'users', firebaseUser.uid);
    let userData: User;
    
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        userData = snap.data() as User;
      } else {
        userData = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'Membro do Rush',
          username: '@user_' + firebaseUser.uid.substring(0, 6).toLowerCase(),
          email: firebaseUser.email || '',
          avatarUrl: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          joinedBubbles: ['b1', 'b2', 'b3'],
          createdAt: new Date().toISOString(),
          provider
        };
        await setDoc(userRef, userData);
      }
      this.saveUserLocally(userData);
      return userData;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${firebaseUser.uid}`);
      throw e;
    }
  },

  // Bubbles Management
  getBubbles(): Bubble[] {
    return getLocalState('bubbles', INITIAL_BUBBLES);
  },

  joinBubble(bubbleId: string, userId: string): { bubbles: Bubble[], user: User } {
    const bubbles = getLocalState('bubbles', INITIAL_BUBBLES);
    const updatedBubbles = bubbles.map(b => b.id === bubbleId ? { ...b, memberCount: b.memberCount + 1 } : b);
    saveLocalState('bubbles', updatedBubbles);

    // Sync active User list in local persistence
    const curUser = this.getCurrentUser();
    if (curUser && curUser.uid === userId) {
      if (!curUser.joinedBubbles.includes(bubbleId)) {
        curUser.joinedBubbles.push(bubbleId);
        this.saveUserLocally(curUser);
      }

      if (isRealFirebase && db) {
        updateDoc(doc(db, 'bubbles', bubbleId), {
          memberCount: increment(1)
        }).catch(err => console.error('Error updating bubble count in Firestore:', err));

        updateDoc(doc(db, 'users', userId), {
          joinedBubbles: curUser.joinedBubbles
        }).catch(err => console.error('Error updating user bubbles in Firestore:', err));
      }

      return { bubbles: updatedBubbles, user: curUser };
    }
    return { bubbles: updatedBubbles, user: curUser! };
  },

  leaveBubble(bubbleId: string, userId: string): { bubbles: Bubble[], user: User } {
    const bubbles = getLocalState('bubbles', INITIAL_BUBBLES);
    const updatedBubbles = bubbles.map(b => b.id === bubbleId ? { ...b, memberCount: Math.max(0, b.memberCount - 1) } : b);
    saveLocalState('bubbles', updatedBubbles);

    const curUser = this.getCurrentUser();
    if (curUser && curUser.uid === userId) {
      curUser.joinedBubbles = curUser.joinedBubbles.filter(id => id !== bubbleId);
      this.saveUserLocally(curUser);

      if (isRealFirebase && db) {
        updateDoc(doc(db, 'bubbles', bubbleId), {
          memberCount: increment(-1)
        }).catch(err => console.error('Error updating bubble count in Firestore:', err));

        updateDoc(doc(db, 'users', userId), {
          joinedBubbles: curUser.joinedBubbles
        }).catch(err => console.error('Error updating user bubbles in Firestore:', err));
      }

      return { bubbles: updatedBubbles, user: curUser };
    }
    return { bubbles: updatedBubbles, user: curUser! };
  },

  // Feed Posts Mural logic
  getPosts(bubbleId?: string): Post[] {
    const posts = getLocalState('posts', INITIAL_POSTS);
    const sorted = [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (bubbleId) {
      return sorted.filter(p => p.bubbleId === bubbleId);
    }
    return sorted;
  },

  addPost(bubbleId: string, bubbleName: string, author: User, content: string, imageUrl?: string): Post {
    const posts = getLocalState('posts', INITIAL_POSTS);
    const newPost: Post = {
      id: 'p_' + Date.now().toString(),
      bubbleId,
      bubbleName,
      authorId: author.uid,
      authorName: author.name,
      authorUsername: author.username,
      authorAvatar: author.avatarUrl,
      content,
      imageUrl,
      likesCount: 0,
      likedBy: [],
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };
    posts.unshift(newPost);
    saveLocalState('posts', posts);

    if (isRealFirebase && db) {
      setDoc(doc(db, 'posts', newPost.id), newPost).catch(err => {
        console.error('Firestore save failed for post:', err);
      });
    }

    return newPost;
  },

  likePost(postId: string, userId: string): Post[] {
    const posts = getLocalState('posts', INITIAL_POSTS);
    const updated = posts.map(p => {
      if (p.id === postId) {
        const hasLiked = p.likedBy.includes(userId);
        const likedBy = hasLiked ? p.likedBy.filter(id => id !== userId) : [...p.likedBy, userId];
        const likesCount = hasLiked ? p.likesCount - 1 : p.likesCount + 1;
        return { ...p, likedBy, likesCount };
      }
      return p;
    });
    saveLocalState('posts', updated);

    if (isRealFirebase && db) {
      const target = updated.find(p => p.id === postId);
      if (target) {
        updateDoc(doc(db, 'posts', postId), {
          likesCount: target.likesCount,
          likedBy: target.likedBy
        }).catch(err => console.error('Error syncing like key in Firestore:', err));
      }
    }

    return updated;
  },

  // Comments inside posts
  getComments(postId: string): Comment[] {
    const comments = getLocalState('comments', INITIAL_COMMENTS);
    return comments
      .filter(c => c.postId === postId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },

  addComment(postId: string, author: User, content: string): Comment {
    const comments = getLocalState('comments', INITIAL_COMMENTS);
    const newComment: Comment = {
      id: 'c_' + Date.now().toString(),
      postId,
      authorId: author.uid,
      authorName: author.name,
      authorUsername: author.username,
      authorAvatar: author.avatarUrl,
      content,
      createdAt: new Date().toISOString()
    };
    comments.push(newComment);
    saveLocalState('comments', comments);

    // Increment commentsCount in post
    const posts = getLocalState('posts', INITIAL_POSTS);
    const updatedPosts = posts.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p);
    saveLocalState('posts', updatedPosts);

    if (isRealFirebase && db) {
      setDoc(doc(db, 'comments', newComment.id), newComment).catch(err => {
        console.error('Error saving comment in Firestore:', err);
      });
      updateDoc(doc(db, 'posts', postId), {
        commentsCount: increment(1)
      }).catch(err => console.error('Error incrementing post comments in Firestore:', err));
    }

    return newComment;
  },

  // Moments (Stories)
  getMoments(): Moment[] {
    return getLocalState('moments', INITIAL_MOMENTS);
  },

  addMoment(author: User, imageUrl: string, caption?: string, mediaType?: 'image' | 'video'): Moment {
    const moments = getLocalState('moments', INITIAL_MOMENTS);
    const newMoment: Moment = {
      id: 'm_' + Date.now().toString(),
      authorId: author.uid,
      authorName: author.name,
      authorAvatar: author.avatarUrl,
      imageUrl,
      caption,
      mediaType: mediaType || 'image',
      likesCount: 0,
      createdAt: new Date().toISOString()
    };
    moments.unshift(newMoment);
    saveLocalState('moments', moments);

    if (isRealFirebase && db) {
      setDoc(doc(db, 'moments', newMoment.id), newMoment).catch(err => {
        console.error('Error saving moment in Firestore:', err);
      });
    }

    return newMoment;
  },

  // Saved Posts persistence
  getSavedPostIds(userId: string): string[] {
    return getLocalState(`saved_posts_${userId}`, []);
  },

  toggleSavePost(postId: string, userId: string): boolean {
    const savedIds = this.getSavedPostIds(userId);
    const index = savedIds.indexOf(postId);
    let isSaved = false;
    let updated: string[];
    if (index >= 0) {
      updated = savedIds.filter(id => id !== postId);
      isSaved = false;
    } else {
      updated = [...savedIds, postId];
      isSaved = true;
    }
    saveLocalState(`saved_posts_${userId}`, updated);
    return isSaved;
  },

  isPostSaved(postId: string, userId: string): boolean {
    const savedIds = this.getSavedPostIds(userId);
    return savedIds.includes(postId);
  },

  // Private chats & messages
  getChatContacts(): User[] {
    return [
      {
        uid: 'user_susan',
        name: 'Susan Jacob',
        username: '@susan_jacob',
        email: 'susan@rushclap.com',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: [],
        createdAt: new Date().toISOString(),
        provider: 'guest'
      },
      {
        uid: 'user_alan',
        name: 'Alan Creative',
        username: '@alan_creative',
        email: 'alan@rushclap.com',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: [],
        createdAt: new Date().toISOString(),
        provider: 'guest'
      },
      {
        uid: 'user_john',
        name: 'Gabriel Reis',
        username: '@gabriel_code',
        email: 'gabriel@rushclap.com',
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: [],
        createdAt: new Date().toISOString(),
        provider: 'guest'
      },
      {
        uid: 'gamer_chris',
        name: 'Chris Arena',
        username: '@gamer_chris',
        email: 'chris@rushclap.com',
        avatarUrl: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80',
        joinedBubbles: [],
        createdAt: new Date().toISOString(),
        provider: 'guest'
      }
    ];
  },

  getPrivateMessages(userId: string): PrivateMessage[] {
    const INITIAL_PM: PrivateMessage[] = [
      {
        id: 'pm1',
        senderId: 'user_susan',
        receiverId: userId,
        content: 'Olá! Adorei as suas postagens aqui na rede. Me avisa se quiser trocar uma ideia sobre música ou design! 🥳',
        createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        read: false
      },
      {
        id: 'pm2',
        senderId: 'user_john',
        receiverId: userId,
        content: 'E aí! Vi as fotos incríveis de momentos que você andou adicionando do seu dispositivo. Muito legal ter um clapper ativo!',
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        read: false
      }
    ];

    const raw = localStorage.getItem('rushclap_private_messages');
    if (!raw) {
      localStorage.setItem('rushclap_private_messages', JSON.stringify(INITIAL_PM));
      return INITIAL_PM;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return INITIAL_PM;
    }
  },

  sendPrivateMessage(senderId: string, receiverId: string, content: string): PrivateMessage {
    const messages = this.getPrivateMessages(senderId);
    const newMessage: PrivateMessage = {
      id: 'msg_' + Date.now().toString(),
      senderId,
      receiverId,
      content,
      createdAt: new Date().toISOString(),
      read: false
    };
    messages.push(newMessage);
    localStorage.setItem('rushclap_private_messages', JSON.stringify(messages));
    return newMessage;
  },

  markMessagesAsRead(currentUserId: string, otherUserId: string) {
    const messages = this.getPrivateMessages(currentUserId);
    const updated = messages.map(m => {
      if (m.senderId === otherUserId && m.receiverId === currentUserId) {
        return { ...m, read: true };
      }
      return m;
    });
    localStorage.setItem('rushclap_private_messages', JSON.stringify(updated));
  },

  // Post & Moment edition
  editPost(postId: string, content: string, imageUrl?: string): Post[] {
    const posts = getLocalState('posts', INITIAL_POSTS);
    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, content, imageUrl: imageUrl !== undefined ? imageUrl : p.imageUrl };
      }
      return p;
    });
    saveLocalState('posts', updated);
    return updated;
  },

  editMoment(momentId: string, caption: string): Moment[] {
    const moments = getLocalState('moments', INITIAL_MOMENTS);
    const updated = moments.map(m => {
      if (m.id === momentId) {
        return { ...m, caption };
      }
      return m;
    });
    saveLocalState('moments', updated);
    return updated;
  },

  updateBubble(bubbleId: string, name: string, description: string, coverUrl: string): Bubble[] {
    const bubbles = getLocalState('bubbles', INITIAL_BUBBLES);
    const updated = bubbles.map(b => {
      if (b.id === bubbleId) {
        return { ...b, name, description, coverUrl };
      }
      return b;
    });
    saveLocalState('bubbles', updated);
    return updated;
  },

  createBubble(name: string, description: string, category: string, icon: string, coverUrl?: string, creatorId?: string): Bubble {
    const bubbles = getLocalState('bubbles', INITIAL_BUBBLES);
    const newBubble: Bubble = {
      id: 'b_' + Date.now().toString(),
      name,
      description,
      category: (category || 'geral') as any,
      icon: icon || 'Sparkles',
      color: 'pink',
      bgClass: 'bg-pink-50 dark:bg-pink-950/20',
      textClass: 'text-pink-600 dark:text-pink-400',
      borderClass: 'border-pink-200 dark:border-pink-900/50',
      memberCount: 1,
      coverUrl: coverUrl || 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=80',
      creatorId: creatorId || 'mock_id'
    };
    const updated = [...bubbles, newBubble];
    saveLocalState('bubbles', updated);

    if (isRealFirebase && db) {
      setDoc(doc(db, 'bubbles', newBubble.id), newBubble).catch((e: any) => console.error('Error writing bubble to Firestore:', e));
    }
    return newBubble;
  },

  getLiveMessages(bubbleId: string): LiveMessage[] {
    const raw = localStorage.getItem(`rushclap_live_messages_${bubbleId}`);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    
    // Seed messages
    const defaultMessages: LiveMessage[] = [
      {
        id: 'lm1',
        bubbleId,
        senderId: 'user_susan',
        senderName: 'Susan Jacob',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        content: 'Bem-vindos à nossa sala de bate-papo em tempo real! 🎉 Sintam-se à vontade para compartilhar ideias legais.',
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString()
      },
      {
        id: 'lm2',
        bubbleId,
        senderId: 'user_alan',
        senderName: 'Alan Turing',
        senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        content: 'E aí pessoal! Conversas ao vivo por aqui são incríveis! 🚀',
        createdAt: new Date(Date.now() - 1800 * 1000).toISOString()
      }
    ];
    
    localStorage.setItem(`rushclap_live_messages_${bubbleId}`, JSON.stringify(defaultMessages));
    return defaultMessages;
  },

  sendLiveMessage(bubbleId: string, sender: User, content: string): LiveMessage {
    const messages = this.getLiveMessages(bubbleId);
    const newMessage: LiveMessage = {
      id: 'lm_' + Date.now().toString(),
      bubbleId,
      senderId: sender.uid,
      senderName: sender.name,
      senderAvatar: sender.avatarUrl,
      content,
      createdAt: new Date().toISOString()
    };
    const updated = [...messages, newMessage];
    localStorage.setItem(`rushclap_live_messages_${bubbleId}`, JSON.stringify(updated));

    if (isRealFirebase && db) {
      setDoc(doc(db, 'live_messages', newMessage.id), newMessage).catch((e: any) => console.error('Error writing live message:', e));
    }
    return newMessage;
  },

  // Orkut Reputation
  getReputation(userId: string): { reliability: number, coolness: number, sexiness: number } {
    const raw = localStorage.getItem(`rush_reputation_${userId}`);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const initialRatings: Record<string, { reliability: number, coolness: number, sexiness: number }> = {
      'user_susan': { reliability: 3, coolness: 3, sexiness: 2 },
      'user_alan': { reliability: 2, coolness: 3, sexiness: 1 },
      'user_john': { reliability: 3, coolness: 2, sexiness: 3 },
      'gamer_chris': { reliability: 1, coolness: 3, sexiness: 2 },
    };
    const defaultRep = initialRatings[userId] || { reliability: 2, coolness: 2, sexiness: 2 };
    localStorage.setItem(`rush_reputation_${userId}`, JSON.stringify(defaultRep));
    return defaultRep;
  },

  voteReputation(userId: string, type: 'reliability' | 'coolness' | 'sexiness', value: number): { reliability: number, coolness: number, sexiness: number } {
    const current = this.getReputation(userId);
    current[type] = Math.min(3, Math.max(0, value));
    localStorage.setItem(`rush_reputation_${userId}`, JSON.stringify(current));
    return current;
  },

  // Notification management (mimics push notification center)
  getNotifications(userId: string): AppNotification[] {
    const raw = localStorage.getItem(`rush_notifications_${userId}`);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    const initial = [
      {
        id: 'n_init_1',
        userId,
        senderId: 'user_susan',
        senderName: 'Susan Jacob',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        type: 'friend_request' as const,
        title: 'Solicitação de Amizade 👥',
        content: 'Susan Jacob te enviou uma solicitação de amizade. Deseja aceitar?',
        read: false,
        createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
      },
      {
        id: 'n_init_2',
        userId,
        senderId: 'user_john',
        senderName: 'Gabriel Reis',
        senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        type: 'like' as const,
        title: 'Curtiu seu post ❤️',
        content: 'Gabriel Reis curtiu o seu primeiro pensamento no Mural.',
        read: false,
        createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        postId: 'p3'
      },
      {
        id: 'n_init_3',
        userId,
        senderId: 'user_alan',
        senderName: 'Alan Creative',
        senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        type: 'comment' as const,
        title: 'Comentou no seu post 💬',
        content: 'Alan Creative comentou: "Cara, ficou muito bom! Parabéns pelo build!"',
        read: true,
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        postId: 'p3'
      }
    ];
    localStorage.setItem(`rush_notifications_${userId}`, JSON.stringify(initial));
    return initial;
  },

  addNotification(userId: string, senderId: string, senderName: string, senderAvatar: string, type: 'like' | 'comment' | 'friend_request' | 'friend_accept' | 'bubble_invite' | 'system', title: string, content: string, postId?: string): AppNotification {
    const list = this.getNotifications(userId);
    const newNotif: AppNotification = {
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      userId,
      senderId,
      senderName,
      senderAvatar,
      type,
      title,
      content,
      read: false,
      createdAt: new Date().toISOString(),
      postId
    };
    list.unshift(newNotif);
    localStorage.setItem(`rush_notifications_${userId}`, JSON.stringify(list));
    return newNotif;
  },

  markNotificationsAsRead(userId: string) {
    const list = this.getNotifications(userId);
    const updated = list.map(n => ({ ...n, read: true }));
    localStorage.setItem(`rush_notifications_${userId}`, JSON.stringify(updated));
  },

  acceptFriendRequest(userId: string, notifId: string, senderId: string) {
    this.toggleFollow(userId, senderId);
    this.toggleFollow(senderId, userId);
    
    const list = this.getNotifications(userId);
    const updated = list.map(n => {
      if (n.id === notifId) {
        return { ...n, type: 'friend_accept' as const, content: `Você aceitou a solicitação de amizade de ${n.senderName}! 🤝` };
      }
      return n;
    });
    localStorage.setItem(`rush_notifications_${userId}`, JSON.stringify(updated));

    const current = this.getCurrentUser();
    if (current) {
      this.addNotification(
        senderId,
        userId,
        current.name,
        current.avatarUrl,
        'friend_accept',
        'Amizade aceita! 🤝',
        `${current.name} aceitou sua solicitação de amizade! Agora vocês são amigos.`
      );
    }
  },

  rejectFriendRequest(userId: string, notifId: string) {
    const list = this.getNotifications(userId);
    const updated = list.filter(n => n.id !== notifId);
    localStorage.setItem(`rush_notifications_${userId}`, JSON.stringify(updated));
  },

  toggleFollow(userId: string, targetId: string): boolean {
    const keyFollowing = `rush_following_${userId}`;
    const keyFollowers = `rush_followers_${targetId}`;

    const followingRaw = localStorage.getItem(keyFollowing);
    let following: string[] = [];
    if (followingRaw) {
      try { following = JSON.parse(followingRaw); } catch (e) {}
    }

    const followersRaw = localStorage.getItem(keyFollowers);
    let followers: string[] = [];
    if (followersRaw) {
      try { followers = JSON.parse(followersRaw); } catch (e) {}
    }

    const index = following.indexOf(targetId);
    let isNowFollowing = false;
    if (index >= 0) {
      following.splice(index, 1);
      const followerIdx = followers.indexOf(userId);
      if (followerIdx >= 0) followers.splice(followerIdx, 1);
      isNowFollowing = false;
    } else {
      following.push(targetId);
      if (!followers.includes(userId)) {
        followers.push(userId);
      }
      isNowFollowing = true;

      const current = this.getCurrentUser();
      if (current) {
        this.addNotification(
          targetId,
          userId,
          current.name,
          current.avatarUrl,
          'friend_request',
          'Novo seguidor! 👥',
          `${current.name} começou a seguir você no Rush.`
        );
      }
    }

    localStorage.setItem(keyFollowing, JSON.stringify(following));
    localStorage.setItem(keyFollowers, JSON.stringify(followers));

    const current = this.getCurrentUser();
    if (current && current.uid === userId) {
      current.following = following;
      this.saveUserLocally(current);
    }

    return isNowFollowing;
  },

  isFollowing(userId: string, targetId: string): boolean {
    const keyFollowing = `rush_following_${userId}`;
    const followingRaw = localStorage.getItem(keyFollowing);
    if (!followingRaw) return false;
    try {
      const following: string[] = JSON.parse(followingRaw);
      return following.includes(targetId);
    } catch {
      return false;
    }
  },

  getFollowersCount(userId: string): number {
    const keyFollowers = `rush_followers_${userId}`;
    const followersRaw = localStorage.getItem(keyFollowers);
    if (!followersRaw) {
      const defaultCounts: Record<string, number> = {
        'user_susan': 240,
        'user_alan': 135,
        'user_john': 310,
        'gamer_chris': 90
      };
      return defaultCounts[userId] || 0;
    }
    try {
      const followers: string[] = JSON.parse(followersRaw);
      return followers.length;
    } catch {
      return 0;
    }
  },

  getFollowingCount(userId: string): number {
    const keyFollowing = `rush_following_${userId}`;
    const followingRaw = localStorage.getItem(keyFollowing);
    if (!followingRaw) {
      const defaultCounts: Record<string, number> = {
        'user_susan': 180,
        'user_alan': 95,
        'user_john': 140,
        'gamer_chris': 45
      };
      return defaultCounts[userId] || 0;
    }
    try {
      const following: string[] = JSON.parse(followingRaw);
      return following.length;
    } catch {
      return 0;
    }
  },

  updateAccountSettings(userId: string, data: { name: string, username: string, phone: string, bio: string, passwordMock?: string, avatarUrl?: string }): User {
    const curUser = this.getCurrentUser();
    if (curUser && curUser.uid === userId) {
      curUser.name = data.name;
      curUser.username = data.username.startsWith('@') ? data.username : `@${data.username}`;
      curUser.phone = data.phone;
      curUser.bio = data.bio;
      if (data.avatarUrl) {
        curUser.avatarUrl = data.avatarUrl;
      }
      if (data.passwordMock) {
        curUser.passwordMock = data.passwordMock;
      }
      this.saveUserLocally(curUser);

      const users = this.getRegisteredUsers();
      const updatedUsers = users.map((u: any) => {
        if (u.uid === userId) {
          return {
            ...u,
            name: data.name,
            password: data.passwordMock || u.password,
            userObject: curUser
          };
        }
        return u;
      });
      localStorage.setItem('rush_registered_users', JSON.stringify(updatedUsers));

      this.updateProfile(userId, curUser.name, curUser.username, curUser.avatarUrl);

      return curUser;
    }
    return curUser!;
  }
};


'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  ShoppingBag,
  ShoppingCart,
  User,
  Plus,
  X,
  Sparkles,
  Award,
  Package,
  ShieldCheck,
  Phone,
  ChevronRight,
  MapPin,
  CheckCircle2,
  Search,
  MessageCircle,
  Shield,
  LogIn,
  LogOut,
  Edit3,
  Mail,
  HelpCircle,
  ArrowRight,
  Trash2,
  Clock,
  Send,
  ChevronDown,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { GoogleIcon } from '@/components/icons/GoogleIcon';
import { useIsMounted } from '@/lib/useIsMounted';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, getDocs, doc, setDoc, serverTimestamp } from 'firebase/firestore';

export interface UserInquiryItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  productTitle: string;
  productImage?: string;
  quantity: number;
  totalPrice: number;
  status: 'In Review' | 'Artisan Assigned' | 'In Weaving / Metal Crafting' | 'Dispatched';
  createdAt: string;
}

export default function BottomNav() {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  
  // Profile Drawer Active Sub-Tab: 'info' | 'cart' | 'inquiries' | 'help'
  const [activeTab, setActiveTab] = useState<'info' | 'cart' | 'inquiries' | 'help'>('info');
  
  // Extra Full-View Pages Triggered from Help & Contact Buttons
  const [extraHelpPageOpen, setExtraHelpPageOpen] = useState(false);
  const [extraContactPageOpen, setExtraContactPageOpen] = useState(false);

  // Inquiries State
  const [userInquiries, setUserInquiries] = useState<UserInquiryItem[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Profile Edit State
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [nameSaveMsg, setNameSaveMsg] = useState(false);

  // FAQ Accordion Open State inside Extra Help Page
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Contact Form inside Extra Contact Page
  const [contactFormName, setContactFormName] = useState('');
  const [contactFormEmail, setContactFormEmail] = useState('');
  const [contactFormPhone, setContactFormPhone] = useState('');
  const [contactFormMsg, setContactFormMsg] = useState('');
  const [contactSuccessMsg, setContactSuccessMsg] = useState(false);

  const { cartItems, cartCount, cartSubtotal, cartOpen, setCartOpen, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user, profile, isAdmin, logout, signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();

  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [domainCopied, setDomainCopied] = useState(false);
  const mounted = useIsMounted();

  // Email/Password sign-in/up drawer toggle
  const [showEmailAuth, setShowEmailAuth] = useState(false);
  const [emailAuthMode, setEmailAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmailInput, setAuthEmailInput] = useState('');
  const [authPasswordInput, setAuthPasswordInput] = useState('');
  const [authNameInput, setAuthNameInput] = useState('');
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  const handleGoogleSignIn = async (useRedirect = false) => {
    setIsSigningInGoogle(true);
    setAuthErrorMsg(null);
    setAuthErrorCode(null);
    setUnauthorizedDomain(null);
    try {
      await signInWithGoogle(useRedirect);
    } catch (err: any) {
      console.warn('Google Sign In caught in BottomNav:', err);
      const code = err?.code || '';
      setAuthErrorCode(code);
      if (code === 'auth/unauthorized-domain' || err?.domain) {
        setUnauthorizedDomain(err?.domain || (typeof window !== 'undefined' ? window.location.hostname : ''));
      }
      setAuthErrorMsg(err?.message || 'Google Sign-In failed');
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingEmail(true);
    setAuthErrorMsg(null);
    try {
      if (emailAuthMode === 'signup') {
        await signUpWithEmail(authEmailInput, authPasswordInput, authNameInput);
      } else {
        await signInWithEmail(authEmailInput, authPasswordInput);
      }
      setShowEmailAuth(false);
    } catch (err: any) {
      setAuthErrorMsg(err?.message || 'Authentication failed');
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  const copyDomainToClipboard = () => {
    const domain = unauthorizedDomain || (typeof window !== 'undefined' ? window.location.hostname : '');
    if (domain) {
      navigator.clipboard.writeText(domain);
      setDomainCopied(true);
      setTimeout(() => setDomainCopied(false), 2500);
    }
  };

  const isHome = pathname === '/' && !cartOpen && !profileOpen;
  const isShop = pathname === '/collections' && !cartOpen && !profileOpen;
  const isCart = cartOpen;
  const isProfile = profileOpen;

  // Sync displayed name
  useEffect(() => {
    if (profile?.displayName || user?.displayName) {
      queueMicrotask(() => {
        setEditedName(profile?.displayName || user?.displayName || '');
      });
    }
  }, [profile, user]);

  // Fetch or setup User Inquiries
  useEffect(() => {
    if (!user) {
      queueMicrotask(() => {
        setUserInquiries([]);
      });
      return;
    }

    const fetchInquiries = async () => {
      setLoadingInquiries(true);
      try {
        const q = query(
          collection(db, 'inquiries'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        const items: UserInquiryItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            userId: data.userId || user.uid,
            userName: data.userName || user.displayName || 'Patron',
            userEmail: data.userEmail || user.email || '',
            userPhone: data.userPhone || '',
            productTitle: data.productTitle || 'Assam Handicraft Item',
            productImage: data.productImage || '',
            quantity: data.quantity || 1,
            totalPrice: data.totalPrice || 0,
            status: data.status || 'In Review',
            createdAt: data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleDateString('en-IN')
              : 'Recent',
          });
        });

        setUserInquiries(items);
      } catch (err) {
        // Fallback gracefully
        setUserInquiries([]);
      } finally {
        setLoadingInquiries(false);
      }
    };

    fetchInquiries();
  }, [user, profile]);

  // Determine current active section for bottom dock pill animation
  let currentActive: 'home' | 'shop' | 'cart' | 'profile' = 'home';
  if (isProfile) {
    currentActive = 'profile';
  } else if (isCart) {
    currentActive = 'cart';
  } else if (isShop) {
    currentActive = 'shop';
  } else {
    currentActive = 'home';
  }

  const handleTabClick = (tab: 'home' | 'shop' | 'cart' | 'profile') => {
    if (tab === 'cart') {
      setProfileOpen(false);
      setCartOpen(true);
    } else if (tab === 'profile') {
      setCartOpen(false);
      setProfileOpen(true);
    } else {
      setCartOpen(false);
      setProfileOpen(false);
    }
  };

  const handleSaveName = async () => {
    if (!editedName.trim() || !user) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { displayName: editedName.trim(), updatedAt: serverTimestamp() }, { merge: true });
      setIsEditingName(false);
      setNameSaveMsg(true);
      setTimeout(() => setNameSaveMsg(false), 3000);
    } catch (e) {
      console.warn('Profile name update notice:', e);
      setIsEditingName(false);
    }
  };

  const handleSendContactMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccessMsg(true);
    setTimeout(() => {
      setContactSuccessMsg(false);
      setContactFormMsg('');
    }, 4000);
  };

  return (
    <>
      {/* ========================================================= */}
      {/* FLOATING PILL BOTTOM NAVIGATION BAR                       */}
      {/* ========================================================= */}
      <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 select-none pointer-events-auto">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Main Floating Capsule Dock Container */}
          <nav
            aria-label="Bottom Navigation"
            className="relative flex items-center bg-[#EBF0F5]/90 backdrop-blur-xl p-1.5 rounded-full border border-white/80 shadow-[0_12px_36px_rgba(0,0,0,0.12)] ring-1 ring-black/5"
          >
            {/* 1. HOME TAB */}
            <Link
              href="/"
              onClick={() => handleTabClick('home')}
              className="relative focus:outline-none"
              aria-label="Home"
            >
              <div className="relative px-3.5 py-2 rounded-full flex items-center justify-center transition-all cursor-pointer">
                {currentActive === 'home' && (
                  <motion.div
                    layoutId="floatingNavPill"
                    className="absolute inset-0 bg-white rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.08)] border border-neutral-100"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <Home
                    className={`w-5 h-5 transition-colors ${
                      currentActive === 'home' ? 'text-[#617b54] stroke-[2.3]' : 'text-neutral-500 hover:text-neutral-800 stroke-[1.8]'
                    }`}
                  />
                  {currentActive === 'home' && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xs font-extrabold text-[#617b54] tracking-tight"
                    >
                      Home
                    </motion.span>
                  )}
                </div>
              </div>
            </Link>

            {/* 2. SHOP TAB */}
            <Link
              href="/collections"
              onClick={() => handleTabClick('shop')}
              className="relative focus:outline-none"
              aria-label="Shop Collections"
            >
              <div className="relative px-3.5 py-2 rounded-full flex items-center justify-center transition-all cursor-pointer">
                {currentActive === 'shop' && (
                  <motion.div
                    layoutId="floatingNavPill"
                    className="absolute inset-0 bg-white rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.08)] border border-neutral-100"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <ShoppingBag
                    className={`w-5 h-5 transition-colors ${
                      currentActive === 'shop' ? 'text-[#617b54] stroke-[2.3]' : 'text-neutral-500 hover:text-neutral-800 stroke-[1.8]'
                    }`}
                  />
                  {currentActive === 'shop' && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xs font-extrabold text-[#617b54] tracking-tight"
                    >
                      Shop
                    </motion.span>
                  )}
                </div>
              </div>
            </Link>

            {/* 3. CART TAB */}
            <button
              onClick={() => handleTabClick('cart')}
              className="relative focus:outline-none cursor-pointer"
              aria-label="View Cart"
            >
              <div className="relative px-3.5 py-2 rounded-full flex items-center justify-center transition-all">
                {currentActive === 'cart' && (
                  <motion.div
                    layoutId="floatingNavPill"
                    className="absolute inset-0 bg-white rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.08)] border border-neutral-100"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <div className="relative">
                    <ShoppingCart
                      className={`w-5 h-5 transition-colors ${
                        currentActive === 'cart' ? 'text-[#617b54] stroke-[2.3]' : 'text-neutral-500 hover:text-neutral-800 stroke-[1.8]'
                      }`}
                    />
                    {mounted && cartCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 bg-[#617b54] text-white font-black text-[9px] min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center shadow-sm">
                        {cartCount}
                      </span>
                    )}
                  </div>
                  {currentActive === 'cart' && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xs font-extrabold text-[#617b54] tracking-tight"
                    >
                      Cart
                    </motion.span>
                  )}
                </div>
              </div>
            </button>

            {/* 4. PROFILE TAB */}
            <button
              onClick={() => handleTabClick('profile')}
              className="relative focus:outline-none cursor-pointer"
              aria-label="User Profile"
            >
              <div className="relative px-3.5 py-2 rounded-full flex items-center justify-center transition-all">
                {currentActive === 'profile' && (
                  <motion.div
                    layoutId="floatingNavPill"
                    className="absolute inset-0 bg-white rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.08)] border border-neutral-100"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <User
                    className={`w-5 h-5 transition-colors ${
                      currentActive === 'profile' ? 'text-[#617b54] stroke-[2.3]' : 'text-neutral-500 hover:text-neutral-800 stroke-[1.8]'
                    }`}
                  />
                  {currentActive === 'profile' && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-xs font-extrabold text-[#617b54] tracking-tight"
                    >
                      Profile
                    </motion.span>
                  )}
                </div>
              </div>
            </button>
          </nav>

          {/* CIRCULAR GREEN ACTION BUTTON (+) */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setQuickActionOpen(!quickActionOpen)}
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white shadow-[0_6px_20px_rgba(97,123,84,0.45)] transition-all cursor-pointer border-2 border-white/60 ${
                quickActionOpen
                  ? 'bg-neutral-900 rotate-45'
                  : 'bg-gradient-to-tr from-[#4d6343] via-[#617b54] to-[#7a9a6b]'
              }`}
              aria-label="Quick Actions Menu"
              title="Quick Actions Menu"
            >
              <Plus className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </motion.button>

            {/* QUICK ACTIONS FLOATING MENU */}
            <AnimatePresence>
              {quickActionOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, y: 10 }}
                  className="absolute bottom-14 right-0 w-56 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-neutral-200/90 p-2 z-50 space-y-1 text-neutral-800 text-xs font-bold"
                >
                  <Link
                    href="/collections"
                    onClick={() => setQuickActionOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#F2F6F0] text-neutral-800 hover:text-[#617b54] transition-colors"
                  >
                    <Search className="w-4 h-4 text-[#617b54]" />
                    <span>Search Handicrafts</span>
                  </Link>

                  {/* ADMIN PANEL LINK - Strictly hidden unless user is logged in as admin */}
                  {user && isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setQuickActionOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#617b54]/10 hover:bg-[#617b54]/20 text-[#617b54] font-extrabold transition-colors"
                    >
                      <Shield className="w-4 h-4 text-[#617b54]" />
                      <span>Admin Control Panel</span>
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setQuickActionOpen(false);
                      setCartOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#F2F6F0] text-neutral-800 hover:text-[#617b54] transition-colors text-left cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 text-[#617b54]" />
                    <span>View Shopping Cart ({cartCount})</span>
                  </button>

                  <button
                    onClick={() => {
                      setQuickActionOpen(false);
                      setProfileOpen(true);
                      setActiveTab('help');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#F2F6F0] text-neutral-800 hover:text-[#617b54] transition-colors text-left cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#617b54]" />
                    <span>Artisan Support Desk</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* PROFILE DRAWER MODAL (OPENS 80%-85% HEIGHT ON SCREEN)     */}
      {/* 1. Personal Info, 2. My Cart, 3. Recent Inquiries, 4. Help & Contact */}
      {/* ========================================================= */}
      <AnimatePresence>
        {profileOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProfileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Sheet Container - FORCED TO 82-85% VIEWPORT HEIGHT */}
            <motion.div
              initial={{ opacity: 0, y: 120 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 120 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full sm:max-w-xl bg-white rounded-t-[28px] sm:rounded-[24px] shadow-2xl border border-neutral-200/80 overflow-hidden z-10 h-[82vh] sm:h-[85vh] flex flex-col"
            >
              {/* Top Handle on Mobile */}
              <div className="w-full flex items-center justify-center pt-3 pb-1 sm:hidden shrink-0">
                <div className="w-12 h-1 bg-neutral-300 rounded-full" />
              </div>

              {/* Profile Card Header */}
              <div className="relative px-6 pt-5 pb-5 bg-gradient-to-br from-[#1E1B18] via-[#2A241F] to-[#3B322B] text-white shrink-0">
                <button
                  onClick={() => setProfileOpen(false)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white transition-all cursor-pointer"
                  aria-label="Close Profile"
                >
                  <X className="w-4 h-4" />
                </button>

                {user ? (
                  <div className="flex items-center gap-4">
                    {/* Avatar with verification badge */}
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#4d6343] via-[#617b54] to-[#7a9a6b] flex items-center justify-center text-white text-xl font-black shadow-lg ring-2 ring-white/20">
                        {user.email ? user.email.slice(0, 2).toUpperCase() : 'RA'}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#617b54] text-white flex items-center justify-center shadow-md text-[10px] font-bold" title="Verified Member">
                        {isAdmin ? <Shield className="w-3 h-3 text-amber-200" /> : <Sparkles className="w-3 h-3 text-emerald-200" />}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold tracking-wide text-white truncate">
                          {profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Authenticated User'}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase shrink-0 ${
                          isAdmin
                            ? 'bg-amber-400/20 border border-amber-400 text-amber-300'
                            : 'bg-[#617b54]/30 border border-[#617b54]/60 text-emerald-300'
                        }`}>
                          {isAdmin ? 'ADMIN' : 'CUSTOMER'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 mt-0.5 truncate font-mono">
                        {user.email}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-emerald-400 font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{isAdmin ? 'Full Catalog Admin Authority' : 'Verified Assam Crafts Patron'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                      <User className="w-6 h-6 text-neutral-200" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-extrabold tracking-wide text-white">
                        User Account & Profile
                      </h3>
                      <p className="text-xs text-neutral-300 mt-0.5">
                        Sign in to view your profile details & role
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* TABS NAVIGATION BAR (4 TAB SUB-PAGES) */}
              <div className="grid grid-cols-4 border-b border-neutral-100 bg-neutral-50/90 text-center text-[11px] font-bold text-neutral-600 select-none shrink-0">
                <button
                  onClick={() => setActiveTab('info')}
                  className={`py-3 px-1 relative transition-colors cursor-pointer ${
                    activeTab === 'info' ? 'text-[#617b54] bg-white font-extrabold' : 'hover:text-neutral-900'
                  }`}
                >
                  Personal Info
                  {activeTab === 'info' && (
                    <motion.div
                      layoutId="profileTabLine"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#617b54]"
                    />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('cart')}
                  className={`py-3 px-1 relative transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    activeTab === 'cart' ? 'text-[#617b54] bg-white font-extrabold' : 'hover:text-neutral-900'
                  }`}
                >
                  <span>My Cart</span>
                  {cartCount > 0 && (
                    <span className="bg-[#617b54] text-white text-[9px] font-black px-1.5 py-0.2 rounded-full">
                      {cartCount}
                    </span>
                  )}
                  {activeTab === 'cart' && (
                    <motion.div
                      layoutId="profileTabLine"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#617b54]"
                    />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('inquiries')}
                  className={`py-3 px-1 relative transition-colors cursor-pointer ${
                    activeTab === 'inquiries' ? 'text-[#617b54] bg-white font-extrabold' : 'hover:text-neutral-900'
                  }`}
                >
                  Inquiries
                  {activeTab === 'inquiries' && (
                    <motion.div
                      layoutId="profileTabLine"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#617b54]"
                    />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('help')}
                  className={`py-3 px-1 relative transition-colors cursor-pointer ${
                    activeTab === 'help' ? 'text-[#617b54] bg-white font-extrabold' : 'hover:text-neutral-900'
                  }`}
                >
                  Help & Contact
                  {activeTab === 'help' && (
                    <motion.div
                      layoutId="profileTabLine"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#617b54]"
                    />
                  )}
                </button>
              </div>

              {/* TAB SUB-PAGES BODY */}
              <div className="p-5 overflow-y-auto space-y-4 text-neutral-800 text-xs flex-1">
                {/* 1. PERSONAL INFO TAB PAGE */}
                {activeTab === 'info' && (
                  <div className="space-y-4 text-left">
                    {!user ? (
                      <div className="p-5 bg-[#FAF5EC] border border-[#eedec9] rounded-2xl space-y-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-[#617b54]/10 text-[#617b54] flex items-center justify-center mx-auto border border-[#D2E0CD]">
                          <User className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-neutral-900 text-sm">Sign In or Sign Up</h4>
                          <p className="text-xs text-neutral-600 max-w-sm mx-auto leading-relaxed">
                            Sign in with your Google account to sync custom craft inquiries, access orders, or unlock the Admin Control Panel if your email has admin authority.
                          </p>
                        </div>

                        {/* Error Alert Banner */}
                        {authErrorMsg && (
                          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-left space-y-2">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                              <div className="flex-1 font-semibold leading-relaxed">
                                {authErrorMsg}
                              </div>
                            </div>

                            {/* Unauthorized Domain Guide & Copy Helper */}
                            {unauthorizedDomain && (
                              <div className="bg-white/80 p-2.5 rounded-lg border border-red-200/60 space-y-2 mt-1">
                                <p className="text-[11px] text-neutral-600 font-normal">
                                  To enable Google OAuth on this domain in Firebase Console, add this exact host:
                                </p>
                                <div className="flex items-center gap-1.5 bg-neutral-100 p-1.5 rounded text-[10px] font-mono font-bold text-neutral-800 break-all select-all">
                                  <span className="flex-1">{unauthorizedDomain}</span>
                                  <button
                                    type="button"
                                    onClick={copyDomainToClipboard}
                                    className="p-1 px-2 bg-white rounded border border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-sans font-bold flex items-center gap-1 text-[10px] shrink-0 cursor-pointer"
                                  >
                                    {domainCopied ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-600" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <div className="text-[10px] text-neutral-500 font-medium">
                                  Firebase Console &rarr; rupohi-axom &rarr; Authentication &rarr; Settings &rarr; Authorized Domains &rarr; Add Domain
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleGoogleSignIn(true)}
                                  className="w-full py-1.5 bg-neutral-800 hover:bg-black text-white text-[11px] font-bold rounded-md transition-colors mt-1"
                                >
                                  Try Sign In with Full-Page Redirect
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Primary Google Sign-in / Sign-up Button */}
                        <button
                          disabled={isSigningInGoogle}
                          onClick={() => handleGoogleSignIn(false)}
                          className="w-full py-3 px-4 bg-white hover:bg-neutral-50 active:scale-[0.99] text-neutral-800 font-extrabold text-xs rounded-xl border border-neutral-300 shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                        >
                          {isSigningInGoogle ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-[#617b54]" />
                              <span>Connecting to Google...</span>
                            </>
                          ) : (
                            <>
                              <GoogleIcon className="w-4.5 h-4.5 shrink-0" />
                              <span>Sign In / Sign Up with Google</span>
                            </>
                          )}
                        </button>

                        {/* Divider */}
                        <div className="relative flex items-center justify-center pt-1 pb-1">
                          <div className="border-t border-neutral-200/80 w-full" />
                          <span className="bg-[#FAF5EC] px-2 text-[10px] text-neutral-400 font-bold uppercase tracking-wider absolute">
                            Or Email & Password
                          </span>
                        </div>

                        {/* Email / Password Toggle Button */}
                        {!showEmailAuth ? (
                          <button
                            type="button"
                            onClick={() => setShowEmailAuth(true)}
                            className="w-full py-2.5 px-3 bg-white/70 hover:bg-white text-neutral-700 font-bold text-xs rounded-xl border border-neutral-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#617b54]" />
                            <span>Continue with Email & Password</span>
                          </button>
                        ) : (
                          <form onSubmit={handleEmailAuthSubmit} className="bg-white p-3.5 rounded-xl border border-neutral-200 space-y-2.5 text-left animate-in fade-in duration-200">
                            {/* Toggle Sign In / Sign Up tabs */}
                            <div className="grid grid-cols-2 bg-neutral-100 p-0.5 rounded-lg text-center text-[10px] font-bold">
                              <button
                                type="button"
                                onClick={() => setEmailAuthMode('login')}
                                className={`py-1 rounded-md transition-all ${
                                  emailAuthMode === 'login' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
                                }`}
                              >
                                Sign In
                              </button>
                              <button
                                type="button"
                                onClick={() => setEmailAuthMode('signup')}
                                className={`py-1 rounded-md transition-all ${
                                  emailAuthMode === 'signup' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
                                }`}
                              >
                                Create Account
                              </button>
                            </div>

                            {emailAuthMode === 'signup' && (
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                                  Full Name
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={authNameInput}
                                  onChange={(e) => setAuthNameInput(e.target.value)}
                                  placeholder="Your Name"
                                  className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                                />
                              </div>
                            )}

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                                Email Address
                              </label>
                              <input
                                type="email"
                                required
                                value={authEmailInput}
                                onChange={(e) => setAuthEmailInput(e.target.value)}
                                placeholder="name@example.com"
                                className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                                Password
                              </label>
                              <input
                                type="password"
                                required
                                minLength={6}
                                value={authPasswordInput}
                                onChange={(e) => setAuthPasswordInput(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={isSubmittingEmail}
                              className="w-full py-2 bg-[#617b54] hover:bg-[#4d6343] text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                            >
                              {isSubmittingEmail && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                              <span>{emailAuthMode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                            </button>
                          </form>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Name Save Banner Toast */}
                        {nameSaveMsg && (
                          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Profile name updated successfully!</span>
                          </div>
                        )}

                        {/* Profile Info Cards */}
                        <div className="bg-neutral-50 p-3.5 rounded-xl border border-neutral-200/90 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                              Account Details
                            </span>
                            {!isEditingName && (
                              <button
                                onClick={() => setIsEditingName(true)}
                                className="flex items-center gap-1 text-[11px] font-bold text-[#617b54] hover:text-[#4d6343] transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit Name</span>
                              </button>
                            )}
                          </div>

                          {/* Full Name Field */}
                          <div>
                            <span className="text-[10px] font-bold text-neutral-500 block">Full Display Name:</span>
                            {isEditingName ? (
                              <div className="flex items-center gap-2 mt-1">
                                <input
                                  type="text"
                                  value={editedName}
                                  onChange={(e) => setEditedName(e.target.value)}
                                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold"
                                />
                                <button
                                  onClick={handleSaveName}
                                  className="px-3 py-1.5 bg-[#617b54] text-white text-xs font-bold rounded-lg hover:bg-[#4d6343] transition-colors cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setIsEditingName(false)}
                                  className="px-2.5 py-1.5 bg-neutral-200 text-neutral-700 text-xs font-bold rounded-lg hover:bg-neutral-300 transition-colors cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <p className="text-sm font-extrabold text-neutral-900 mt-0.5">
                                {profile?.displayName || user.displayName || 'Patron User'}
                              </p>
                            )}
                          </div>

                          {/* Email Field */}
                          <div>
                            <span className="text-[10px] font-bold text-neutral-500 block">Registered Email:</span>
                            <p className="text-xs font-mono font-bold text-neutral-800 mt-0.5">
                              {user.email || 'N/A'}
                            </p>
                          </div>

                          {/* UID Field */}
                          <div>
                            <span className="text-[10px] font-bold text-neutral-500 block">Unique Account UID:</span>
                            <p className="text-[10px] font-mono text-neutral-600 mt-0.5 break-all bg-white p-1.5 rounded border border-neutral-200 select-all">
                              {user.uid}
                            </p>
                          </div>

                          {/* Role Field */}
                          <div className="flex items-center justify-between pt-1 border-t border-neutral-200/60">
                            <div>
                              <span className="text-[10px] font-bold text-neutral-500 block">Member Role:</span>
                              <span className="text-xs font-black text-neutral-900 uppercase tracking-wide">
                                {isAdmin ? 'Store Administrator' : 'Customer Patron'}
                              </span>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                              isAdmin ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}>
                              {isAdmin ? 'Admin' : 'Active Patron'}
                            </span>
                          </div>
                        </div>

                        {/* Direct Admin Link if User is Admin */}
                        {user && isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="w-full flex items-center justify-between p-3.5 rounded-xl border transition-all font-semibold group bg-[#617b54]/10 border-[#617b54]/30 text-[#617b54] hover:bg-[#617b54]/20"
                          >
                            <div className="flex items-center gap-2.5">
                              <Shield className="w-4 h-4 text-[#617b54]" />
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-xs">Open Admin Control Panel</span>
                                <span className="px-1.5 py-0.5 text-[9px] bg-[#617b54] text-white rounded font-bold uppercase">
                                  Full Access
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#617b54] group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. LIVE CART TAB PAGE */}
                {activeTab === 'cart' && (
                  <div className="space-y-3 text-left">
                    <div className="flex items-center justify-between pb-1 border-b border-neutral-200">
                      <span className="font-extrabold text-neutral-900 text-xs">
                        Live Shopping Cart ({cartCount} items)
                      </span>
                      {cartItems.length > 0 && (
                        <button
                          onClick={clearCart}
                          className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear Cart</span>
                        </button>
                      )}
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="p-8 text-center bg-neutral-50 rounded-xl border border-neutral-200 space-y-2">
                        <ShoppingCart className="w-8 h-8 text-neutral-400 mx-auto" />
                        <h4 className="font-bold text-neutral-800 text-xs">Your Cart is Empty</h4>
                        <p className="text-[11px] text-neutral-500">
                          Explore our collection of GI-tagged handlooms, bell metal, and bamboo crafts!
                        </p>
                        <Link
                          href="/collections"
                          onClick={() => setProfileOpen(false)}
                          className="inline-block px-4 py-2 bg-[#617b54] text-white text-xs font-bold rounded-lg transition-colors mt-1"
                        >
                          Browse Collections
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                          {cartItems.map((item) => (
                            <div
                              key={item.product.id}
                              className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center gap-3"
                            >
                              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-neutral-200 shrink-0">
                                <Image
                                  src={item.product.image}
                                  alt={item.product.title}
                                  fill
                                  className="object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <h5 className="font-bold text-neutral-900 text-xs truncate">
                                  {item.product.title}
                                </h5>
                                <p className="text-[11px] font-bold text-[#ac632e]">
                                  ₹{item.product.price.toLocaleString('en-IN')}
                                </p>
                              </div>

                              {/* Quantity Controls */}
                              <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border border-neutral-200 shrink-0">
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                  className="text-neutral-500 hover:text-neutral-900 font-bold px-1 cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="font-bold text-xs w-4 text-center">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                  className="text-neutral-500 hover:text-neutral-900 font-bold px-1 cursor-pointer"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                                title="Remove Item"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Subtotal & Direct Checkout */}
                        <div className="p-3 bg-[#FAF5EC] rounded-xl border border-[#eedec9] space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-neutral-700">Subtotal</span>
                            <span className="font-extrabold text-[#ac632e] text-sm font-mono">
                              ₹{cartSubtotal.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setProfileOpen(false);
                              setCartOpen(true);
                            }}
                            className="w-full py-2 bg-[#617b54] hover:bg-[#4d6343] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>Open Full Cart & Checkout</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. RECENT INQUIRIES HISTORY TAB PAGE */}
                {activeTab === 'inquiries' && (
                  <div className="space-y-3 text-left">
                    <div className="flex items-center justify-between pb-1 border-b border-neutral-200">
                      <span className="font-extrabold text-neutral-900 text-xs">
                        Custom Handloom & Craft Inquiries ({userInquiries.length})
                      </span>
                      <span className="text-[10px] text-neutral-400 font-medium">
                        Real-time status updates
                      </span>
                    </div>

                    {!user ? (
                      <div className="p-6 text-center bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                        <Package className="w-8 h-8 text-neutral-400 mx-auto" />
                        <h4 className="font-bold text-neutral-800 text-xs">Sign In to View Inquiries</h4>
                        <p className="text-[11px] text-neutral-500 max-w-xs mx-auto">
                          Please sign in to track your handloom and craft order inquiries in real-time.
                        </p>
                        <button
                          disabled={isSigningInGoogle}
                          onClick={() => handleGoogleSignIn(false)}
                          className="px-4 py-2.5 bg-white hover:bg-neutral-50 text-neutral-800 font-bold text-xs rounded-xl border border-neutral-300 transition-all shadow-xs flex items-center justify-center gap-2 mx-auto cursor-pointer disabled:opacity-60"
                        >
                          {isSigningInGoogle ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin text-[#617b54]" />
                              <span>Connecting to Google...</span>
                            </>
                          ) : (
                            <>
                              <GoogleIcon className="w-4 h-4 shrink-0" />
                              <span>Sign In with Google</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : loadingInquiries ? (
                      <div className="p-6 text-center text-neutral-500 text-xs font-semibold">
                        Loading your inquiry history...
                      </div>
                    ) : userInquiries.length === 0 ? (
                      <div className="p-6 text-center bg-neutral-50 rounded-xl border border-neutral-200 space-y-2">
                        <Package className="w-8 h-8 text-neutral-400 mx-auto" />
                        <h4 className="font-bold text-neutral-800 text-xs">No Inquiries Found</h4>
                        <p className="text-[11px] text-neutral-500">
                          You haven&apos;t submitted any custom inquiries yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                        {userInquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2 shadow-2xs hover:border-[#617b54]/40 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-extrabold text-neutral-900">
                                {inq.id}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  inq.status === 'In Review'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : inq.status === 'Artisan Assigned'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : inq.status === 'In Weaving / Metal Crafting'
                                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}
                              >
                                {inq.status}
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5">
                              {inq.productImage && (
                                <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-neutral-200 shrink-0">
                                  <Image
                                    src={inq.productImage}
                                    alt={inq.productTitle}
                                    fill
                                    className="object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <h5 className="font-bold text-neutral-800 text-xs truncate">
                                  {inq.productTitle}
                                </h5>
                                <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-0.5">
                                  <span>Qty: {inq.quantity}</span>
                                  <span className="font-bold text-[#ac632e]">
                                    ₹{inq.totalPrice.toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-1.5 border-t border-neutral-200/60 text-[10px] text-neutral-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-neutral-400" />
                                {inq.createdAt}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. HELP & CONTACT TAB PAGE (WITH EXTRA FULL-VIEW BUTTONS) */}
                {activeTab === 'help' && (
                  <div className="space-y-3.5 text-left">
                    <div className="p-3.5 bg-[#FAF5EC] border border-[#eedec9] rounded-xl space-y-2">
                      <h4 className="font-extrabold text-neutral-900 text-xs flex items-center gap-1.5">
                        <Phone className="w-4 h-4 text-[#ac632e]" />
                        <span>Assam Handicraft Support Desk</span>
                      </h4>
                      <p className="text-[11px] text-neutral-600 leading-relaxed">
                        Need assistance with custom handloom weaving dimensions or bulk gifting hampers? Connect directly with our Guwahati artisan coordinators.
                      </p>
                    </div>

                    {/* EXTRA PAGE BUTTON 1: HELP & FAQ */}
                    <button
                      onClick={() => setExtraHelpPageOpen(true)}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white hover:bg-[#F2F6F0] border border-neutral-200/90 shadow-2xs transition-all font-bold text-neutral-900 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#617b54]/10 text-[#617b54] flex items-center justify-center shrink-0">
                          <HelpCircle className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-extrabold">Open Help Center & FAQ Extra Page</span>
                          <span className="text-[10px] text-neutral-500 font-normal">
                            Product specifications, shipping, care guides & return policies
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    {/* EXTRA PAGE BUTTON 2: CONTACT ARTISAN STUDIO */}
                    <button
                      onClick={() => setExtraContactPageOpen(true)}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white hover:bg-[#F2F6F0] border border-neutral-200/90 shadow-2xs transition-all font-bold text-neutral-900 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#ac632e]/10 text-[#ac632e] flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-extrabold">Open Contact Artisan Studio Extra Page</span>
                          <span className="text-[10px] text-neutral-500 font-normal">
                            Direct phone, WhatsApp, email & message form
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    {/* Quick WhatsApp Contact Link */}
                    <a
                      href={`https://wa.me/918638098776?text=${encodeURIComponent('Hello NE CRAFT ❤️ I have a general inquiry about your artisan handicrafts.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs transition-colors shadow-sm"
                    >
                      <WhatsAppIcon variant="monochrome" className="w-4 h-4 text-white" />
                      <span>Chat on WhatsApp (+91 86380 98776)</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Bottom Action Footer */}
              <div className="p-4 border-t border-neutral-100 bg-neutral-50/70 flex items-center justify-between gap-3 shrink-0">
                {user ? (
                  <button
                    onClick={async () => {
                      await logout();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    disabled={isSigningInGoogle}
                    onClick={() => handleGoogleSignIn(false)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold transition-colors cursor-pointer shadow-2xs disabled:opacity-60"
                  >
                    {isSigningInGoogle ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#617b54]" />
                    ) : (
                      <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{isSigningInGoogle ? 'Connecting...' : 'Sign In with Google'}</span>
                  </button>
                )}
                <button
                  onClick={() => setProfileOpen(false)}
                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* EXTRA PAGE 1: HELP & FAQ FULL VIEW OVERLAY                 */}
      {/* ========================================================= */}
      <AnimatePresence>
        {extraHelpPageOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 h-[85vh] max-h-[90vh] flex flex-col text-left"
            >
              <div className="bg-[#617b54] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#e2a878]" />
                  <div>
                    <h3 className="text-base font-extrabold uppercase tracking-wide text-white">
                      NE CRAFT Help & Knowledge Center
                    </h3>
                    <p className="text-[11px] text-white/80 font-medium">
                      Authentic Artisan Craftsmanship & Care Guidelines
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setExtraHelpPageOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-4 text-xs text-neutral-800 flex-1">
                <div className="p-4 bg-[#FAF5EC] border border-[#eedec9] rounded-xl flex items-start gap-3">
                  <Award className="w-5 h-5 text-[#ac632e] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-neutral-900 text-xs">Direct Authentic Artisan Craftsmanship</h4>
                    <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
                      Every piece of Muga silk, Sarthebari bell metal, and Asharikandi terracotta is handcrafted by skilled indigenous artisans in local Assam clusters.
                    </p>
                  </div>
                </div>

                {/* FAQ Accordion List */}
                <div className="space-y-2.5">
                  <h4 className="font-extrabold text-neutral-900 uppercase tracking-wider text-[11px]">
                    Frequently Asked Questions
                  </h4>

                  {[
                    {
                      q: 'How can I place an order or contact customer support?',
                      a: 'You can place orders through our website cart or contact our support team directly at +91 8638098776 or via email at purbanchalhastaudyog@gmail.com.',
                    },
                    {
                      q: 'What is your return and exchange policy?',
                      a: 'We do not offer general returns or exchanges. However, if you receive a damaged product, please contact us immediately at +91 8638098776 or purbanchalhastaudyog@gmail.com with photos of the damage for verification and exchange/return assistance.',
                    },
                    {
                      q: 'What is the shipping duration for handicraft orders across India?',
                      a: 'Standard domestic shipping takes 3-6 business days. Handcrafted or custom orders take 7-12 business days. For urgent delivery inquiries, call us at 8638098776.',
                    },
                    {
                      q: 'Are all products authentic handicrafts from Assam artisans?',
                      a: 'Yes, all our items are 100% genuine handcrafted Assamese creations. For any product or bulk inquiry, reach out to purbanchalhastaudyog@gmail.com.',
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="border border-neutral-200 rounded-xl overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                        className="w-full px-4 py-3 bg-neutral-50 hover:bg-[#FAF5EC] flex items-center justify-between text-left text-xs font-bold text-neutral-900 transition-colors cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#617b54] transition-transform duration-200 shrink-0 ${
                            openFaqIndex === index ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {openFaqIndex === index && (
                        <div className="px-4 py-3 bg-white text-[11px] text-neutral-600 leading-relaxed border-t border-neutral-100">
                          {item.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-neutral-500 font-medium">
                  Have more questions? Call support at +91 86380 98776
                </span>
                <button
                  onClick={() => setExtraHelpPageOpen(false)}
                  className="px-5 py-2 bg-[#617b54] hover:bg-[#4d6343] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Close Help Page
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* EXTRA PAGE 2: CONTACT ARTISAN STUDIO FULL VIEW OVERLAY    */}
      {/* ========================================================= */}
      <AnimatePresence>
        {extraContactPageOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 h-[85vh] max-h-[92vh] flex flex-col text-left"
            >
              <div className="bg-[#ac632e] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-amber-200" />
                  <div>
                    <h3 className="text-base font-extrabold uppercase tracking-wide text-white">
                      Contact Artisan Studio & Emporium
                    </h3>
                    <p className="text-[11px] text-white/80 font-medium">
                      Direct Connection with Master Craft Coordinators
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setExtraContactPageOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-xs text-neutral-800 flex-1">
                {/* 3 Contact Info Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-[#FAF5EC] border border-[#eedec9] rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#ac632e]">
                      <Phone className="w-4 h-4" />
                      <span>Phone & Call</span>
                    </div>
                    <p className="text-[11px] font-mono text-neutral-800 font-bold">+91 86380 98776</p>
                    <span className="text-[10px] text-neutral-500 block">Mon-Sat, 9am - 7pm IST</span>
                  </div>

                  <div className="p-3.5 bg-[#F2F6F0] border border-[#D2E0CD] rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#617b54]">
                      <Mail className="w-4 h-4" />
                      <span>Email Support</span>
                    </div>
                    <p className="text-[11px] font-mono text-neutral-800 font-bold break-all">purbanchalhastaudyog@gmail.com</p>
                    <span className="text-[10px] text-neutral-500 block">24-hour response time</span>
                  </div>

                  <div className="p-3.5 bg-neutral-100 border border-neutral-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                      <MapPin className="w-4 h-4 text-[#ac632e]" />
                      <span>Craft Emporium</span>
                    </div>
                    <p className="text-[11px] font-bold text-neutral-800 leading-tight">Adabari, Near North Jalukbari Masjid</p>
                    <span className="text-[10px] text-neutral-500 block">Guwahati, Assam 781014, India</span>
                  </div>
                </div>

                {/* Contact Message Form */}
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                  <h4 className="font-extrabold text-neutral-900 text-xs uppercase tracking-wider">
                    Send Direct Message to Artisan Coordinator
                  </h4>

                  {contactSuccessMsg ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Thank you! Your message has been sent to our Guwahati artisan desk.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSendContactMessage} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            required
                            value={contactFormName}
                            onChange={(e) => setContactFormName(e.target.value)}
                            placeholder="Ananya Roy"
                            className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                            Phone / WhatsApp
                          </label>
                          <input
                            type="tel"
                            required
                            value={contactFormPhone}
                            onChange={(e) => setContactFormPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={contactFormEmail}
                          onChange={(e) => setContactFormEmail(e.target.value)}
                          placeholder="ananya@example.com"
                          className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                          Inquiry Message / Custom Requirements
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={contactFormMsg}
                          onChange={(e) => setContactFormMsg(e.target.value)}
                          placeholder="Specify custom saree border weaving, bell metal engraving, or delivery dates..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Message to Studio</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-neutral-500 font-medium">
                  Guwahati Craft Emporium • Direct Artisan Support
                </span>
                <button
                  onClick={() => setExtraContactPageOpen(false)}
                  className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Close Contact Page
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

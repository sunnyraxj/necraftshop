'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Menu,
  X,
  ChevronDown,
  ShoppingCart,
  Sparkles,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { useIsMounted } from '@/lib/useIsMounted';
import dynamic from 'next/dynamic';

const SidebarDrawer = dynamic(() => import('@/components/SidebarDrawer'), {
  ssr: false,
});

const CartDrawer = dynamic(() => import('@/components/CartDrawer'), {
  ssr: false,
});

interface NavbarProps {
  onOpenGetStarted: () => void;
  onOpenLearnMore: () => void;
  onOpenContact: () => void;
  onOpenFAQ: () => void;
}

export default function Navbar({
  onOpenGetStarted,
  onOpenLearnMore,
  onOpenContact,
  onOpenFAQ,
}: NavbarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const mounted = useIsMounted();

  const { cartCount, cartSubtotal, setCartOpen } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings } = useSiteSettings();

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-neutral-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 sm:h-26 flex items-center justify-between relative">
          
          {/* LEFT SIDE: Sidebar Toggle & Menu Button */}
          <div className="flex items-center gap-2 z-10">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 text-black hover:text-neutral-700 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              aria-label="Open Left Sidebar Categories"
              title="Open Categories & Menu Sidebar"
            >
              <Menu className="w-6 h-6 sm:w-7 sm:h-7 text-black stroke-[2.2]" />
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-5 text-xs font-bold uppercase tracking-[0.12em] text-[#1f2937] ml-2">
              <Link href="/" className="hover:text-[#ac632e] transition-colors py-1">
                Home
              </Link>
              <Link href="/collections" className="text-[#ac632e] hover:text-[#925123] transition-colors py-1">
                Our Collections
              </Link>
              {mounted && isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1 text-[#617b54] hover:text-[#4d6343] transition-colors py-1 font-extrabold"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#617b54]" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </nav>
          </div>

          {/* CENTER PLACE: Logo Lockup (NE CRAFT) */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-auto h-full py-0 my-0">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 sm:gap-2.5 h-full py-0 my-0 group focus:outline-none"
              aria-label={settings.headerLogoText || 'NE CRAFT'}
            >
              {/* Custom Image Logo OR Stylized Temple Emblem + NE CRAFT Title */}
              {settings.headerLogo ? (
                <div className="relative h-18 sm:h-24 max-h-[72px] sm:max-h-[96px] flex items-center justify-center shrink-0 py-0 my-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.headerLogo}
                    alt={settings.headerLogoText || 'NE CRAFT'}
                    className="h-18 sm:h-24 max-h-[72px] sm:max-h-[96px] w-auto max-w-[320px] sm:max-w-[440px] object-contain transition-transform duration-300 group-hover:scale-[1.03] py-0 my-0"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 sm:gap-2.5 py-0 my-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 relative flex items-center justify-center shrink-0 py-0 my-0">
                    <svg
                      viewBox="0 0 36 36"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full text-[#ac632e] transition-transform duration-300 group-hover:scale-105"
                    >
                      <path
                        d="M6 28V15C6 10.0294 10.0294 6 15 6H21C25.9706 6 30 10.0294 30 15V28"
                        stroke="#ac632e"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path d="M11 28V17" stroke="#ac632e" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M15 28V13" stroke="#ac632e" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M21 28V13" stroke="#ac632e" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M25 28V17" stroke="#ac632e" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M6 28H30" stroke="#ac632e" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="flex flex-col text-left leading-none">
                    <span className="text-base sm:text-xl font-black uppercase tracking-[0.14em] text-[#ac632e]">
                      {settings.headerLogoText || 'NE CRAFT'}
                    </span>
                    <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.22em] text-neutral-500 mt-0.5">
                      {settings.headerLogoSubtext || 'HANDICRAFTS'}
                    </span>
                  </div>
                </div>
              )}
            </Link>
          </div>

          {/* RIGHT SIDE: Cart Button & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 z-10">
            {/* Admin Portal Button - Only visible when logged in as admin */}
            {user && isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs bg-[#617b54] hover:bg-[#4f6644] text-white"
                title="Manage Products & Catalog in Admin Panel"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden xs:inline sm:inline">Admin</span>
              </Link>
            )}

            {/* Desktop Quick Inquiry */}
            <button
              onClick={onOpenGetStarted}
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 bg-[#ac632e] hover:bg-[#925123] text-white text-[11px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer shadow-sm"
            >
              <span>INQUIRE</span>
            </button>

            {/* HEADER RIGHT CART BUTTON */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-1 text-black hover:text-neutral-700 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              aria-label={`Open Cart (${cartCount} items)`}
              title="View Cart"
            >
              <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7 text-black stroke-[2.2]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#617b54] text-white font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50 border border-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* LEFT SIDEBAR DRAWER */}
      <SidebarDrawer
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenLearnMore={onOpenLearnMore}
        onOpenContact={onOpenContact}
        onOpenFAQ={onOpenFAQ}
      />

      {/* RIGHT CART DRAWER */}
      <CartDrawer />
    </>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight, Phone, Mail, HeartHandshake, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { useProducts } from '@/context/ProductsContext';
import { getCategoryImage } from '@/lib/products';

interface SidebarDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenLearnMore: () => void;
  onOpenContact: () => void;
  onOpenFAQ: () => void;
}

export default function SidebarDrawer({
  open,
  onClose,
  onOpenLearnMore,
  onOpenContact,
  onOpenFAQ,
}: SidebarDrawerProps) {
  const { user, isAdmin } = useAuth();
  const { settings } = useSiteSettings();
  const { categories, products } = useProducts();
  const displayCategories = categories || [];
  const getCategoryCount = (catId: string) => products.filter((p) => p.categoryId === catId).length;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 overflow-hidden text-left">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Slide-in Left Sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="absolute inset-y-0 left-0 max-w-full flex pr-10"
          >
            <div className="w-screen max-w-xs sm:max-w-sm bg-white shadow-2xl border-r border-neutral-100 flex flex-col justify-between">
              {/* Top Header - Matches Main Navbar Header Color (bg-white) & Synchronized Logo */}
              <div className="bg-white border-b border-neutral-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] px-4 sm:px-5 h-14 sm:h-16 flex items-center justify-between shrink-0">
                <Link
                  href="/"
                  onClick={onClose}
                  className="flex items-center gap-2 group focus:outline-none"
                >
                  {/* Custom Image Logo OR Stylized Logo Icon + NE CRAFT */}
                  {settings.headerLogo ? (
                    <div className="relative h-11 sm:h-13 max-h-[48px] flex items-center justify-center shrink-0 py-0 my-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={settings.headerLogo}
                        alt={settings.headerLogoText || 'NE CRAFT'}
                        className="h-11 sm:h-13 max-h-[48px] w-auto max-w-[200px] object-contain transition-transform duration-300 group-hover:scale-105 py-0 my-0"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 relative flex items-center justify-center shrink-0">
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
                      <span className="text-sm font-black uppercase tracking-[0.14em] text-[#ac632e]">
                        {settings.headerLogoText || 'NE CRAFT'}
                      </span>
                    </div>
                  )}

                </Link>

                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close Sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {/* Craft Categories with Larger Images, Bold Italic Title, and No Subtitles */}
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ac632e] block px-2">
                    CRAFT CATEGORIES
                  </span>

                  <div className="space-y-2">
                    {displayCategories.length === 0 ? (
                      <p className="text-xs text-neutral-500 px-2 py-3 bg-neutral-50 rounded-xl border border-neutral-100">
                        No categories available yet.
                      </p>
                    ) : (
                      displayCategories.map((cat) => {
                        const categoryImage = getCategoryImage(cat, products);
                        return (
                        <Link
                          key={cat.id}
                          href={`/collections?category=${cat.id}`}
                          onClick={onClose}
                          className="flex items-center justify-between p-2.5 rounded-2xl bg-neutral-50/70 hover:bg-[#FAF5EC] transition-all group border border-neutral-100/90 hover:border-[#eedec9] shadow-2xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Larger Category Image */}
                            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-neutral-200 shrink-0 ring-1 ring-black/5 shadow-2xs flex items-center justify-center">
                              {categoryImage ? (
                                <Image
                                  src={categoryImage}
                                  alt={cat.name}
                                  fill
                                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <span className="text-xs font-black text-neutral-400 uppercase">
                                  {cat.name.slice(0, 2)}
                                </span>
                              )}
                            </div>

                            {/* Larger Italic Category Title (Subtitles Removed) */}
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm sm:text-base font-bold italic tracking-wide text-neutral-800 group-hover:text-[#ac632e] transition-colors truncate">
                                {cat.name}
                              </span>
                            </div>
                          </div>

                          <span className="text-xs font-semibold bg-white group-hover:bg-[#ac632e]/10 group-hover:text-[#ac632e] text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200/80 group-hover:border-[#eedec9] transition-colors font-mono shrink-0 ml-2">
                            {getCategoryCount(cat.id)}
                          </span>
                        </Link>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Secondary Pages */}
                <div className="pt-2 border-t border-neutral-100 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ac632e] block px-2 mb-1">
                    STUDIO INFORMATION
                  </span>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenLearnMore();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-neutral-700 hover:bg-[#FAF5EC] hover:text-[#ac632e] transition-all text-left"
                  >
                    <span>Artisan Heritage Story</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenFAQ();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-neutral-700 hover:bg-[#FAF5EC] hover:text-[#ac632e] transition-all text-left"
                  >
                    <span>Frequently Asked Questions</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenContact();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-neutral-700 hover:bg-[#FAF5EC] hover:text-[#ac632e] transition-all text-left"
                  >
                    <span>Contact Artisan Studio</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  </button>
                </div>

                {/* Artisan Support Box */}
                <div className="p-3.5 bg-[#FAF5EC] rounded-xl border border-[#eedec9] space-y-1.5 text-xs text-neutral-700">
                  <div className="flex items-center gap-1.5 font-bold text-[#ac632e]">
                    <HeartHandshake className="w-4 h-4" />
                    <span>Direct Artisan Support</span>
                  </div>
                  <p className="text-[11px] text-neutral-600 leading-relaxed">
                    Directly empowering 500+ rural Assamese weaver & coppersmith families in Sarthebari, Asharikandi, and Majuli.
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-neutral-50 border-t border-neutral-100 text-[11px] text-neutral-500 space-y-1">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#ac632e]" />
                  <a href="tel:+918638098776" className="hover:text-[#ac632e] transition-colors">+91 86380 98776</a>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#ac632e]" />
                  <a href="mailto:purbanchalhastaudyog@gmail.com" className="hover:text-[#ac632e] transition-colors break-all">purbanchalhastaudyog@gmail.com</a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

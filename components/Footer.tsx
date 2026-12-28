'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Instagram, Facebook, ArrowUp } from 'lucide-react';
import { useSiteSettings } from '@/context/SiteSettingsContext';

interface FooterProps {
  onOpenGetStarted: () => void;
  onOpenLearnMore: () => void;
  onOpenContact: () => void;
  onOpenFAQ: () => void;
}

export default function Footer({
  onOpenGetStarted,
  onOpenLearnMore,
  onOpenContact,
  onOpenFAQ,
}: FooterProps) {
  const { settings } = useSiteSettings();
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#fbf6ee] border-t border-[#eedec9] pt-12 pb-8 px-4 sm:px-6 lg:px-8 text-neutral-800">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10 text-left">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {settings.headerLogo ? (
                <div className="relative h-8 max-h-8 flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.headerLogo}
                    alt={settings.headerLogoText}
                    className="h-8 w-auto max-w-[140px] object-contain"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 relative flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full text-[#ac632e]"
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
              )}
              <div className="flex flex-col">
                <span className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#ac632e]">
                  {settings.headerLogoText || 'NE CRAFT'}
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#ac632e] mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs font-semibold text-neutral-600">
              <li>
                <Link href="/" className="hover:text-[#ac632e] transition-colors">
                  Home Showroom
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-[#ac632e] transition-colors font-bold text-[#ac632e]">
                  Our Collections Catalog
                </Link>
              </li>
              <li>
                <button onClick={onOpenLearnMore} className="hover:text-[#ac632e] transition-colors cursor-pointer">
                  About Our Studio
                </button>
              </li>
              <li>
                <button onClick={onOpenFAQ} className="hover:text-[#ac632e] transition-colors cursor-pointer">
                  Client FAQ & Process
                </button>
              </li>
              <li>
                <button onClick={onOpenContact} className="hover:text-[#ac632e] transition-colors cursor-pointer">
                  Contact Designers
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Studio Contact */}
          <div className="space-y-2.5 text-xs text-neutral-600">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#ac632e] mb-3">
              Studio
            </h4>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#ac632e] shrink-0 mt-0.5" />
              <span>Adabari, Near North Jalukbari Masjid, Guwahati, Assam 781014</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#ac632e] shrink-0" />
              <a href="tel:+918638098776" className="hover:text-[#ac632e] transition-colors">+91 86380 98776</a>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#ac632e] shrink-0" />
              <a href="mailto:purbanchalhastaudyog@gmail.com" className="hover:text-[#ac632e] transition-colors break-all">purbanchalhastaudyog@gmail.com</a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#eedec9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 {settings.headerLogoText || 'NE CRAFT'}. All rights reserved.</p>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#eedec9] text-[#ac632e] hover:bg-[#FAF5EC] transition-all text-xs font-semibold cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

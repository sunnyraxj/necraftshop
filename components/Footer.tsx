'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, ArrowUp, Send, CheckCircle2, RefreshCw } from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import { useAuth } from '@/context/AuthContext';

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
  const { settings, loading } = useSiteSettings();
  const { user } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setFormError('Please enter your phone number or email address so we can contact you.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please describe your problem or message.');
      return;
    }

    setSending(true);
    try {
      const ref = doc(collection(db, 'inquiries'));
      await setDoc(ref, {
        id: ref.id,
        type: 'contact_message',
        userId: user?.uid || 'guest',
        userName: name.trim(),
        userPhone: phone.trim(),
        userEmail: email.trim(),
        message: message.trim(),
        productTitle: 'Contact Us Message',
        productImage: '',
        quantity: 1,
        totalPrice: 0,
        status: 'Pending',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      setFormError(err?.message || 'Unable to send your message right now. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="w-full bg-[#fbf6ee] border-t border-[#eedec9] pt-12 pb-8 px-4 sm:px-6 lg:px-8 text-neutral-800">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Contact Us Form Card */}
        <div
          id="contact-us"
          className="bg-white rounded-2xl border-2 border-[#d5c0a0] shadow-sm p-6 sm:p-8 text-left space-y-5"
        >
          <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#495f3e] leading-tight">
            Contact Us
          </h3>

          <div>
              {sent ? (
                <div className="p-6 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-extrabold text-emerald-900">
                    Message Sent Successfully
                  </h4>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="px-4 py-2 bg-[#4d6343] hover:bg-[#3d5035] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase text-neutral-700 mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-3.5 py-2.5 text-xs text-neutral-900 placeholder:text-neutral-400 bg-white border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-[#4d6343] focus:ring-2 focus:ring-[#617b54]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase text-neutral-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        className="w-full px-3.5 py-2.5 text-xs text-neutral-900 placeholder:text-neutral-400 bg-white border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-[#4d6343] focus:ring-2 focus:ring-[#617b54]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-neutral-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full px-3.5 py-2.5 text-xs text-neutral-900 placeholder:text-neutral-400 bg-white border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-[#4d6343] focus:ring-2 focus:ring-[#617b54]/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-neutral-700 mb-1">
                      Your Problem / Message *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help you..."
                      className="w-full px-3.5 py-2.5 text-xs text-neutral-900 placeholder:text-neutral-400 bg-white border-2 border-neutral-300 rounded-xl focus:outline-none focus:border-[#4d6343] focus:ring-2 focus:ring-[#617b54]/20 resize-y"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs font-semibold text-red-600">{formError}</p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sending}
                      className="px-5 py-2.5 bg-[#9a5525] hover:bg-[#7d431c] border border-[#7d431c] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
                    >
                      {sending ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{sending ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </div>
                </form>
              )}
          </div>
        </div>

        {/* Footer Links & Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-left">
          {/* Col 1: Brand & Bio */}
          <div className="space-y-3">
            {loading ? (
              <div className="h-8 w-28" aria-hidden="true" />
            ) : (
              <div className="flex items-center gap-2.5">
                {settings.headerLogo ? (
                  <div className="relative h-8 max-h-8 flex items-center justify-center shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.headerLogo}
                      alt={settings.headerLogoText || ''}
                      className="h-8 w-auto max-w-[140px] object-contain"
                    />
                  </div>
                ) : (
                  <span className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#ac632e]">
                    {settings.headerLogoText}
                  </span>
                )}
                {settings.headerLogo && settings.headerLogoText && (
                  <div className="flex flex-col">
                    <span className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#ac632e]">
                      {settings.headerLogoText}
                    </span>
                  </div>
                )}
              </div>
            )}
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
                <a
                  href="#contact-us"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('contact-us')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#ac632e] transition-colors cursor-pointer"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Studio Contact */}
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
          <p>{loading ? '' : `© 2026 ${settings.headerLogoText || ''}. All rights reserved.`}</p>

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

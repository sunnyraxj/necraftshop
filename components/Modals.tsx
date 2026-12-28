'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  Award,
  Truck,
  ShieldCheck,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { ConceptItem } from './ConceptsSection';
import { ShowcaseProject } from './ExperienceSection';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';

interface ModalsProps {
  // Booking modal
  getStartedOpen: boolean;
  onCloseGetStarted: () => void;

  // Learn more modal
  learnMoreOpen: boolean;
  onCloseLearnMore: () => void;

  // Selected concept
  selectedConcept: ConceptItem | null;
  onCloseConcept: () => void;

  // Selected showcase
  selectedProject: ShowcaseProject | null;
  onCloseProject: () => void;

  // Selected badge detail
  selectedBadge: { title: string; subtitle: string; description: string; points: string[] } | null;
  onCloseBadge: () => void;

  // FAQ
  faqOpen: boolean;
  onCloseFAQ: () => void;

  // Contact
  contactOpen: boolean;
  onCloseContact: () => void;
}

export default function Modals({
  getStartedOpen,
  onCloseGetStarted,
  learnMoreOpen,
  onCloseLearnMore,
  selectedConcept,
  onCloseConcept,
  selectedProject,
  onCloseProject,
  selectedBadge,
  onCloseBadge,
  faqOpen,
  onCloseFAQ,
  contactOpen,
  onCloseContact,
}: ModalsProps) {
  const { user } = useAuth();

  // Booking form state
  const [bookingRoom, setBookingRoom] = useState('Bamboo & Cane');
  const [bookingStyle, setBookingStyle] = useState('Home Heritage Artifact');
  const [bookingName, setBookingName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingSaving, setBookingSaving] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    setBookingSaving(true);
    try {
      const ref = doc(collection(db, 'inquiries'));
      await setDoc(ref, {
        id: ref.id,
        type: 'craft_consultation',
        userId: user?.uid || 'guest',
        userName: bookingName.trim(),
        userEmail: bookingEmail.trim(),
        userPhone: bookingPhone.trim(),
        productTitle: `${bookingRoom} (${bookingStyle})`,
        productImage: '',
        category: bookingRoom,
        orderType: bookingStyle,
        quantity: 1,
        totalPrice: 0,
        status: 'In Review',
        createdAt: serverTimestamp(),
      });
      setBookingSubmitted(true);
    } catch (err: any) {
      setBookingError(err?.message || 'Unable to submit inquiry right now. Please try again.');
    } finally {
      setBookingSaving(false);
    }
  };

  const resetBooking = () => {
    setBookingSubmitted(false);
    setBookingError('');
    onCloseGetStarted();
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSaving(true);
    try {
      const ref = doc(collection(db, 'inquiries'));
      await setDoc(ref, {
        id: ref.id,
        type: 'contact_message',
        userId: user?.uid || 'guest',
        userName: contactName.trim(),
        userEmail: contactEmail.trim(),
        message: contactMessage.trim(),
        productTitle: 'General Contact Inquiry',
        productImage: '',
        quantity: 1,
        totalPrice: 0,
        status: 'In Review',
        createdAt: serverTimestamp(),
      });
      setContactSubmitted(true);
    } catch (err: any) {
      setContactError(err?.message || 'Unable to send message right now. Please try again.');
    } finally {
      setContactSaving(false);
    }
  };

  const resetContact = () => {
    setContactSubmitted(false);
    setContactError('');
    onCloseContact();
  };

  return (
    <>
      {/* 1. GET STARTED / CONSULTATION MODAL */}
      <AnimatePresence>
        {getStartedOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100"
            >
              {/* Header */}
              <div className="bg-[#617b54] px-6 py-5 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/80">
                    ARTISAN CRAFT INQUIRY
                  </span>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-white mt-0.5">
                    Order Authentic Handicrafts
                  </h3>
                </div>
                <button
                  onClick={resetBooking}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {bookingSubmitted ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#fbf6ee] text-[#ac632e] flex items-center justify-center mx-auto border border-[#eedec9]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-extrabold text-[#495f3e] uppercase tracking-tight">
                    Inquiry Received!
                  </h4>
                  <p className="text-xs sm:text-sm text-neutral-600 max-w-xs mx-auto">
                    Thank you, <strong>{bookingName || 'Connoisseur'}</strong>. Our artisan coordinator will contact you within 24 hours with availability and custom dispatch details for your {bookingRoom} order.
                  </p>
                  <div className="bg-[#FAF5EC] p-4 rounded-xl text-left text-xs space-y-1.5 border border-[#eedec9]/60">
                    <p className="text-neutral-500"><strong>Craft Category:</strong> {bookingRoom}</p>
                    <p className="text-neutral-500"><strong>Craft Purpose:</strong> {bookingStyle}</p>
                  </div>
                  <button
                    onClick={resetBooking}
                    className="w-full py-3 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-wider rounded-sm transition-all shadow-md"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="p-6 space-y-4 text-left">
                  {/* Craft Selection */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Select Handicraft Category
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['Bamboo & Cane', 'Bell Metal Xorai', 'Terracotta Art', 'Muga Silk'].map((room) => (
                        <button
                          key={room}
                          type="button"
                          onClick={() => setBookingRoom(room)}
                          className={`py-2 px-1 text-[10px] sm:text-[11px] font-bold rounded-md border text-center transition-all ${
                            bookingRoom === room
                              ? 'bg-[#617b54] text-white border-[#617b54] shadow-sm'
                              : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                          }`}
                        >
                          {room}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Purpose */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                      Order Type
                    </label>
                    <select
                      value={bookingStyle}
                      onChange={(e) => setBookingStyle(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                    >
                      <option value="Home Heritage Artifact">Home Heritage Artifact (Single or Pair)</option>
                      <option value="Corporate Gift Hampers">Corporate Gift Hampers (Bulk Artisan Order)</option>
                      <option value="Wedding / Festive Favors">Wedding / Festive Favors (Traditional Xorai & Gamosa)</option>
                      <option value="Artisan Commission">Bespoke Artisan Commission</option>
                    </select>
                  </div>

                  {/* Contact Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={bookingName}
                        onChange={(e) => setBookingName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={bookingPhone}
                        onChange={(e) => setBookingPhone(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={bookingEmail}
                      onChange={(e) => setBookingEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                    />
                  </div>

                  {bookingError && (
                    <p className="text-xs text-red-600 font-semibold">{bookingError}</p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={bookingSaving}
                      className="w-full py-3 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-widest rounded-sm shadow-md transition-all active:scale-[0.99] cursor-pointer"
                    >
                      {bookingSaving ? 'SUBMITTING...' : 'CONFIRM CONSULTATION'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. LEARN MORE / ABOUT STUDIO MODAL */}
      <AnimatePresence>
        {learnMoreOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="bg-[#617b54] px-6 py-5 text-white flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/80">
                    OUR PHILOSOPHY
                  </span>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-white mt-0.5">
                    NE CRAFT Studio
                  </h3>
                </div>
                <button
                  onClick={onCloseLearnMore}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 sm:p-8 space-y-6 overflow-y-auto text-left text-neutral-700">
                <div>
                  <h4 className="text-lg font-extrabold uppercase tracking-tight text-[#495f3e]">
                    Crafting Spaces That Inspire Daily Living
                  </h4>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    Rooted in artisanal material authenticity, cane and wood craftsmanship, and modern architectural proportion,
                    NE CRAFT bridges traditional heritage techniques with contemporary spatial functionality.
                    We believe your home should be your greatest sanctuary—calm, uncluttered, and deeply restorative.
                  </p>
                </div>

                {/* 4-Step Process */}
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#ac632e] block mb-3">
                    OUR 4-STEP DESIGN JOURNEY
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-[#FAF5EC] rounded-xl border border-[#eedec9]/80">
                      <div className="flex items-center gap-2 font-bold text-[#ac632e] mb-1">
                        <span className="w-5 h-5 rounded-full bg-[#ac632e] text-white flex items-center justify-center text-[10px]">
                          1
                        </span>
                        Discovery & Lifestyle Analysis
                      </div>
                      <p className="text-neutral-600 text-[11px] leading-relaxed">
                        We map how natural light, traffic flow, and daily habits shape your room needs.
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#FAF5EC] rounded-xl border border-[#eedec9]/80">
                      <div className="flex items-center gap-2 font-bold text-[#ac632e] mb-1">
                        <span className="w-5 h-5 rounded-full bg-[#ac632e] text-white flex items-center justify-center text-[10px]">
                          2
                        </span>
                        Photo-Realistic 3D Concepts
                      </div>
                      <p className="text-neutral-600 text-[11px] leading-relaxed">
                        Preview every piece of furniture, finish swatch, and lighting temperature in 4K before ordering.
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#FAF5EC] rounded-xl border border-[#eedec9]/80">
                      <div className="flex items-center gap-2 font-bold text-[#ac632e] mb-1">
                        <span className="w-5 h-5 rounded-full bg-[#ac632e] text-white flex items-center justify-center text-[10px]">
                          3
                        </span>
                        Artisanal Sourcing & Curation
                      </div>
                      <p className="text-neutral-600 text-[11px] leading-relaxed">
                        Direct-from-workshop sustainable solid hardwoods, Belgian linens, and hand-cast bronze hardware.
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#FAF5EC] rounded-xl border border-[#eedec9]/80">
                      <div className="flex items-center gap-2 font-bold text-[#ac632e] mb-1">
                        <span className="w-5 h-5 rounded-full bg-[#ac632e] text-white flex items-center justify-center text-[10px]">
                          4
                        </span>
                        White-Glove Placement
                      </div>
                      <p className="text-neutral-600 text-[11px] leading-relaxed">
                        Our master installation crew handles unboxing, precision hanging, styling, and packaging removal.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={onCloseLearnMore}
                    className="px-6 py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-wider rounded-sm transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. CONCEPT DETAIL MODAL */}
      <AnimatePresence>
        {selectedConcept && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 max-h-[92vh] flex flex-col"
            >
              {/* Video Preview (No Thumbnail) */}
              <div className="relative aspect-[16/10] w-full bg-neutral-900">
                {selectedConcept.videoUrl && selectedConcept.videoUrl.trim() ? (
                  <video
                    src={selectedConcept.videoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onError={(e) => {
                      (e.target as HTMLVideoElement).style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : null}
                <button
                  onClick={onCloseConcept}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors z-10"
                >
                  <X className="w-4 h-4" />
                </button>
                {selectedConcept.roomType && (
                  <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-bold text-white uppercase tracking-wider">
                    {selectedConcept.roomType}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-5 sm:p-6 space-y-4 text-left overflow-y-auto">
                <div>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-[#495f3e]">
                    {selectedConcept.title}
                  </h3>
                  {selectedConcept.subtitle && (
                    <p className="text-xs text-neutral-500 font-semibold">{selectedConcept.subtitle}</p>
                  )}
                  {selectedConcept.description && (
                    <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {selectedConcept.description}
                    </p>
                  )}
                </div>

                {/* Palette */}
                {selectedConcept.palette && selectedConcept.palette.length > 0 && (
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ac632e] block mb-1.5">
                      CURATED COLOR PALETTE
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedConcept.palette.map((color, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1">
                          <div
                            className="w-8 h-8 rounded-lg shadow-sm border border-neutral-200"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-[9px] font-mono text-neutral-500">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Materials */}
                {selectedConcept.materials && selectedConcept.materials.length > 0 && (
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ac632e] block mb-1.5">
                      KEY MATERIALS & TEXTURES
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedConcept.materials.map((mat, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-[#FAF5EC] border border-[#eedec9] rounded-md text-[11px] font-semibold text-neutral-700"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    onClick={() => {
                      onCloseConcept();
                      if (selectedConcept.roomType) {
                        setBookingRoom(selectedConcept.roomType);
                      }
                    }}
                    className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-widest rounded-sm transition-all shadow-md"
                  >
                    REQUEST THIS HANDICRAFT ITEM
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. SHOWCASE PROJECT MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 max-h-[90vh] flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full bg-neutral-900">
                {selectedProject.image && (
                  <Image
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
                <button
                  onClick={onCloseProject}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors z-10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 text-left">
                <div>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-[#495f3e]">
                    {selectedProject.title}
                  </h3>
                </div>

                <div className="bg-[#FAF5EC] p-3.5 rounded-xl border border-[#eedec9] space-y-1.5 text-xs">
                  <p className="text-neutral-600">
                    <strong className="text-neutral-800">Location:</strong> {selectedProject.location}
                  </p>
                  <p className="text-neutral-600">
                    <strong className="text-neutral-800">Scope:</strong> {selectedProject.scope}
                  </p>
                  <p className="text-neutral-600">
                    <strong className="text-neutral-800">Completion:</strong> {selectedProject.year}
                  </p>
                </div>

                <button
                  onClick={onCloseProject}
                  className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-widest rounded-sm transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. FEATURE BADGE DETAIL MODAL */}
      <AnimatePresence>
        {selectedBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 p-6 text-left space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ac632e]">
                    OUR PROMISE
                  </span>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-[#495f3e] mt-0.5">
                    {selectedBadge.title}
                  </h3>
                  <p className="text-xs text-neutral-500 font-semibold">{selectedBadge.subtitle}</p>
                </div>
                <button
                  onClick={onCloseBadge}
                  className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {selectedBadge.description}
              </p>

              <div className="space-y-2 pt-1">
                {selectedBadge.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#ac632e] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={onCloseBadge}
                  className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-widest rounded-sm transition-all"
                >
                  Got It
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. FAQ MODAL */}
      <AnimatePresence>
        {faqOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 max-h-[88vh] flex flex-col"
            >
              <div className="bg-[#617b54] px-6 py-5 text-white flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/80">
                    FREQUENTLY ASKED
                  </span>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-white mt-0.5">
                    Questions & Answers
                  </h3>
                </div>
                <button
                  onClick={onCloseFAQ}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-3 text-left">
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
                      className="w-full px-4 py-3 bg-[#FAF5EC]/50 hover:bg-[#FAF5EC] flex items-center justify-between text-left text-xs sm:text-sm font-bold text-neutral-800 transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#ac632e] transition-transform duration-200 shrink-0 ${
                          openFaqIndex === index ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaqIndex === index && (
                      <div className="px-4 py-3 bg-white text-xs text-neutral-600 leading-relaxed border-t border-neutral-100">
                        {item.a}
                      </div>
                    )}
                  </div>
                ))}

                <div className="pt-2">
                  <button
                    onClick={onCloseFAQ}
                    className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-widest rounded-sm transition-all"
                  >
                    Close FAQ
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. CONTACT MODAL */}
      <AnimatePresence>
        {contactOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100"
            >
              <div className="bg-[#617b54] px-6 py-5 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/80">
                    GET IN TOUCH
                  </span>
                  <h3 className="text-xl font-extrabold uppercase tracking-tight text-white mt-0.5">
                    Contact Design Studio
                  </h3>
                </div>
                <button
                  onClick={resetContact}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {contactSubmitted ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#fbf6ee] text-[#ac632e] flex items-center justify-center mx-auto border border-[#eedec9]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-extrabold text-[#495f3e] uppercase tracking-tight">
                    Message Sent!
                  </h4>
                  <p className="text-xs text-neutral-600">
                    We have received your message and will respond to your inquiry within one business day.
                  </p>
                  <button
                    onClick={resetContact}
                    className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-wider rounded-sm transition-all"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="p-6 space-y-3.5 text-left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                      Project Notes or Inquiries
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your space, dimensions, or questions..."
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                    />
                  </div>

                  {contactError && (
                    <p className="text-xs text-red-600 font-semibold">{contactError}</p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={contactSaving}
                      className="w-full py-3 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-widest rounded-sm shadow-md transition-all active:scale-[0.99] cursor-pointer"
                    >
                      {contactSaving ? 'SENDING...' : 'SEND INQUIRY'}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#ac632e]" /> +91 86380 98776
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#ac632e]" /> Adabari, Near North Jalukbari Masjid, GHY 781014
                    </span>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

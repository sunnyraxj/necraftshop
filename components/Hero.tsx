'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteSettings } from '@/context/SiteSettingsContext';

interface HeroProps {
  onOpenGetStarted: () => void;
  onOpenLearnMore: () => void;
}

export default function Hero({ onOpenGetStarted, onOpenLearnMore }: HeroProps) {
  const { heroSlides, loading } = useSiteSettings();
  const slides = (heroSlides || []).filter((s) => s && s.image?.trim()).slice(0, 3);
  const [currentSlide, setCurrentSlide] = useState(0);

  const safeIndex = currentSlide < slides.length ? currentSlide : 0;

  // Gentle auto-advance (only if multiple slides exist)
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (loading && slides.length === 0) {
    return (
      <section id="home" className="relative w-full overflow-hidden bg-neutral-200 animate-pulse">
        <div className="relative w-full aspect-[16/9] min-h-[220px] sm:aspect-auto sm:h-[480px] md:h-[540px] lg:h-[580px]" />
      </section>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  const slide = slides[safeIndex] || slides[0];

  return (
    <section id="home" className="relative w-full overflow-hidden select-none bg-neutral-900">
      {/* Background Photography Container (16:9 Widescreen Ratio on Mobile) */}
      <div className="relative w-full aspect-[16/9] min-h-[220px] sm:aspect-auto sm:h-[480px] md:h-[540px] lg:h-[580px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`slide-bg-${slide.id || currentSlide}`}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full"
          >
            <Image
              src={slide.image}
              alt={slide.title || 'Hero Banner'}
              fill
              priority={currentSlide === 0}
              className="object-cover object-center opacity-100"
              sizes="100vw"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </AnimatePresence>

        {/* Slide navigation arrows (only if more than 1 slide) */}
        {slides.length > 1 && (
          <>
            <button
              onClick={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/65 text-white/85 hover:text-white flex items-center justify-center backdrop-blur-sm transition-all focus:outline-none z-20 cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/65 text-white/85 hover:text-white flex items-center justify-center backdrop-blur-sm transition-all focus:outline-none z-20 cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Foreground Content Container (Action Buttons Lower Down) */}
        <div className="relative h-full max-w-6xl mx-auto px-5 sm:px-8 md:px-12 flex flex-col justify-end pb-10 sm:pb-14 z-20 pointer-events-none">
          <div className="w-full max-w-md pointer-events-auto">

            {/* Action Buttons (Side by Side Grid on Mobile: One Left, One Right) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-4"
            >
              {/* Primary Button */}
              <button
                onClick={onOpenGetStarted}
                className="w-full sm:w-auto px-3 sm:px-7 py-2.5 sm:py-3.5 bg-[#ac632e] hover:bg-[#925123] active:scale-95 text-white text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-wider sm:tracking-[0.14em] rounded-sm shadow-xl transition-all duration-200 cursor-pointer flex items-center justify-center text-center"
              >
                {slide.primaryButtonText || 'GET STARTED'}
              </button>

              {/* Secondary Button */}
              <button
                onClick={onOpenLearnMore}
                className="w-full sm:w-auto px-3 sm:px-7 py-2.5 sm:py-3.5 bg-white hover:bg-neutral-100 active:scale-95 text-[#ac632e] text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-wider sm:tracking-[0.14em] rounded-sm shadow-xl transition-all duration-200 cursor-pointer flex items-center justify-center text-center"
              >
                {slide.secondaryButtonText || 'LEARN MORE'}
              </button>
            </motion.div>
          </div>
        </div>

          {/* Carousel Pagination Dots (Center bottom, only if more than 1 slide) */}
          {slides.length > 1 && (
            <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
              {slides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`transition-all duration-300 rounded-full cursor-pointer focus:outline-none ${
                    currentSlide === idx
                      ? 'w-7 sm:w-8 h-2 sm:h-2.5 bg-white shadow-md'
                      : 'w-2 sm:w-2.5 h-2 sm:h-2.5 bg-white/45 hover:bg-white/80'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
    </section>
  );
}

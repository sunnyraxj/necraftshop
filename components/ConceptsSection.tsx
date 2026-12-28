'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Play, Pause, Maximize2 } from 'lucide-react';
import { useProducts } from '@/context/ProductsContext';
import { useCart } from '@/context/CartContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';

export interface ConceptItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  videoUrl?: string;
  roomType?: string;
  palette?: string[];
  materials?: string[];
  description?: string;
  price?: number;
  gallery?: string[];
  specs?: string[];
}

interface ConceptsSectionProps {
  onOpenGetStarted: () => void;
  onSelectConcept: (concept: ConceptItem) => void;
}

// Video Card Component with AutoPlay, Muted default, Sound Toggle, and Fullscreen
function VideoCard({
  concept,
  index,
  onSelect,
}: {
  concept: ConceptItem;
  index: number;
  onSelect: (concept: ConceptItem) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [fallbackStreamUrl, setFallbackStreamUrl] = useState<string | null>(null);

  const rawVideoUrl = concept.videoUrl || '';
  const activeVideoSrc =
    fallbackStreamUrl && failedUrl === rawVideoUrl ? fallbackStreamUrl : rawVideoUrl;
  const hasError = failedUrl === activeVideoSrc && Boolean(activeVideoSrc);

  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [activeVideoSrc]);

  const handleVideoError = () => {
    if (!activeVideoSrc) return;
    // If a direct R2 public URL fails (e.g. bucket public access not enabled), fallback to /api/r2/stream/...
    if (
      activeVideoSrc === rawVideoUrl &&
      !rawVideoUrl.startsWith('/api/r2/stream/') &&
      (rawVideoUrl.includes('r2.dev/') ||
        rawVideoUrl.includes('cloudflarestorage.com/') ||
        rawVideoUrl.includes('/ne-craft/') ||
        rawVideoUrl.includes('/rupohi-axom/'))
    ) {
      const match = rawVideoUrl.match(/((?:ne-craft|rupohi-axom)\/.+)$/);
      if (match && match[1]) {
        setFailedUrl(rawVideoUrl);
        setFallbackStreamUrl(`/api/r2/stream/${match[1]}`);
        return;
      }
    }
    setFailedUrl(activeVideoSrc);
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } else {
      if (video.requestFullscreen) {
        video.requestFullscreen().catch(() => {});
      } else if ((video as any).webkitRequestFullscreen) {
        (video as any).webkitRequestFullscreen();
      } else if ((video as any).webkitEnterFullscreen) {
        (video as any).webkitEnterFullscreen();
      } else if ((video as any).msRequestFullscreen) {
        (video as any).msRequestFullscreen();
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="relative w-full aspect-[9/16] rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_15px_40px_-10px_rgba(0,0,0,0.5)] ring-1 ring-white/15 bg-neutral-900 group cursor-pointer"
      onClick={() => onSelect(concept)}
    >
      {/* Background skeleton shimmer placeholder while video or poster image buffers */}
      <div className="absolute inset-0 bg-neutral-800 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent" />

      {/* 9:16 Vertical Video Player (No Thumbnail / Poster) */}
      {activeVideoSrc && (
        <video
          key={activeVideoSrc}
          ref={videoRef}
          src={activeVideoSrc}
          preload="auto"
          autoPlay
          muted={isMuted}
          loop
          playsInline
          onError={handleVideoError}
          className="relative z-10 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}

      {/* Subtle Top & Bottom Gradient Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35 pointer-events-none" />

      {/* Top Header: Mute / Unmute & Fullscreen Button Controls */}
      <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={toggleSound}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer shadow-md border border-white/20 active:scale-90"
          title={isMuted ? 'Unmute Video' : 'Mute Video'}
          aria-label={isMuted ? 'Unmute Video' : 'Mute Video'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/90" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
          )}
        </button>
        <button
          type="button"
          onClick={handleFullscreen}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer shadow-md border border-white/20 active:scale-90"
          title="Full Screen"
          aria-label="Full Screen"
        >
          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/90" />
        </button>
      </div>

      {/* Center Play Indicator on hover / pause */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center z-20"
        >
          <div className="w-12 h-12 rounded-full bg-white/80 text-[#617b54] flex items-center justify-center shadow-xl backdrop-blur-sm">
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </div>
        </div>
      )}

      {/* Bottom Content Info: Title Only */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 z-20 flex flex-col justify-end text-left pointer-events-none">
        <h3 className="text-xs sm:text-sm md:text-base font-black uppercase text-white tracking-wide leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] line-clamp-2">
          {concept.title}
        </h3>
      </div>
    </motion.div>
  );
}

export default function ConceptsSection({ onSelectConcept }: ConceptsSectionProps) {
  const { modernConcepts } = useSiteSettings();

  // Only include concepts that actually have a videoUrl — no fallback videos or images
  const displayConcepts: ConceptItem[] = (modernConcepts || [])
    .filter((mc) => Boolean(mc.videoUrl && mc.videoUrl.trim() !== ''))
    .map((mc) => ({
      id: mc.id,
      title: mc.title,
      subtitle: mc.subtitle,
      image: mc.image || '',
      videoUrl: mc.videoUrl!.trim(),
      price: mc.price,
      palette: Array.isArray(mc.palette) ? mc.palette : [],
      materials: Array.isArray(mc.materials) ? mc.materials : [],
      gallery: [],
    }));

  if (displayConcepts.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full pt-8 sm:pt-12 pb-16 sm:pb-24 px-3 sm:px-6 lg:px-10 text-white overflow-hidden select-none flex flex-col justify-center bg-[#617b54]">
      <div className="max-w-[1400px] mx-auto relative z-10 w-full">
        {/* ================= 4 VIDEOS IN 1 ROW ON DESKTOP (9:16 VERTICAL VIDEOS) ================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 w-full">
          {displayConcepts.map((concept, index) => (
            <VideoCard
              key={concept.id}
              concept={concept}
              index={index}
              onSelect={onSelectConcept}
            />
          ))}
        </div>

        {/* CTA Button Below Cards */}
        <div className="mt-8 sm:mt-12 text-center flex flex-col items-center">
          <Link href="/collections">
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="px-8 py-3 bg-white/20 hover:bg-white text-white hover:text-[#617b54] active:scale-95 text-xs font-black uppercase tracking-[0.2em] rounded-full border border-white/30 shadow-2xl backdrop-blur-md transition-all duration-300 cursor-pointer"
            >
              EXPLORE ALL CATEGORIES
            </motion.button>
          </Link>
        </div>
      </div>
    </section>
  );
}


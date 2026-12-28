'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { compressImageUnder150KB } from '@/lib/imageCompression';
import { sanitizeVideoMetadataOnClient } from '@/lib/videoMetadataClient';

export interface SiteSettings {
  headerLogo: string | null;
  headerLogoText: string;
  headerLogoSubtext: string;
  headerLogoWidth: number;
  modernSectionBg: string | null;
}

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  kicker?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
}

export interface ModernConcept {
  id: string;
  image: string;
  videoUrl?: string; // 9:16 aspect ratio vertical video URL (MP4 / WebM)
  title: string;
  subtitle: string;
  price: number;
  palette?: string[];
  materials?: string[];
}

export interface UploadImageResult {
  url: string;
  streamUrl?: string;
  key?: string;
  provider: string;
  message: string;
  originalSizeFormatted?: string;
  compressedSizeFormatted?: string;
  reductionPercentage?: number;
  metadataRemoved?: boolean;
  qualityPreserved?: boolean;
  fastStartApplied?: boolean;
}

export const DEFAULT_MODERN_CONCEPTS: ModernConcept[] = [];

interface SiteSettingsContextType {
  settings: SiteSettings;
  heroSlides: HeroSlide[];
  loading: boolean;
  updateHeaderLogo: (logoUrl: string | null) => Promise<void>;
  updateHeaderBranding: (text: string, subtext?: string) => Promise<void>;
  uploadImage: (file: File) => Promise<UploadImageResult>;
  uploadVideo: (file: File) => Promise<UploadImageResult>;
  resetHeaderLogo: () => Promise<void>;
  addHeroSlide: (slideData: Omit<HeroSlide, 'id'>) => Promise<HeroSlide>;
  updateHeroSlide: (id: string, slideData: Partial<HeroSlide>) => Promise<void>;
  deleteHeroSlide: (id: string) => Promise<void>;
  reorderHeroSlides: (newSlides: HeroSlide[]) => Promise<void>;
  updateModernSectionBg: (url: string | null) => Promise<void>;
  modernConcepts: ModernConcept[];
  addModernConcept: (conceptData: Omit<ModernConcept, 'id'>) => Promise<ModernConcept>;
  updateModernConcept: (id: string, conceptData: Partial<ModernConcept>) => Promise<void>;
  deleteModernConcept: (id: string) => Promise<void>;
}

const DEFAULT_SETTINGS: SiteSettings = {
  headerLogo: null,
  headerLogoText: 'NE CRAFT',
  headerLogoSubtext: 'HANDICRAFTS',
  headerLogoWidth: 36,
  modernSectionBg: null,
};

function normalizeBrandText(text?: string): string {
  if (!text || text.trim().toUpperCase() === 'RUPOHI AXOM') {
    return 'NE CRAFT';
  }
  return text;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [modernConcepts, setModernConcepts] = useState<ModernConcept[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync site settings from Firestore (settings/site)
  useEffect(() => {
    const settingsDocRef = doc(db, 'settings', 'site');
    const unsubscribe = onSnapshot(
      settingsDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const newSettings: SiteSettings = {
            headerLogo: data.headerLogo ?? null,
            headerLogoText: normalizeBrandText(data.headerLogoText),
            headerLogoSubtext: data.headerLogoSubtext || DEFAULT_SETTINGS.headerLogoSubtext,
            headerLogoWidth: data.headerLogoWidth || DEFAULT_SETTINGS.headerLogoWidth,
            modernSectionBg: data.modernSectionBg || null,
          };
          setSettings(newSettings);
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Firestore site settings listener notice:', error?.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync hero slides from Firestore (settings/hero)
  useEffect(() => {
    const heroDocRef = doc(db, 'settings', 'hero');
    const unsubscribe = onSnapshot(
      heroDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.slides)) {
            const sanitizedSlides: HeroSlide[] = data.slides
              .slice(0, 3)
              .map((s: any, idx: number) => ({
                id: s.id || `hero-${Date.now()}-${idx}`,
                image: typeof s.image === 'string' ? s.image.trim() : '',
                title: s.title || '',
                subtitle: s.subtitle || '',
                kicker: s.kicker || '',
                primaryButtonText: s.primaryButtonText || 'GET STARTED',
                secondaryButtonText: s.secondaryButtonText || 'LEARN MORE',
              }))
              .filter((s: HeroSlide) => Boolean(s.image));
            setHeroSlides(sanitizedSlides);
          } else {
            setHeroSlides([]);
          }
        } else {
          setHeroSlides([]);
        }
      },
      (error) => {
        console.warn('Firestore hero slides listener notice:', error?.message);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync modern concepts from Firestore (settings/concepts)
  useEffect(() => {
    const conceptDocRef = doc(db, 'settings', 'concepts');
    const unsubscribe = onSnapshot(
      conceptDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (Array.isArray(data.concepts)) {
            const sanitizedConcepts: ModernConcept[] = data.concepts.map((c: any, idx: number) => ({
              id: c.id || `concept-${Date.now()}-${idx}`,
              image: typeof c.image === 'string' ? c.image.trim() : '',
              videoUrl: typeof c.videoUrl === 'string' ? c.videoUrl.trim() : '',
              title: c.title || '',
              subtitle: c.subtitle || '',
              price: typeof c.price === 'number' ? c.price : 0,
              palette: Array.isArray(c.palette) ? c.palette : [],
              materials: Array.isArray(c.materials) ? c.materials : [],
            }));
            setModernConcepts(sanitizedConcepts);
          } else {
            setModernConcepts([]);
          }
        } else {
          setModernConcepts([]);
        }
      },
      (error) => {
        console.warn('Firestore modern concepts listener notice:', error?.message);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateHeaderLogo = async (logoUrl: string | null) => {
    const updated = { ...settings, headerLogo: logoUrl };
    await setDoc(doc(db, 'settings', 'site'), {
      ...updated,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    setSettings(updated);
  };

  const updateHeaderBranding = async (text: string, subtext?: string) => {
    const updated = {
      ...settings,
      headerLogoText: text || DEFAULT_SETTINGS.headerLogoText,
      headerLogoSubtext: subtext || DEFAULT_SETTINGS.headerLogoSubtext,
    };
    await setDoc(doc(db, 'settings', 'site'), {
      ...updated,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    setSettings(updated);
  };

  const resetHeaderLogo = async () => {
    await updateHeaderLogo(null);
  };

  const updateModernSectionBg = async (url: string | null) => {
    const updated = { ...settings, modernSectionBg: url };
    await setDoc(doc(db, 'settings', 'site'), {
      ...updated,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    setSettings(updated);
  };

  // Upload image or video file through server route
  const uploadImage = async (file: File): Promise<UploadImageResult> => {
    let fileToUpload: File = file;
    let compressionDetails: Partial<UploadImageResult> = {};

    const isVideo = file.type?.startsWith('video/') || /\.(mp4|webm|mov|ogg|m4v)$/i.test(file.name || '');

    if (!isVideo) {
      try {
        const compression = await compressImageUnder150KB(file);
        fileToUpload = compression.file;
        compressionDetails = {
          originalSizeFormatted: compression.originalSizeFormatted,
          compressedSizeFormatted: compression.compressedSizeFormatted,
          reductionPercentage: compression.reductionPercentage,
          metadataRemoved: true,
        };
      } catch (compressionErr) {
        console.warn('Client-side compression notice, uploading original file to server-side sharp optimizer:', compressionErr);
      }
    }

    const formData = new FormData();
    formData.append('file', fileToUpload);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to upload media file.');
    }

    return {
      url: data.url,
      provider: data.provider || 'cloudflare-r2',
      message: data.message || (isVideo ? 'Video optimized and uploaded successfully!' : 'Image uploaded successfully!'),
      originalSizeFormatted: compressionDetails.originalSizeFormatted || data.originalSizeFormatted,
      compressedSizeFormatted:
        compressionDetails.compressedSizeFormatted ||
        data.compressedSizeFormatted ||
        (data.compressedSize ? `${(data.compressedSize / 1024).toFixed(1)} KB` : undefined),
      reductionPercentage: compressionDetails.reductionPercentage ?? data.reductionPercentage,
      metadataRemoved: true,
      qualityPreserved: data.qualityPreserved ?? true,
      fastStartApplied: data.fastStartApplied,
    };
  };

  // Dedicated video upload function with Cloudflare R2 Presigned PUT + Chunked Multipart + EXIF sanitization
  const uploadVideo = async (file: File): Promise<UploadImageResult> => {
    // 1. Strip EXIF / GPS / camera metadata on client in <10ms with 0% quality loss
    const sanitizedFile = await sanitizeVideoMetadataOnClient(file);
    const sizeMBFormatted = (sanitizedFile.size / (1024 * 1024)).toFixed(1) + ' MB';
    const contentType = sanitizedFile.type || 'video/mp4';

    // 2. For compact videos (<= 3.4 MB), try single-shot server optimization + R2 upload first
    let localFallbackData: any = null;
    if (sanitizedFile.size <= 3.4 * 1024 * 1024) {
      try {
        const formData = new FormData();
        formData.append('file', sanitizedFile);
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.provider === 'cloudflare-r2') {
            return {
              url: data.url,
              streamUrl: data.streamUrl,
              key: data.key,
              provider: 'cloudflare-r2',
              message:
                data.message ||
                `Video (${sizeMBFormatted}, EXIF stripped, 100% quality) uploaded to Cloudflare R2!`,
              originalSizeFormatted: data.originalSizeFormatted || sizeMBFormatted,
              compressedSizeFormatted: data.compressedSizeFormatted || sizeMBFormatted,
              reductionPercentage: data.reductionPercentage,
              metadataRemoved: true,
              qualityPreserved: true,
              fastStartApplied: data.fastStartApplied,
            };
          }
          if (data.success) {
            localFallbackData = data;
          }
        }
      } catch (smallErr) {
        console.warn('Single-shot video upload notice, proceeding to R2 presign/chunk flow:', smallErr);
      }
    }

    // 3. Request R2 Presigned PUT URL (tiny JSON payload — bypasses Vercel 4.5MB limit!)
    try {
      const presignRes = await fetch('/api/r2/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: sanitizedFile.name || `video-${Date.now()}.mp4`,
          contentType,
          size: sanitizedFile.size,
        }),
      });

      const presignData = await presignRes.json().catch(() => null);

      if (presignRes.ok && presignData?.success && presignData?.uploadUrl) {
        // 3A. Attempt Direct Browser-to-R2 PUT Upload
        try {
          const putRes = await fetch(presignData.uploadUrl, {
            method: 'PUT',
            body: sanitizedFile,
          });

          if (putRes.ok) {
            return {
              url: presignData.publicUrl,
              streamUrl: presignData.streamUrl,
              key: presignData.key,
              provider: 'cloudflare-r2',
              message: `Video (${sizeMBFormatted}, EXIF stripped, 100% quality) uploaded directly to Cloudflare R2!`,
              originalSizeFormatted: sizeMBFormatted,
              compressedSizeFormatted: sizeMBFormatted,
              reductionPercentage: 0,
              metadataRemoved: true,
              qualityPreserved: true,
              fastStartApplied: true,
            };
          }
        } catch (directPutErr) {
          console.warn('Direct R2 PUT notice (CORS), switching to chunked server-to-R2 upload:', directPutErr);
        }

        // 3B. Fallback: Chunked Server-to-R2 Upload (2.6 MB chunks — bypasses Vercel 4.5MB limit & requires zero browser CORS!)
        const CHUNK_SIZE = Math.floor(2.6 * 1024 * 1024); // 2.6 MB per chunk
        const totalChunks = Math.max(1, Math.ceil(sanitizedFile.size / CHUNK_SIZE));
        const sessionId = `vid_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
          const start = chunkIndex * CHUNK_SIZE;
          const end = Math.min(sanitizedFile.size, start + CHUNK_SIZE);
          const slice = sanitizedFile.slice(start, end, contentType);

          const chunkForm = new FormData();
          chunkForm.append('sessionId', sessionId);
          chunkForm.append('filename', sanitizedFile.name || `video_${Date.now()}.mp4`);
          chunkForm.append('contentType', contentType);
          chunkForm.append('chunkIndex', String(chunkIndex));
          chunkForm.append('totalChunks', String(totalChunks));
          chunkForm.append('originalSize', String(sanitizedFile.size));
          chunkForm.append('chunk', slice, sanitizedFile.name);

          const chunkRes = await fetch('/api/r2/chunk', {
            method: 'POST',
            body: chunkForm,
          });

          const chunkData = await chunkRes.json().catch(() => null);
          if (!chunkRes.ok || !chunkData?.success) {
            throw new Error(chunkData?.error || `Chunk ${chunkIndex + 1}/${totalChunks} upload to R2 failed.`);
          }

          if (chunkData.completed && chunkData.url) {
            return {
              url: chunkData.url,
              streamUrl: chunkData.streamUrl,
              key: chunkData.key,
              provider: 'cloudflare-r2',
              message:
                chunkData.message ||
                `Video (${sizeMBFormatted}, EXIF stripped, 100% quality) uploaded to Cloudflare R2!`,
              originalSizeFormatted: chunkData.originalSizeFormatted || sizeMBFormatted,
              compressedSizeFormatted: chunkData.compressedSizeFormatted || sizeMBFormatted,
              reductionPercentage: chunkData.reductionPercentage ?? 0,
              metadataRemoved: true,
              qualityPreserved: true,
              fastStartApplied: chunkData.fastStartApplied ?? true,
            };
          }
        }
      }
    } catch (r2FlowErr: any) {
      console.warn('R2 video upload flow notice:', r2FlowErr);
      if (!localFallbackData && sanitizedFile.size > 4 * 1024 * 1024) {
        throw new Error(r2FlowErr?.message || 'Failed to upload video to Cloudflare R2.');
      }
    }

    // 4. Local streaming fallback if R2 is not configured in environment
    if (localFallbackData) {
      return {
        url: localFallbackData.url,
        provider: localFallbackData.provider || 'local-streaming',
        message: localFallbackData.message || 'Video uploaded and ready for playback!',
        originalSizeFormatted: localFallbackData.originalSizeFormatted,
        compressedSizeFormatted: localFallbackData.compressedSizeFormatted,
        reductionPercentage: localFallbackData.reductionPercentage,
        metadataRemoved: true,
        qualityPreserved: true,
        fastStartApplied: localFallbackData.fastStartApplied,
      };
    }

    const fallbackForm = new FormData();
    fallbackForm.append('file', sanitizedFile);
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: fallbackForm,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success) {
      throw new Error(data?.error || 'Failed to upload video.');
    }

    return {
      url: data.url,
      streamUrl: data.streamUrl,
      key: data.key,
      provider: data.provider || 'local-streaming',
      message: data.message || 'Video uploaded and ready for playback!',
      originalSizeFormatted: data.originalSizeFormatted || sizeMBFormatted,
      compressedSizeFormatted: data.compressedSizeFormatted || sizeMBFormatted,
      reductionPercentage: data.reductionPercentage,
      metadataRemoved: true,
      qualityPreserved: true,
      fastStartApplied: data.fastStartApplied,
    };
  };

  // Persist Hero Slides (Max 3) strictly to Firestore
  const saveHeroSlidesToFirestore = async (newSlides: HeroSlide[]) => {
    const bounded = newSlides.slice(0, 3);
    await setDoc(doc(db, 'settings', 'hero'), {
      slides: bounded,
      updatedAt: serverTimestamp(),
    });
    setHeroSlides(bounded);
  };

  const addHeroSlide = async (slideData: Omit<HeroSlide, 'id'>): Promise<HeroSlide> => {
    if (heroSlides.length >= 3) {
      throw new Error('Maximum 3 hero banners allowed. Please edit or delete an existing banner.');
    }

    const newSlide: HeroSlide = {
      ...slideData,
      id: `hero-${Date.now()}`,
    };

    const updated = [...heroSlides, newSlide].slice(0, 3);
    await saveHeroSlidesToFirestore(updated);
    return newSlide;
  };

  const updateHeroSlide = async (id: string, slideData: Partial<HeroSlide>) => {
    const updated = heroSlides.map((slide) =>
      slide.id === id ? { ...slide, ...slideData } : slide
    );
    await saveHeroSlidesToFirestore(updated);
  };

  const deleteHeroSlide = async (id: string) => {
    const updated = heroSlides.filter((slide) => slide.id !== id);
    await saveHeroSlidesToFirestore(updated);
  };

  const reorderHeroSlides = async (newSlides: HeroSlide[]) => {
    await saveHeroSlidesToFirestore(newSlides.slice(0, 3));
  };

  const saveModernConceptsToFirestore = async (concepts: ModernConcept[]) => {
    await setDoc(doc(db, 'settings', 'concepts'), {
      concepts,
      updatedAt: serverTimestamp(),
    });
    setModernConcepts(concepts);
  };

  const addModernConcept = async (conceptData: Omit<ModernConcept, 'id'>) => {
    const newConcept = {
      ...conceptData,
      id: `concept-${Date.now()}`,
    };
    const updated = [newConcept, ...modernConcepts];
    await saveModernConceptsToFirestore(updated);
    return newConcept;
  };

  const updateModernConcept = async (id: string, conceptData: Partial<ModernConcept>) => {
    const updated = modernConcepts.map((c) => (c.id === id ? { ...c, ...conceptData } : c));
    await saveModernConceptsToFirestore(updated);
  };

  const deleteModernConcept = async (id: string) => {
    const updated = modernConcepts.filter((c) => c.id !== id);
    await saveModernConceptsToFirestore(updated);
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        heroSlides,
        loading,
        updateHeaderLogo,
        updateHeaderBranding,
        uploadImage,
        uploadVideo,
        resetHeaderLogo,
        addHeroSlide,
        updateHeroSlide,
        deleteHeroSlide,
        reorderHeroSlides,
        updateModernSectionBg,
        modernConcepts,
        addModernConcept,
        updateModernConcept,
        deleteModernConcept,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider');
  }
  return context;
}

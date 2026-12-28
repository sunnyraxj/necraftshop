'use client';

import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function Skeleton({ className = '', ...props }: SkeletonProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-md bg-neutral-200/80 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent ${className}`}
      {...props}
    />
  );
}

/**
 * Individual Product Card Skeleton (matches grid cards in FeaturedProducts and Collections)
 */
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl overflow-hidden border border-neutral-200/90 shadow-2xs flex flex-col justify-between text-left h-full select-none">
      <div>
        {/* Aspect-square image skeleton */}
        <div className="relative aspect-square w-full bg-neutral-100 overflow-hidden">
          <Skeleton className="w-full h-full rounded-none" />
        </div>

        {/* Content Info */}
        <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 space-y-1.5">
          {/* Origin pill */}
          <Skeleton className="h-2.5 w-16 sm:w-20 rounded" />
          {/* Title lines */}
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-3/4 rounded" />
        </div>
      </div>

      {/* Price & Plus Button Footer */}
      <div className="px-2 py-2 sm:px-2.5 sm:py-2 flex items-center justify-between border-t border-neutral-100/80 gap-1 mt-1">
        <div className="space-y-1">
          <Skeleton className="h-4 w-14 rounded" />
          <Skeleton className="h-2.5 w-10 rounded" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="w-5 h-5 rounded-md" />
          <Skeleton className="w-6 h-6 rounded-md" />
        </div>
      </div>
    </div>
  );
}

/**
 * Category Card Skeleton for ExperienceSection
 */
export function CategoryCardSkeleton() {
  return (
    <div className="relative aspect-[3/4] sm:aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/80 shadow-2xs">
      <Skeleton className="w-full h-full rounded-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-4">
        <Skeleton className="h-3 w-16 bg-white/30 rounded mb-1.5" />
        <Skeleton className="h-5 w-28 bg-white/50 rounded" />
      </div>
    </div>
  );
}

/**
 * 9:16 Vertical Video Card Skeleton for ConceptsSection
 */
export function VideoCardSkeleton() {
  return (
    <div className="relative w-full aspect-[9/16] rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-900/40 border border-white/10 shadow-lg select-none">
      <div className="w-full h-full relative overflow-hidden bg-neutral-800/80 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 flex flex-col justify-between p-3.5">
        <div className="flex justify-end gap-1.5">
          <div className="w-7 h-7 rounded-full bg-white/10 animate-pulse" />
          <div className="w-7 h-7 rounded-full bg-white/10 animate-pulse" />
        </div>
        <div className="space-y-1.5">
          <div className="h-4 w-3/4 bg-white/20 rounded animate-pulse" />
          <div className="h-3 w-1/2 bg-white/10 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/**
 * Section Skeleton Fallback: ExperienceSection
 */
export function ExperienceSectionSkeleton() {
  return (
    <section className="w-full bg-white pt-6 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="space-y-2">
            <Skeleton className="h-7 sm:h-9 w-64 sm:w-80 rounded-lg" />
            <Skeleton className="h-7 sm:h-9 w-48 sm:w-60 rounded-lg" />
          </div>
          <Skeleton className="h-4 w-28 rounded self-start sm:self-end" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Section Skeleton Fallback: ConceptsSection (2x2 9:16 Video Grid)
 */
export function ConceptsSectionSkeleton() {
  return (
    <section className="relative w-full pt-8 sm:pt-12 pb-16 sm:pb-24 px-3 sm:px-6 lg:px-10 bg-[#617b54] min-h-[600px] flex flex-col justify-center">
      <div className="max-w-[1400px] mx-auto w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 w-full">
          {Array.from({ length: 4 }).map((_, i) => (
            <VideoCardSkeleton key={i} />
          ))}
        </div>
        <div className="mt-8 sm:mt-12 flex justify-center">
          <div className="w-48 h-10 rounded-full bg-white/20 animate-pulse" />
        </div>
      </div>
    </section>
  );
}

/**
 * Section Skeleton Fallback: FeaturedProductsSection
 */
export function FeaturedProductsSectionSkeleton() {
  return (
    <section className="w-full bg-[#f9f8f3] pt-10 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-10 border-t border-b border-neutral-200/60">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <Skeleton className="h-8 sm:h-10 w-64 rounded-lg" />
          <Skeleton className="h-8 w-36 rounded-lg self-start sm:self-end" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5 md:gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Section Skeleton Fallback: FeatureBadges
 */
export function FeatureBadgesSkeleton() {
  return (
    <div className="relative w-full z-20 -mt-10 sm:-mt-14 mb-8 sm:mb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white/95 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-neutral-200/80 shadow-md">
            <div className="flex flex-col items-center text-center space-y-2">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="h-3 w-16 rounded" />
              <Skeleton className="h-2 w-20 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

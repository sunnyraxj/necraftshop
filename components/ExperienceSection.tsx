'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ArrowUpRight } from 'lucide-react';
import { Category, getCategoryImage } from '@/lib/products';
import { useProducts } from '@/context/ProductsContext';
import { CategoryCardSkeleton } from '@/components/ui/Skeleton';

export interface ShowcaseProject {
  id: string;
  title: string;
  category: string;
  image: string;
  year: string;
  scope: string;
  location: string;
}

interface ExperienceSectionProps {
  onSelectProject?: (project: any) => void;
  onOpenGetStarted?: () => void;
}

export default function ExperienceSection({ onSelectProject, onOpenGetStarted }: ExperienceSectionProps) {
  const { categories, products, loading } = useProducts();
  const allCategories = categories || [];

  const getProductCount = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;
  
  const categoryGroups: Category[][] = [
    allCategories.slice(0, Math.ceil(allCategories.length / 2)),
    allCategories.slice(Math.ceil(allCategories.length / 2)),
  ].filter((group) => group.length > 0);

  const [activeGroupIndex, setActiveGroupIndex] = useState(0);

  const handleNextGroup = () => {
    if (categoryGroups.length <= 1) return;
    setActiveGroupIndex((prev) => (prev + 1) % categoryGroups.length);
  };

  const handlePrevGroup = () => {
    if (categoryGroups.length <= 1) return;
    setActiveGroupIndex((prev) => (prev === 0 ? categoryGroups.length - 1 : prev - 1));
  };

  if (!loading && allCategories.length === 0) {
    return null;
  }

  const currentGroup = categoryGroups[activeGroupIndex] || categoryGroups[0] || allCategories;

  return (
    <section className="w-full bg-white pt-6 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10 select-none">
      <div className="max-w-[1400px] mx-auto">
        {/* Left-Aligned Headline */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#495f3e] leading-[1.12]"
            >
              <span className="block">WE PROVIDE YOU THE</span>
              <span className="block">BEST EXPERIENCE</span>
            </motion.h2>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ac632e] hover:text-[#8a4a1c] transition-colors self-start sm:self-end cursor-pointer group"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Categories Cards Container with Swipe Gesture */}
        <div className="mt-8 sm:mt-10 relative">
          {loading && allCategories.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <CategoryCardSkeleton key={`cat-skel-${i}`} />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeGroupIndex}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -25 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(e, { offset, velocity }) => {
                  if (offset.x < -40 || velocity.x < -200) {
                    handleNextGroup();
                  } else if (offset.x > 40 || velocity.x > 200) {
                    handlePrevGroup();
                  }
                }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5 cursor-grab active:cursor-grabbing touch-pan-y"
              >
                {currentGroup.map((cat) => {
                  const count = getProductCount(cat.id);
                  const categoryImage = getCategoryImage(cat, products);
                  return (
                    <Link
                      key={cat.id}
                      href={`/collections?category=${cat.id}`}
                      className="group cursor-pointer relative flex flex-col items-center focus:outline-none w-full"
                    >
                      {/* Arched Card: 100% Visible Image with Full Opacity */}
                      <div
                        style={{
                          borderTopLeftRadius: '50% 38%',
                          borderTopRightRadius: '50% 38%',
                          borderBottomLeftRadius: '12px',
                          borderBottomRightRadius: '12px',
                        }}
                        className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100 shadow-md ring-1 ring-black/10 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl flex items-center justify-center"
                      >
                        {categoryImage ? (
                          <Image
                            src={categoryImage}
                            alt={cat.name}
                            fill
                            loading="lazy"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105 opacity-100"
                            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 240px"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-3xl font-black text-neutral-300 uppercase">
                            {cat.name.slice(0, 2)}
                          </span>
                        )}
                      </div>

                      {/* Clean Category Label Below Image (100% Unfaded Image) */}
                      <div className="mt-2.5 w-full text-center space-y-0.5">
                        <p className="text-xs sm:text-sm font-extrabold uppercase text-[#20271c] group-hover:text-[#ac632e] transition-colors truncate">
                          {cat.name}
                        </p>
                        <p className="text-[10px] sm:text-xs font-semibold text-neutral-500 font-mono">
                          {count} {count === 1 ? 'Product' : 'Products'}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Pagination Dots Indicator */}
        {categoryGroups.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-1.5">
            {categoryGroups.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveGroupIndex(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeGroupIndex === idx
                    ? 'w-6 h-2 bg-[#617b54]'
                    : 'w-2 h-2 bg-neutral-300 hover:bg-neutral-400'
                }`}
                aria-label={`Go to category group ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}



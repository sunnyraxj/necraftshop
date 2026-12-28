'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Award, Truck, ShieldCheck, Check } from 'lucide-react';

interface FeatureBadgesProps {
  onOpenBadgeDetail: (badge: { title: string; subtitle: string; description: string; points: string[] }) => void;
}

const BADGES = [
  {
    id: 'quality',
    title: '100% Handmade',
    icon: Award,
    subtitle: 'Direct from Assam Artisans',
    description:
      'Every piece is individually hand-shaped, woven, or hammered by generational artisan families in Sarthebari, Asharikandi, and Majuli.',
    points: [
      'GI-tagged authentic craftsmanship',
      '100% sustainable organic materials',
      'Zero factory mass replication',
    ],
  },
  {
    id: 'shipping',
    title: 'Safe Shipping',
    icon: Truck,
    subtitle: 'Insured Fragile Crating Across India',
    description:
      'Special multi-layered protective packaging ensuring safe transit for fragile bell metal, terracotta pottery, and delicate bamboo weaves.',
    points: [
      'Complimentary Pan-India delivery',
      'Reinforced corrugated safety crating',
      'Worldwide dispatch available',
    ],
  },
  {
    id: 'warranty',
    title: 'Fair Trade',
    icon: ShieldCheck,
    subtitle: 'Direct Artisan Economic Support',
    description:
      'Ethical craft commerce: fair prices go straight to indigenous weavers, potters, and coppersmiths to sustain rural craft heritage.',
    points: [
      'Direct artisan community empowerment',
      'Preserving ancient Assamese traditions',
      'Verified fair compensation guarantee',
    ],
  },
];

export default function FeatureBadges({ onOpenBadgeDetail }: FeatureBadgesProps) {
  return (
    <div className="relative w-full z-20 -mt-10 sm:-mt-14 mb-8 sm:mb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-6">
        {BADGES.map((badge, idx) => {
          const IconComponent = badge.icon;
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              onClick={() => onOpenBadgeDetail(badge)}
              className="group cursor-pointer bg-[#fbf6ee] hover:bg-[#f6efe4] active:scale-[0.98] border border-[#eedec9] rounded-xl sm:rounded-2xl p-3 sm:p-5 md:p-6 shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center text-center"
            >
              {/* Icon Container with subtle warm tone */}
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-[#ac632e] mb-1.5 sm:mb-2.5 transition-transform duration-200 group-hover:scale-110">
                <IconComponent className="w-5 h-5 sm:w-7 sm:h-7 stroke-[1.8]" />
              </div>

              {/* Title */}
              <span className="text-[11px] sm:text-sm md:text-base font-bold text-[#ac632e] tracking-tight leading-tight">
                {badge.title}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

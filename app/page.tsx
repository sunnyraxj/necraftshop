'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import type { ConceptItem } from '@/components/ConceptsSection';
import type { ShowcaseProject } from '@/components/ExperienceSection';

import {
  ExperienceSectionSkeleton,
  ConceptsSectionSkeleton,
  FeatureBadgesSkeleton,
  FeaturedProductsSectionSkeleton,
} from '@/components/ui/Skeleton';

// Dynamically lazy load below-the-fold sections with instant realistic skeleton loaders
const ExperienceSection = dynamic(() => import('@/components/ExperienceSection'), {
  loading: () => <ExperienceSectionSkeleton />,
});

const ConceptsSection = dynamic(() => import('@/components/ConceptsSection'), {
  loading: () => <ConceptsSectionSkeleton />,
});

const FeatureBadges = dynamic(() => import('@/components/FeatureBadges'), {
  loading: () => <FeatureBadgesSkeleton />,
});

const FeaturedProductsSection = dynamic(() => import('@/components/FeaturedProductsSection'), {
  loading: () => <FeaturedProductsSectionSkeleton />,
});

const Footer = dynamic(() => import('@/components/Footer'), {
  loading: () => <div className="min-h-[280px] w-full bg-[#20271c] animate-pulse" />,
});

const Modals = dynamic(() => import('@/components/Modals'), {
  ssr: false,
});

export default function HomePage() {
  // Modal states
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState<ConceptItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<{
    title: string;
    subtitle: string;
    description: string;
    points: string[];
  } | null>(null);
  const [faqOpen, setFaqOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#e8e6dc] text-neutral-900 transition-colors">
      {/* Main Container Wrapper */}
      <div className="w-full bg-white transition-all duration-300">
        {/* 1. TOP BAR NAVBAR */}
        <Navbar
          onOpenGetStarted={() => setGetStartedOpen(true)}
          onOpenLearnMore={() => setLearnMoreOpen(true)}
          onOpenContact={() => setContactOpen(true)}
          onOpenFAQ={() => setFaqOpen(true)}
        />

        {/* 2. HERO SECTION */}
        <Hero
          onOpenGetStarted={() => setGetStartedOpen(true)}
          onOpenLearnMore={() => setLearnMoreOpen(true)}
        />

        {/* 3. WHITE SECTION: "WE PROVIDE YOU THE BEST EXPERIENCE" */}
        <ExperienceSection
          onSelectProject={(project) => setSelectedProject(project)}
          onOpenGetStarted={() => setGetStartedOpen(true)}
        />

        {/* 4. OLIVE SECTION: 9:16 VERTICAL CRAFT VIDEOS & CONCEPTS */}
        <ConceptsSection
          onOpenGetStarted={() => setGetStartedOpen(true)}
          onSelectConcept={(concept) => setSelectedConcept(concept)}
        />

        {/* 5. THREE CREAM FEATURE PILLARS: Best Quality, Free Shipping, Warranty */}
        <FeatureBadges
          onOpenBadgeDetail={(badge) => setSelectedBadge(badge)}
        />

        {/* 5.5 FEATURED PRODUCTS SECTION */}
        <FeaturedProductsSection />

        {/* 6. STUDIO FOOTER */}
        <Footer
          onOpenGetStarted={() => setGetStartedOpen(true)}
          onOpenLearnMore={() => setLearnMoreOpen(true)}
          onOpenContact={() => setContactOpen(true)}
          onOpenFAQ={() => setFaqOpen(true)}
        />
      </div>

      {/* INTERACTIVE MODALS */}
      <Modals
        getStartedOpen={getStartedOpen}
        onCloseGetStarted={() => setGetStartedOpen(false)}
        learnMoreOpen={learnMoreOpen}
        onCloseLearnMore={() => setLearnMoreOpen(false)}
        selectedConcept={selectedConcept}
        onCloseConcept={() => setSelectedConcept(null)}
        selectedProject={selectedProject}
        onCloseProject={() => setSelectedProject(null)}
        selectedBadge={selectedBadge}
        onCloseBadge={() => setSelectedBadge(null)}
        faqOpen={faqOpen}
        onCloseFAQ={() => setFaqOpen(false)}
        contactOpen={contactOpen}
        onCloseContact={() => setContactOpen(false)}
      />
    </main>
  );
}

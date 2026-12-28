'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  Check,
  X,
  ShoppingBag,
  Award,
  Sparkles,
  ChevronRight,
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
  CheckCircle2,
  Phone,
  Maximize2,
  LayoutGrid,
  ChevronDown,
  Plus,
  Heart,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import dynamic from 'next/dynamic';
import { useIsMounted } from '@/lib/useIsMounted';
import Navbar from '@/components/Navbar';

const Footer = dynamic(() => import('@/components/Footer'), {
  loading: () => <div className="min-h-[280px] w-full bg-[#20271c] animate-pulse" />,
});

const Modals = dynamic(() => import('@/components/Modals'), {
  ssr: false,
});
import { Product, getProductDiscountPercent, getCategoryImage } from '@/lib/products';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';

function CollectionsContent() {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { products, categories, loading } = useProducts();
  const allCategories = useMemo(() => categories || [], [categories]);
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  // Filter States
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(20000);

  // Sync state with URL category parameter
  useEffect(() => {
    if (categoryParam && allCategories.some(c => c.id === categoryParam)) {
      queueMicrotask(() => {
        setSelectedCategoryId(categoryParam);
      });
    }
  }, [categoryParam, allCategories]);



  // Interactive States for 2-Row Controls
  const [filterOptionsOpen, setFilterOptionsOpen] = useState<boolean>(false);
  const [categorySidebarOpen, setCategorySidebarOpen] = useState<boolean>(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState<boolean>(false);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (maxPrice < 20000) count++;
    return count;
  }, [maxPrice]);

  const activeCategory = useMemo(() => {
    if (selectedCategoryId === 'all') return null;
    return allCategories.find((c) => c.id === selectedCategoryId) || null;
  }, [selectedCategoryId, allCategories]);

  const sortLabels: Record<string, string> = {
    featured: 'Featured',
    'price-asc': 'Price: Low to High',
    'price-desc': 'Price: High to Low',
  };

  // Selected Product Detail Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [inquirySubmitted, setInquirySubmitted] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  // Common Modals (From Navbar / Footer triggers)
  const [getStartedOpen, setGetStartedOpen] = useState<boolean>(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState<boolean>(false);
  const [faqOpen, setFaqOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [selectedBadge, setSelectedBadge] = useState<{
    title: string;
    subtitle: string;
    description: string;
    points: string[];
  } | null>(null);

  // Handle direct product sharing link
  const mounted = useIsMounted();
  const origin = mounted ? (typeof window !== 'undefined' ? window.location.origin : '') : '';

  useEffect(() => {
    const productId = searchParams.get('product');
    if (productId) {
      router.replace(`/product/${productId}`);
    }
  }, [searchParams, router]);

  // Filter & Search Logic
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category filter
      if (selectedCategoryId !== 'all' && product.categoryId !== selectedCategoryId) {
        return false;
      }

      // Search filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = product.title.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesOrigin = product.origin.toLowerCase().includes(query);
        const matchesMaterial = product.material.toLowerCase().includes(query);
        if (!matchesTitle && !matchesCategory && !matchesOrigin && !matchesMaterial) {
          return false;
        }
      }

      // Max price slider filter
      if (product.price > maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0; // featured default order
    });
  }, [products, selectedCategoryId, searchQuery, sortBy, maxPrice]);

  const resetFilters = () => {
    setSelectedCategoryId('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(20000);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitted(true);
    if (selectedProduct) {
      try {
        const inquiryRef = doc(collection(db, 'inquiries'));
        await setDoc(inquiryRef, {
          id: inquiryRef.id,
          userId: user?.uid || 'guest',
          userEmail: user?.email || customerPhone,
          userName: customerName,
          userPhone: customerPhone,
          productId: selectedProduct.id,
          productTitle: selectedProduct.title,
          productImage: selectedProduct.image,
          quantity: quantity,
          unitPrice: selectedProduct.price,
          totalPrice: selectedProduct.price * quantity,
          status: 'In Review',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Failed saving inquiry to Firestore:', err);
      }
    }
  };

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    setInquirySubmitted(false);
    setCustomerName('');
    setCustomerPhone('');
    setQuantity(1);
  };

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-neutral-900 font-sans">
      {/* 1. TOP NAVBAR */}
      <Navbar
        onOpenGetStarted={() => setGetStartedOpen(true)}
        onOpenLearnMore={() => setLearnMoreOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenFAQ={() => setFaqOpen(true)}
      />

      {/* Page Header / Breadcrumb Hero */}
      <section className="w-full bg-[#617b54] text-white pt-8 pb-10 sm:pt-10 sm:pb-12 px-4 sm:px-6 lg:px-8 border-b border-[#4b6240]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="text-left max-w-2xl">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#e2a878]">
              HERITAGE HANDICRAFT CATALOG
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-white mt-1 leading-tight">
              Our Collections
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
              Explore authentic handcrafted Assam treasures—bamboo artistry, Sarthebari bell metal, Asharikandi terracotta, and handwoven Muga silk directly from indigenous artisan clusters.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/80">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-bold">Our Collections</span>
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6">
        {/* ========================================================= */}
        {/* TOP CONTROLS: 2-ROW MODERN COMPACT CATALOG WORKSPACE      */}
        {/* Row 1: Search Bar & Filter Button                         */}
        {/* Row 2: Category Button & Sort By Button                   */}
        {/* ========================================================= */}
        <div className="bg-white p-2.5 sm:p-3.5 rounded-xl shadow-xs border border-neutral-200/80 mb-3.5 relative">
          {/* ROW 1: SEARCH BAR + FILTER BUTTON */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Bar Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search handicrafts, bell metal, muga silk, terracotta..."
                className="w-full pl-9 pr-8 py-2 sm:py-2.5 text-xs sm:text-sm bg-neutral-50/90 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e] text-neutral-800 font-medium placeholder:text-neutral-400 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5 cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Button */}
            <button
              onClick={() => {
                setFilterOptionsOpen(!filterOptionsOpen);
                setSortDropdownOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                filterOptionsOpen || activeFilterCount > 0
                  ? 'bg-[#ac632e] text-white border-[#ac632e] shadow-xs'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
              title="Toggle Filter Options"
            >
              <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline sm:inline">Filter</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  filterOptionsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* COLLAPSIBLE FILTER OPTIONS (OPENS WHEN FILTER BUTTON CLICKED) */}
          <AnimatePresence>
            {filterOptionsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className="overflow-hidden border-t border-neutral-100 mt-2.5 pt-2.5"
              >
                <div className="bg-[#FAF5EC]/70 rounded-lg p-2.5 sm:p-3.5 border border-[#eedec9] space-y-3 text-left">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#eedec9]/80">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#ac632e]">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Refine Filter Options</span>
                    </div>

                    {activeFilterCount > 0 && (
                      <button
                        onClick={resetFilters}
                        className="flex items-center gap-1 text-[11px] font-bold text-[#ac632e] hover:text-[#8a4a1c] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset All</span>
                      </button>
                    )}
                  </div>

                  {/* Price Range Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-700">
                        Max Price Filter
                      </span>
                      <span className="text-xs font-extrabold text-[#ac632e] font-mono bg-white px-2.5 py-0.5 rounded-md border border-[#eedec9] shadow-xs">
                        {maxPrice >= 20000 ? 'All Prices (Up to ₹20,000)' : `Up to ₹${maxPrice.toLocaleString('en-IN')}`}
                      </span>
                    </div>

                    <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-neutral-200/80">
                      <input
                        type="range"
                        min={800}
                        max={20000}
                        step={400}
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                        className="w-full accent-[#ac632e] cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
                      />

                      <div className="flex items-center justify-between text-[9px] font-bold text-neutral-400 font-mono">
                        <span>₹800</span>
                        <span>₹5,000</span>
                        <span>₹10,000</span>
                        <span>₹20,000+</span>
                      </div>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                      {[
                        { max: 2000, label: 'Under ₹2,000' },
                        { max: 5000, label: 'Under ₹5,000' },
                        { max: 10000, label: 'Under ₹10,000' },
                        { max: 20000, label: 'Reset Max Price' },
                      ].map((preset) => (
                        <button
                          key={preset.max}
                          onClick={() => setMaxPrice(preset.max)}
                          className={`py-1 px-2 text-[10px] sm:text-[11px] font-bold rounded-md border transition-all text-center cursor-pointer ${
                            maxPrice === preset.max
                              ? 'bg-[#ac632e] text-white border-[#ac632e] shadow-xs'
                              : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Close Filter Options Bar */}
                  <div className="flex justify-end pt-0.5">
                    <button
                      onClick={() => setFilterOptionsOpen(false)}
                      className="px-3 py-1 bg-[#495f3e] hover:bg-[#3d5034] text-white text-xs font-bold rounded-md transition-colors cursor-pointer"
                    >
                      Done Filtering
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ROW 2: CATEGORY BUTTON + SORT BY BUTTON */}
          <div className="flex items-center gap-2 sm:gap-2.5 mt-2 sm:mt-2.5">
            {/* Category Button -> Opens Compact Side Bar */}
            <button
              onClick={() => {
                setCategorySidebarOpen(true);
                setSortDropdownOpen(false);
              }}
              className="flex-1 flex items-center justify-between px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-[#FAF5EC] hover:border-[#eedec9] text-neutral-800 transition-all cursor-pointer group"
              title="Open Categories Sidebar"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-md bg-[#ac632e]/10 text-[#ac632e] flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-[8px] font-extrabold uppercase tracking-wider text-neutral-400">
                    Category
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                    {activeCategory ? activeCategory.name : 'All Categories'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 ml-1">
                <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Sort By Button with Compact Dropdown */}
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  setSortDropdownOpen(!sortDropdownOpen);
                  setFilterOptionsOpen(false);
                }}
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg border transition-all cursor-pointer ${
                  sortDropdownOpen
                    ? 'border-[#ac632e] bg-[#FAF5EC] text-neutral-900'
                    : 'border-neutral-200 bg-neutral-50 hover:bg-[#FAF5EC] hover:border-[#eedec9] text-neutral-800'
                }`}
                title="Sort Products"
              >
                <div className="w-6 h-6 rounded-md bg-[#617b54]/10 text-[#617b54] flex items-center justify-center shrink-0">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[8px] font-extrabold uppercase tracking-wider text-neutral-400">
                    Sort By
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-neutral-900 whitespace-nowrap">
                    {sortLabels[sortBy]}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                    sortDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Sort By Dropdown Menu */}
              <AnimatePresence>
                {sortDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setSortDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-lg shadow-lg border border-neutral-200 p-1 z-30 text-left"
                    >
                      {[
                        { id: 'featured', label: 'Featured Artisans' },
                        { id: 'price-asc', label: 'Price: Low to High' },
                        { id: 'price-desc', label: 'Price: High to Low' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => {
                            setSortBy(opt.id as any);
                            setSortDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                            sortBy === opt.id
                              ? 'bg-[#FAF5EC] text-[#ac632e]'
                              : 'text-neutral-700 hover:bg-neutral-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {sortBy === opt.id && <Check className="w-3.5 h-3.5 text-[#ac632e]" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ACTIVE FILTERS SUMMARY RIBBON */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3 text-xs text-neutral-500">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>
              Showing <strong className="text-neutral-900">{filteredProducts.length}</strong> authentic Assam handicrafts
            </span>

            {/* Active Category Tag */}
            {selectedCategoryId !== 'all' && (
              <span className="bg-[#FAF5EC] text-[#ac632e] px-2 py-0.5 rounded-full font-bold border border-[#eedec9] flex items-center gap-1 text-[11px]">
                Category: {activeCategory?.name}
                <button
                  onClick={() => setSelectedCategoryId('all')}
                  className="hover:text-black cursor-pointer"
                  title="Remove category filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {/* Active Price Tag */}
            {maxPrice < 20000 && (
              <span className="bg-amber-50 text-amber-900 px-2 py-0.5 rounded-full font-bold border border-amber-200 flex items-center gap-1 text-[11px]">
                Price: Up to ₹{maxPrice.toLocaleString('en-IN')}
                <button
                  onClick={() => setMaxPrice(20000)}
                  className="hover:text-black cursor-pointer"
                  title="Remove price slider filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {(selectedCategoryId !== 'all' || searchQuery || maxPrice < 20000) && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-[11px] font-bold text-neutral-600 hover:text-[#ac632e] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* ========================================================= */}
        {/* COMPACT CATEGORY SIDEBAR DRAWER (OPENS VIA CATEGORY BTN) */}
        {/* ========================================================= */}
        <AnimatePresence>
          {categorySidebarOpen && (
            <div className="fixed inset-0 z-50 flex">
              {/* Dark Blur Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setCategorySidebarOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              />

              {/* Compact Sidebar Sheet */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                className="relative w-[300px] sm:w-[340px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 text-left"
              >
                {/* Compact Sidebar Header */}
                <div className="bg-[#617b54] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-[#e2a878]">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold uppercase tracking-wide text-white leading-tight">
                        Craft Categories
                      </h3>
                      <span className="text-[10px] text-white/80 font-medium">
                        আসামৰ হস্তশিল্প
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setCategorySidebarOpen(false)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Close Category Sidebar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Compact Categories List (Scrollable) */}
                <div className="p-3 sm:p-3.5 overflow-y-auto space-y-1.5 flex-1">
                  {/* All Handicrafts Option */}
                  <button
                    onClick={() => {
                      setSelectedCategoryId('all');
                      setCategorySidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-xs transition-all text-left cursor-pointer ${
                      selectedCategoryId === 'all'
                        ? 'bg-[#617b54] text-white shadow-sm'
                        : 'bg-neutral-50 text-neutral-700 hover:bg-[#FAF5EC] border border-neutral-100/90'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-2xs ${
                        selectedCategoryId === 'all' ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-700'
                      }`}>
                        ALL
                      </div>
                      <span className="text-sm sm:text-base font-bold italic leading-tight">
                        All Handicrafts
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${
                        selectedCategoryId === 'all' ? 'bg-white/25 text-white' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {products.length}
                    </span>
                  </button>

                  {/* Individual Craft Categories from Firestore */}
                  {allCategories.length === 0 ? (
                    <p className="text-xs text-neutral-500 text-center py-4">
                      No categories available yet.
                    </p>
                  ) : (
                    allCategories.map((cat) => {
                      const isSelected = selectedCategoryId === cat.id;
                      const count = products.filter((p) => p.categoryId === cat.id).length;
                      const categoryImage = getCategoryImage(cat, products);
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setCategorySidebarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition-all text-left cursor-pointer ${
                            isSelected
                              ? 'bg-[#617b54] text-white shadow-sm font-bold'
                              : 'bg-white hover:bg-[#FAF5EC] text-neutral-800 border border-neutral-100 hover:border-[#eedec9]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Larger Category Image */}
                            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-neutral-200 shrink-0 ring-1 ring-black/5 shadow-2xs flex items-center justify-center">
                              {categoryImage ? (
                                <Image
                                  src={categoryImage}
                                  alt={cat.name}
                                  fill
                                  loading="lazy"
                                  className="object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <span className="text-xs font-black text-neutral-400 uppercase">
                                  {cat.name.slice(0, 2)}
                                </span>
                              )}
                            </div>

                            {/* Larger Italic Category Title (Subtitles Removed) */}
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm sm:text-base font-bold italic truncate leading-tight">
                                {cat.name}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span
                              className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${
                                isSelected ? 'bg-white/25 text-white' : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {count}
                            </span>
                            {isSelected && <Check className="w-4 h-4 text-white" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Compact Sidebar Bottom Bar */}
                <div className="p-3 border-t border-neutral-100 bg-neutral-50/70 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-neutral-500 font-medium">
                    {allCategories.length} {allCategories.length === 1 ? 'Category' : 'Categories'}
                  </span>
                  <button
                    onClick={() => setCategorySidebarOpen(false)}
                    className="px-3.5 py-1.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-wider rounded-md transition-colors cursor-pointer"
                  >
                    View Products
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ========================================================= */}
        {/* PRODUCT GRID: COMPACT TIGHT SPACING DISPLAY               */}
        {/* Mobile: 2 per row; Tablet: 3 per row; Desktop: 4 to 5     */}
        {/* ========================================================= */}
        <div>
          {/* Skeleton loading state */}
          {loading && products.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 lg:gap-3.5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductCardSkeleton key={`skeleton-${i}`} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-xl p-8 sm:p-12 text-center border border-neutral-200 space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-[#FAF5EC] text-[#ac632e] flex items-center justify-center mx-auto border border-[#eedec9]">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-neutral-800">No handicrafts found</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                Try resetting your search query or choosing a different craft category from the category drawer.
              </p>
              <button
                onClick={resetFilters}
                className="px-4 py-1.5 bg-[#ac632e] text-white font-bold text-xs uppercase tracking-wider rounded-md shadow-xs hover:bg-[#925123] transition-all cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            /* Product Grid: tight card-to-card spacing gap-2 sm:gap-3 lg:gap-3.5 */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 lg:gap-3.5">
              {filteredProducts.map((product) => {
                const wishlisted = isInWishlist(product.id);
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => router.push(`/product/${product.id}`)}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/product/${product.id}`);
                      }
                    }}
                    className="group bg-white rounded-xl overflow-hidden border border-neutral-200/90 shadow-2xs hover:shadow-lg hover:border-[#617b54]/40 transition-all duration-300 flex flex-col justify-between text-left cursor-pointer"
                  >
                    <Link href={`/product/${product.id}`} className="block flex-1">
                      {/* Product Image Box */}
                      <div className="relative aspect-square w-full bg-neutral-100 overflow-hidden flex items-center justify-center">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            loading="lazy"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-xl font-black text-neutral-300 uppercase">
                            {product.title.slice(0, 2)}
                          </span>
                        )}

                        {/* Discount Percentage Badge Only */}
                        {getProductDiscountPercent(product) > 0 && (
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#ac632e] text-white text-[9px] font-black uppercase tracking-wider shadow-xs">
                            {getProductDiscountPercent(product)}% OFF
                          </span>
                        )}

                        {/* Wishlist Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(product);
                          }}
                          className={`absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center shadow-xs transition-all cursor-pointer z-10 ${
                            wishlisted
                              ? 'bg-rose-500 text-white'
                              : 'bg-white/90 hover:bg-white text-neutral-700 hover:text-rose-500'
                          }`}
                          title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                          aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Content Info */}
                      <div className="px-2.5 py-2 sm:px-3 sm:py-2 space-y-1">
                        <div className="flex items-center justify-between gap-1 text-[8px] sm:text-[9px] text-neutral-400 font-bold uppercase tracking-wider">
                          <span className="truncate">{product.origin}</span>
                        </div>

                        <h3 className="text-xs sm:text-sm font-bold text-neutral-800 line-clamp-2 leading-snug group-hover:text-[#ac632e] transition-colors">
                          {product.title}
                        </h3>
                      </div>
                    </Link>

                    {/* Price & Action Footer */}
                    <div className="px-2.5 py-2 sm:px-3 sm:py-2 flex items-center justify-between border-t border-neutral-100/80 gap-1">
                      <div className="flex flex-col xs:flex-row xs:items-baseline gap-0.5 min-w-0">
                        <span className="text-sm sm:text-base font-black text-[#ac632e] font-mono tabular-nums leading-none">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.originalPrice && (
                          <span className="text-[10px] text-neutral-400 line-through font-mono">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 sm:gap-1">
                        {/* WhatsApp Button for Individual Product */}
                        <a
                          href={`https://wa.me/918638098776?text=${encodeURIComponent(
                            `Hello NE CRAFT ❤️\n\nInquiry: ${product.title}\nPrice: ₹${product.price.toLocaleString('en-IN')}\nLink: ${origin}/product/${product.id}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 hover:bg-[#25D366]/10 active:scale-90 rounded-md transition-all cursor-pointer shrink-0"
                          title="Inquire on WhatsApp"
                          aria-label={`Inquire about ${product.title} on WhatsApp`}
                        >
                          <WhatsAppIcon className="w-5 h-5 sm:w-5.5 sm:h-5.5 drop-shadow-2xs" />
                        </a>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            addToCart(product, 1);
                          }}
                          className="p-1 text-neutral-900 hover:text-[#ac632e] active:scale-90 transition-all cursor-pointer shrink-0"
                          title="Add to Cart"
                          aria-label="Add to Cart"
                        >
                          <Plus className="w-6 h-6 sm:w-6.5 sm:h-6.5 stroke-[2.8]" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. PRODUCT DETAIL & INQUIRY MODAL */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-100 max-h-[92vh] flex flex-col"
            >
              {/* Header */}
              <div className="bg-[#617b54] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-widest text-[#e2a878]">
                    PRODUCT DETAILS
                  </span>
                </div>
                <button
                  onClick={handleCloseProductModal}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-left text-neutral-800">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Photo Box */}
                  <div className="relative aspect-square w-full bg-neutral-100 rounded-xl overflow-hidden ring-1 ring-black/10 flex items-center justify-center">
                    {selectedProduct.image ? (
                      <Image
                        src={selectedProduct.image}
                        alt={selectedProduct.title}
                        fill
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-3xl font-black text-neutral-300 uppercase">
                        {selectedProduct.title.slice(0, 2)}
                      </span>
                    )}
                  </div>

                  {/* Title & Specs */}
                  <div className="space-y-3">
                    <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-tight text-[#495f3e] leading-snug">
                      {selectedProduct.title}
                    </h3>

                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-extrabold text-[#ac632e] font-mono tabular-nums">
                        ₹{selectedProduct.price.toLocaleString('en-IN')}
                      </span>
                      {selectedProduct.originalPrice && (
                        <span className="text-xs text-neutral-400 line-through font-mono">
                          ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="bg-[#FAF5EC] p-3 rounded-xl border border-[#eedec9] space-y-1 text-xs">
                      <p className="text-neutral-600">
                        <strong className="text-neutral-800">Origin:</strong> {selectedProduct.origin}
                      </p>

                      <p className="text-neutral-600">
                        <strong className="text-neutral-800">Material:</strong> {selectedProduct.material}
                      </p>
                    </div>

                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {selectedProduct.description}
                    </p>

                    {/* Quick WhatsApp Action Button in Modal */}
                    <a
                      href={`https://wa.me/918638098776?text=${encodeURIComponent(
                        `Hello NE CRAFT ❤️\n\nInquiry: ${selectedProduct.title}\nPrice: ₹${selectedProduct.price.toLocaleString('en-IN')}\nLink: ${origin}/collections?product=${selectedProduct.id}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      <WhatsAppIcon variant="monochrome" className="w-4 h-4 text-white" />
                      <span>Chat on WhatsApp about this Product</span>
                    </a>
                  </div>
                </div>

                {/* Inquiry Form */}
                <div className="pt-3 border-t border-neutral-100">
                  {inquirySubmitted ? (
                    <div className="p-5 bg-[#FAF5EC] rounded-xl text-center space-y-2 border border-[#eedec9]">
                      <CheckCircle2 className="w-8 h-8 text-[#ac632e] mx-auto" />
                      <h4 className="text-base font-bold text-[#495f3e]">Inquiry Sent Successfully!</h4>
                      <p className="text-xs text-neutral-600">
                        Our artisan coordinator will contact you at <strong>{customerPhone}</strong> within 24 hours regarding custom packing and dispatch for <strong>{selectedProduct.title}</strong>.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-3">
                      <span className="text-xs font-extrabold uppercase tracking-widest text-[#ac632e] block">
                        Direct Artisan Order & Availability Inquiry
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Ananya Roy"
                            className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={quantity}
                            onChange={(e) => setQuantity(Number(e.target.value))}
                            className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-[#ac632e] hover:bg-[#925123] text-white font-bold text-xs uppercase tracking-widest rounded-sm transition-all shadow-md cursor-pointer"
                      >
                        CONFIRM ARTISAN INQUIRY (₹{(selectedProduct.price * quantity).toLocaleString('en-IN')})
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. FOOTER */}
      <Footer
        onOpenGetStarted={() => setGetStartedOpen(true)}
        onOpenLearnMore={() => setLearnMoreOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenFAQ={() => setFaqOpen(true)}
      />

      {/* Common Modals */}
      <Modals
        getStartedOpen={getStartedOpen}
        onCloseGetStarted={() => setGetStartedOpen(false)}
        learnMoreOpen={learnMoreOpen}
        onCloseLearnMore={() => setLearnMoreOpen(false)}
        selectedConcept={null}
        onCloseConcept={() => {}}
        selectedProject={null}
        onCloseProject={() => {}}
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

export default function CollectionsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f7f5ef] flex items-center justify-center p-6 text-[#617b54] font-bold text-sm">
        Loading Collections...
      </div>
    }>
      <CollectionsContent />
    </Suspense>
  );
}


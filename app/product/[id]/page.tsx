'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Heart,
  Maximize2,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { useProducts } from '@/context/ProductsContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useIsMounted } from '@/lib/useIsMounted';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  getProductDiscountPercent,
  getProductSizeOptions,
  ProductSizeOption,
} from '@/lib/products';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';

const Footer = dynamic(() => import('@/components/Footer'), {
  loading: () => <div className="min-h-[280px] w-full bg-[#fbf6ee] animate-pulse" />,
});

const Modals = dynamic(() => import('@/components/Modals'), {
  ssr: false,
});

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const productId = Array.isArray(rawId) ? rawId[0] : rawId || '';

  const { products, loading } = useProducts();
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    wishlistItems,
  } = useCart();
  const { user } = useAuth();
  const mounted = useIsMounted();

  const product = useMemo(
    () => products.find((p) => p.id === productId) || null,
    [products, productId]
  );

  const sizeOptions: ProductSizeOption[] = useMemo(
    () => getProductSizeOptions(product),
    [product]
  );

  const [selectedSize, setSelectedSize] = useState<string>('');
  const activeSizeCode =
    selectedSize || product?.size || sizeOptions[0]?.code || 'Standard';
  const activeSizeObj =
    sizeOptions.find((s) => s.code === activeSizeCode) || sizeOptions[0];

  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [justAddedToCart, setJustAddedToCart] = useState<boolean>(false);

  // Buy Now Modal State
  const [buyNowOpen, setBuyNowOpen] = useState<boolean>(false);
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerPhone, setBuyerPhone] = useState<string>('');
  const [buyerAddress, setBuyerAddress] = useState<string>('');
  const [buyerPincode, setBuyerPincode] = useState<string>('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState<boolean>(false);

  // Common Navbar/Footer Modals
  const [getStartedOpen, setGetStartedOpen] = useState<boolean>(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState<boolean>(false);
  const [faqOpen, setFaqOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  // Gallery images dynamically built from admin-managed product.image and product.images
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const allImgs = [product.image, ...(product.images || [])].filter(
      (u): u is string => typeof u === 'string' && u.trim().length > 0
    );
    return Array.from(new Set(allImgs));
  }, [product]);

  // Related products
  const relatedProducts = useMemo(() => {
    if (!product) return products.slice(0, 5);
    const sameCategory = products.filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id
    );
    const others = products.filter(
      (p) => p.categoryId !== product.categoryId && p.id !== product.id
    );
    return [...sameCategory, ...others].slice(0, 5);
  }, [products, product]);

  const wishlisted = product ? isInWishlist(product.id) : false;
  const originUrl = mounted && typeof window !== 'undefined' ? window.location.origin : '';
  const productUrl = `${originUrl}/product/${product?.id || productId}`;

  const discountPercent = useMemo(() => {
    if (!product) return 0;
    return getProductDiscountPercent(product);
  }, [product]);

  const effectiveOriginalPrice = useMemo(() => {
    if (!product) return undefined;
    if (product.originalPrice && product.originalPrice > product.price) {
      return product.originalPrice;
    }
    if (discountPercent > 0 && discountPercent < 100) {
      return Math.round(product.price / (1 - discountPercent / 100));
    }
    return undefined;
  }, [product, discountPercent]);

  const savingsAmount = useMemo(() => {
    if (!product || !effectiveOriginalPrice || effectiveOriginalPrice <= product.price) return 0;
    return effectiveOriginalPrice - product.price;
  }, [product, effectiveOriginalPrice]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, activeSizeCode);
    setJustAddedToCart(true);
    setTimeout(() => setJustAddedToCart(false), 2000);
  };

  const handleBuyNowClick = () => {
    if (!product) return;
    setOrderPlacedSuccess(false);
    setBuyNowOpen(true);
  };

  const handleCompleteBuyNowOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setIsSubmittingOrder(true);
    try {
      const orderRef = doc(collection(db, 'inquiries'));
      await setDoc(orderRef, {
        id: orderRef.id,
        type: 'buy_now_order',
        userId: user?.uid || 'guest',
        userName: buyerName,
        userPhone: buyerPhone,
        deliveryAddress: `${buyerAddress}, PIN: ${buyerPincode}`,
        productId: product.id,
        productTitle: product.title,
        productImage: product.image,
        selectedSize: activeSizeCode,
        quantity,
        unitPrice: product.price,
        totalPrice: product.price * quantity,
        status: 'Order Placed',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Order save notice:', err);
    } finally {
      setIsSubmittingOrder(false);
      setOrderPlacedSuccess(true);
    }
  };

  const handleShareProduct = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(productUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-neutral-900 font-sans pb-24 sm:pb-16">
      {/* 1. TOP NAVBAR */}
      <Navbar
        onOpenGetStarted={() => setGetStartedOpen(true)}
        onOpenLearnMore={() => setLearnMoreOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenFAQ={() => setFaqOpen(true)}
      />

      {/* 2. BREADCRUMB & BACK NAVIGATION BAR */}
      <div className="w-full bg-white border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-neutral-500 overflow-x-auto whitespace-nowrap">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-[#617b54] hover:text-white text-neutral-700 font-bold transition-colors cursor-pointer mr-1 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <Link href="/" className="hover:text-[#ac632e] transition-colors font-medium">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <Link
              href="/collections"
              className="hover:text-[#ac632e] transition-colors font-medium"
            >
              Collections
            </Link>
            {product && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <Link
                  href={`/collections?category=${product.categoryId}`}
                  className="hover:text-[#ac632e] transition-colors font-medium"
                >
                  {product.category}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span className="text-neutral-900 font-bold truncate max-w-[180px] sm:max-w-xs">
                  {product.title}
                </span>
              </>
            )}
          </div>

          {/* Wishlist Counter Shortcut */}
          <div className="flex items-center gap-2 shrink-0">
            {wishlistItems.length > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
                <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                <span>{wishlistItems.length} Wishlisted</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleShareProduct}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition-colors cursor-pointer"
              title="Copy Product Link"
            >
              {copiedShare ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 3. MAIN PRODUCT DETAILS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {loading && !product ? (
          /* SKELETON LOADING STATE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-5 sm:p-8 rounded-2xl border border-neutral-200/80 shadow-xs">
            <div className="lg:col-span-6 space-y-4">
              <Skeleton className="w-full aspect-square rounded-2xl" />
              <div className="grid grid-cols-4 gap-3">
                <Skeleton className="aspect-square rounded-xl" />
                <Skeleton className="aspect-square rounded-xl" />
                <Skeleton className="aspect-square rounded-xl" />
                <Skeleton className="aspect-square rounded-xl" />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="h-9 w-full rounded-lg" />
              <Skeleton className="h-6 w-48 rounded-md" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl" />
              </div>
              <Skeleton className="h-36 w-full rounded-xl" />
            </div>
          </div>
        ) : !product ? (
          /* PRODUCT NOT FOUND STATE */
          <div className="bg-white rounded-2xl p-10 sm:p-16 text-center border border-neutral-200 max-w-xl mx-auto my-8 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FAF5EC] text-[#ac632e] flex items-center justify-center mx-auto border border-[#eedec9]">
              <Package className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold uppercase text-neutral-900">
              Product Not Found
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              The handicraft item you are looking for may have been moved or updated. Browse our full collection of authentic Assam & Northeast crafts below.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link
                href="/collections"
                className="px-6 py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm"
              >
                Explore All Collections
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                Go Home
              </Link>
            </div>
          </div>
        ) : (
          /* FULL PRODUCT DETAILS CONTENT */
          <div className="space-y-10">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-neutral-200/90 shadow-xs p-4 sm:p-6 lg:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 text-left">
                {/* =================================================== */}
                {/* LEFT COLUMN: PRODUCT GALLERY & VISUAL SHOWCASE      */}
                {/* =================================================== */}
                <div className="lg:col-span-6 space-y-3.5">
                  {/* Main Image Container */}
                  <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/80 group flex items-center justify-center">
                    {galleryImages[activeImageIndex] || product.image ? (
                      <Image
                        src={galleryImages[activeImageIndex] || product.image}
                        alt={product.title}
                        fill
                        priority
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-103"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Package className="w-16 h-16 text-neutral-300" />
                    )}

                    {/* Top Left Badge: Discount Percentage Only */}
                    {discountPercent > 0 && (
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                        <span className="px-2.5 py-1 rounded-lg bg-[#ac632e] text-white font-black text-[11px] uppercase tracking-wider shadow-md">
                          {discountPercent}% OFF
                        </span>
                      </div>
                    )}

                    {/* Top Right Actions: Wishlist Heart & Fullscreen Zoom */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md cursor-pointer active:scale-90 border ${
                          wishlisted
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'bg-white/90 hover:bg-white text-neutral-700 border-neutral-200'
                        }`}
                        title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        aria-label="Toggle Wishlist"
                      >
                        <Heart
                          className={`w-5 h-5 transition-transform ${
                            wishlisted ? 'fill-current scale-110' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setZoomOpen(true)}
                        className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-neutral-700 border border-neutral-200 flex items-center justify-center transition-all shadow-md cursor-pointer active:scale-90"
                        title="Zoom Image"
                        aria-label="Zoom Image"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail Strip */}
                  <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                    {galleryImages.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          activeImageIndex === idx
                            ? 'border-[#617b54] ring-2 ring-[#617b54]/25 scale-[0.98]'
                            : 'border-neutral-200 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`${product.title} view ${idx + 1}`}
                          fill
                          className="object-cover"
                          sizes="120px"
                          referrerPolicy="no-referrer"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* =================================================== */}
                {/* RIGHT COLUMN: ALL DETAILS, SIZE, CART, WISH, BUY    */}
                {/* =================================================== */}
                <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    {/* Category & Stock Status Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/collections?category=${product.categoryId}`}
                        className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#617b54] bg-[#617b54]/10 px-3 py-1 rounded-md hover:bg-[#617b54]/20 transition-colors"
                      >
                        {product.category}
                      </Link>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          product.inStock
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            product.inStock ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {product.inStock ? 'In Stock & Ready to Ship' : 'Crafted on Order'}
                      </span>
                    </div>

                    {/* Product Title */}
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-neutral-900 tracking-tight leading-snug">
                      {product.title}
                    </h1>

                    {/* Price Block */}
                    <div className="p-4 rounded-2xl bg-[#FAF5EC] border border-[#eedec9] space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="text-2xl sm:text-3xl font-black text-[#ac632e] font-mono tabular-nums">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {effectiveOriginalPrice && effectiveOriginalPrice > product.price && (
                          <>
                            <span className="text-sm sm:text-base text-neutral-400 line-through font-mono">
                              MRP ₹{effectiveOriginalPrice.toLocaleString('en-IN')}
                            </span>
                            {discountPercent > 0 && (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-extrabold text-[11px] rounded-md">
                                Save ₹{savingsAmount.toLocaleString('en-IN')} ({discountPercent}% OFF)
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500 font-medium">
                        Inclusive of all taxes • Free insured artisan shipping across India
                      </p>
                    </div>

                    {/* ================================================= */}
                    {/* SIZE / DIMENSION SELECTOR                         */}
                    {/* ================================================= */}
                    {sizeOptions.length > 0 && (
                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                            <Ruler className="w-3.5 h-3.5 text-[#617b54]" />
                            <span>Select Size:</span>
                            <span className="text-[#ac632e] font-black">{activeSizeCode}</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setSizeGuideOpen(!sizeGuideOpen)}
                            className="text-[11px] font-bold text-[#617b54] hover:underline cursor-pointer"
                          >
                            {sizeGuideOpen ? 'Hide Size Chart' : 'Size & Dimension Guide'}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {sizeOptions.map((option) => {
                            const isSelected = activeSizeCode === option.code;
                            return (
                              <button
                                key={option.code}
                                type="button"
                                onClick={() => setSelectedSize(option.code)}
                                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                  isSelected
                                    ? 'border-[#617b54] bg-[#617b54]/10 text-neutral-900 ring-2 ring-[#617b54]/20'
                                    : 'border-neutral-200 bg-white hover:border-neutral-300 text-neutral-700'
                                }`}
                              >
                                <div className="flex items-center justify-between w-full">
                                  <span className="text-xs font-extrabold">{option.label}</span>
                                  {isSelected && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#617b54] shrink-0" />
                                  )}
                                </div>
                                <span className="text-[10px] text-neutral-500 font-medium truncate mt-0.5">
                                  {option.dimensions}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Selected Size Dimension Pill */}
                        {activeSizeObj && (
                          <div className="px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
                            <span>
                              <strong className="text-neutral-800">Dimensions:</strong>{' '}
                              {activeSizeObj.dimensions}
                            </span>
                            <span>
                              <strong className="text-neutral-800">Approx. Weight:</strong>{' '}
                              {activeSizeObj.weight}
                            </span>
                          </div>
                        )}

                        {/* Collapsible Size Guide */}
                        <AnimatePresence>
                          {sizeGuideOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="p-3.5 rounded-xl bg-[#FAF5EC] border border-[#eedec9] text-xs space-y-2">
                                <div className="flex items-center justify-between font-bold text-[#495f3e]">
                                  <span>Artisan Craft Size & Dimension Reference</span>
                                  <button
                                    type="button"
                                    onClick={() => setSizeGuideOpen(false)}
                                    className="text-neutral-400 hover:text-neutral-700"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="divide-y divide-[#eedec9]/60 text-[11px]">
                                  {sizeOptions.map((s) => (
                                    <div
                                      key={s.code}
                                      className="py-1.5 flex items-center justify-between gap-2"
                                    >
                                      <span className="font-bold text-neutral-800">{s.label}</span>
                                      <span className="text-neutral-600">{s.dimensions}</span>
                                      <span className="text-neutral-500 font-mono">{s.weight}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {/* ================================================= */}
                    {/* QUANTITY SELECTOR                                 */}
                    {/* ================================================= */}
                    <div className="flex items-center gap-4 pt-1">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-800">
                        Quantity:
                      </span>
                      <div className="inline-flex items-center border border-neutral-300 rounded-xl bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                          aria-label="Decrease Quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-xs font-extrabold font-mono">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                          className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                          aria-label="Increase Quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-neutral-500 font-medium">
                        Total:{' '}
                        <strong className="text-neutral-900 font-mono">
                          ₹{(product.price * quantity).toLocaleString('en-IN')}
                        </strong>
                      </span>
                    </div>

                    {/* ================================================= */}
                    {/* PRIMARY ACTION BUTTONS: CART, BUY NOW, WISHLIST   */}
                    {/* ================================================= */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2">
                      {/* ADD TO CART BUTTON */}
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className={`sm:col-span-5 py-3.5 px-4 active:scale-[0.99] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          justAddedToCart
                            ? 'bg-emerald-700 hover:bg-emerald-800'
                            : 'bg-[#617b54] hover:bg-[#4f6644]'
                        }`}
                      >
                        {justAddedToCart ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>Added to Cart!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4 shrink-0" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      {/* BUY NOW (COMING SOON) BUTTON */}
                      <button
                        type="button"
                        disabled
                        className="sm:col-span-4 py-3.5 px-4 bg-neutral-200 text-neutral-500 border border-neutral-300/80 font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-not-allowed select-none"
                        title="Coming Soon"
                      >
                        <Zap className="w-4 h-4 shrink-0 opacity-60" />
                        <span>Coming Soon</span>
                      </button>

                      {/* WISHLIST BUTTON */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        className={`sm:col-span-3 py-3.5 px-3 rounded-xl font-extrabold text-xs uppercase tracking-wider border transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                          wishlisted
                            ? 'bg-rose-50 border-rose-300 text-rose-600'
                            : 'bg-white hover:bg-neutral-50 border-neutral-300 text-neutral-700'
                        }`}
                        title={wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                      >
                        <Heart
                          className={`w-4 h-4 shrink-0 ${
                            wishlisted ? 'fill-rose-500 text-rose-500' : ''
                          }`}
                        />
                        <span>{wishlisted ? 'Wishlisted' : 'Wishlist'}</span>
                      </button>
                    </div>

                    {/* Direct WhatsApp Inquiry Bar */}
                    <a
                      href={`https://wa.me/918638098776?text=${encodeURIComponent(
                        `Hello NE CRAFT ❤️\n\nI want to order / inquire about:\nProduct: ${product.title}${sizeOptions.length > 0 ? `\nSize: ${activeSizeCode}` : ''}\nQuantity: ${quantity}\nPrice: ₹${(product.price * quantity).toLocaleString('en-IN')}\nLink: ${productUrl}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#25D366]/10 hover:bg-[#25D366]/15 border border-[#25D366]/30 text-[#128C7E] font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>Inquire or Custom Order on WhatsApp</span>
                    </a>

                    {/* ================================================= */}
                    {/* DESCRIPTION & FULL SPECIFICATIONS                 */}
                    {/* ================================================= */}
                    <div className="pt-4 border-t border-neutral-200/80 space-y-4">
                      <div>
                        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#495f3e] mb-1.5">
                          Product Description
                        </h2>
                        <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      {/* Complete Specifications Grid */}
                      <div>
                        <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#495f3e] mb-2">
                          Complete Product Details & Specifications
                        </h3>
                        <div className="bg-neutral-50 rounded-xl border border-neutral-200/80 divide-y divide-neutral-200/60 text-xs">
                          <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                            <span className="font-bold text-neutral-500">Product Name</span>
                            <span className="col-span-2 font-bold text-neutral-900">
                              {product.title}
                            </span>
                          </div>
                          <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                            <span className="font-bold text-neutral-500">Category</span>
                            <span className="col-span-2 font-semibold text-neutral-800">
                              {product.category}
                            </span>
                          </div>
                          {sizeOptions.length > 0 && (
                            <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                              <span className="font-bold text-neutral-500">Selected Size</span>
                              <span className="col-span-2 font-bold text-[#ac632e]">
                                {activeSizeObj?.label || activeSizeCode}
                                {activeSizeObj?.dimensions ? ` (${activeSizeObj.dimensions})` : ''}
                              </span>
                            </div>
                          )}
                          {activeSizeObj?.weight && (
                            <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                              <span className="font-bold text-neutral-500">Approx. Weight</span>
                              <span className="col-span-2 font-semibold text-neutral-800">
                                {activeSizeObj.weight}
                              </span>
                            </div>
                          )}
                          {product.material && (
                            <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                              <span className="font-bold text-neutral-500">Primary Material</span>
                              <span className="col-span-2 font-semibold text-neutral-800">
                                {product.material}
                              </span>
                            </div>
                          )}
                          {product.origin && (
                            <div className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                              <span className="font-bold text-neutral-500">Place of Origin</span>
                              <span className="col-span-2 font-semibold text-neutral-800">
                                {product.origin}
                              </span>
                            </div>
                          )}

                          {product.specifications &&
                            product.specifications
                              .filter((spec) => spec && spec.label && spec.value)
                              .map((spec, idx) => (
                                <div key={idx} className="p-2.5 px-3.5 grid grid-cols-3 gap-2">
                                  <span className="font-bold text-neutral-500">{spec.label}</span>
                                  <span className="col-span-2 font-semibold text-neutral-800">
                                    {spec.value}
                                  </span>
                                </div>
                              ))}
                        </div>
                      </div>

                      {/* Trust Badges */}
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <div className="p-2.5 rounded-xl bg-[#FAF5EC] border border-[#eedec9] text-center space-y-1">
                          <Truck className="w-4 h-4 text-[#ac632e] mx-auto" />
                          <span className="text-[10px] font-bold text-neutral-800 block leading-tight">
                            Free Insured Delivery
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F2F6F0] border border-[#D2E0CD] text-center space-y-1">
                          <ShieldCheck className="w-4 h-4 text-[#617b54] mx-auto" />
                          <span className="text-[10px] font-bold text-neutral-800 block leading-tight">
                            100% Authentic Craft
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-neutral-100 border border-neutral-200 text-center space-y-1">
                          <Sparkles className="w-4 h-4 text-[#ac632e] mx-auto" />
                          <span className="text-[10px] font-bold text-neutral-800 block leading-tight">
                            Contact for Damaged Exchange
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================== */}
            {/* RELATED / SIMILAR HANDICRAFTS SECTION               */}
            {/* =================================================== */}
            <div className="space-y-4 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#495f3e]">
                    Similar Handicrafts
                  </h2>
                </div>
                <Link
                  href={`/collections?category=${product.categoryId}`}
                  className="text-xs font-bold text-[#617b54] hover:text-[#495f3e] flex items-center gap-1"
                >
                  <span>View Category</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {relatedProducts.map((relProd) => {
                  const isRelWish = isInWishlist(relProd.id);
                  return (
                    <div
                      key={relProd.id}
                      onClick={() => router.push(`/product/${relProd.id}`)}
                      role="link"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          router.push(`/product/${relProd.id}`);
                        }
                      }}
                      className="group bg-white rounded-xl overflow-hidden border border-neutral-200/90 shadow-2xs hover:shadow-lg hover:border-[#617b54]/40 transition-all flex flex-col justify-between cursor-pointer"
                    >
                      <Link href={`/product/${relProd.id}`} className="block">
                        <div className="relative aspect-square w-full bg-neutral-100 overflow-hidden flex items-center justify-center">
                          {relProd.image ? (
                            <Image
                              src={relProd.image}
                              alt={relProd.title}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                              sizes="(max-width: 640px) 50vw, 20vw"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <Package className="w-8 h-8 text-neutral-300" />
                          )}
                          {getProductDiscountPercent(relProd) > 0 && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#ac632e] text-white font-black text-[10px] uppercase tracking-wider shadow-xs z-10">
                              {getProductDiscountPercent(relProd)}% OFF
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(relProd);
                            }}
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer z-10 ${
                              isRelWish
                                ? 'bg-rose-500 text-white'
                                : 'bg-white/85 hover:bg-white text-neutral-700'
                            }`}
                            aria-label="Wishlist"
                          >
                            <Heart className={`w-3.5 h-3.5 ${isRelWish ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block truncate">
                            {relProd.origin}
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-neutral-800 line-clamp-2 group-hover:text-[#ac632e] transition-colors">
                            {relProd.title}
                          </h3>
                        </div>
                      </Link>
                      <div className="px-2.5 py-2 border-t border-neutral-100 flex items-center justify-between">
                        <span className="text-sm font-black text-[#ac632e] font-mono">
                          ₹{relProd.price.toLocaleString('en-IN')}
                        </span>
                        <span className="px-2.5 py-1 bg-[#617b54]/10 group-hover:bg-[#617b54] text-[#617b54] group-hover:text-white text-[10px] font-extrabold uppercase rounded-md transition-colors">
                          View Details
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ========================================================= */}
      {/* STICKY MOBILE ACTION BAR (WISH + ADD TO CART + BUY NOW)   */}
      {/* ========================================================= */}
      {product && (
        <div className="fixed bottom-16 inset-x-0 z-30 sm:hidden bg-white/95 backdrop-blur-md border-t border-neutral-200 px-3 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
              wishlisted
                ? 'bg-rose-50 border-rose-300 text-rose-600'
                : 'bg-neutral-50 border-neutral-300 text-neutral-700'
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart className={`w-5 h-5 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3 px-3 bg-[#617b54] active:bg-[#4f6644] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>Add to Cart</span>
          </button>

          <button
            type="button"
            disabled
            className="flex-1 py-3 px-3 bg-neutral-200 text-neutral-500 border border-neutral-300/80 font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed select-none"
            title="Coming Soon"
          >
            <Zap className="w-4 h-4 shrink-0 opacity-60" />
            <span>Coming Soon</span>
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* BUY NOW EXPRESS CHECKOUT MODAL                            */}
      {/* ========================================================= */}
      <AnimatePresence>
        {buyNowOpen && product && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden max-h-[92vh] flex flex-col text-left"
            >
              {/* Modal Header */}
              <div className="bg-[#ac632e] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-200" />
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
                      Express Buy Now Checkout
                    </h3>
                    <p className="text-[11px] text-white/85">
                      Direct Artisan Dispatch • Cash on Delivery / WhatsApp Confirmation
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBuyNowOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                {/* Order Summary Box */}
                <div className="p-3 bg-[#FAF5EC] rounded-xl border border-[#eedec9] flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-neutral-200 shrink-0 border border-neutral-200">
                    <Image
                      src={product.image}
                      alt={product.title}
                      fill
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-extrabold text-neutral-900 line-clamp-1">
                      {product.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-600 mt-0.5">
                      <span>
                        Size: <strong className="text-neutral-900">{activeSizeCode}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Qty: <strong className="text-neutral-900">{quantity}</strong>
                      </span>
                    </div>
                    <p className="text-sm font-black text-[#ac632e] font-mono mt-1">
                      Total: ₹{(product.price * quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {orderPlacedSuccess ? (
                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h4 className="text-base font-extrabold text-emerald-950 uppercase">
                      Order Placed Successfully!
                    </h4>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Thank you, <strong>{buyerName}</strong>! Your order for{' '}
                      <strong>{product.title}</strong> (Size: {activeSizeCode}, Qty: {quantity}) has
                      been registered. Our coordinator will contact you at{' '}
                      <strong>{buyerPhone}</strong> shortly.
                    </p>
                    <div className="pt-2 flex flex-col sm:flex-row gap-2">
                      <a
                        href={`https://wa.me/918638098776?text=${encodeURIComponent(
                          `Hello NE CRAFT ❤️\n\nI just placed a Buy Now order:\nProduct: ${product.title}${sizeOptions.length > 0 ? `\nSize: ${activeSizeCode}` : ''}\nQty: ${quantity}\nTotal: ₹${(product.price * quantity).toLocaleString('en-IN')}\nName: ${buyerName}\nPhone: ${buyerPhone}\nAddress: ${buyerAddress} (${buyerPincode})\nLink: ${productUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5"
                      >
                        <WhatsAppIcon variant="monochrome" className="w-4 h-4 text-white" />
                        <span>Send Order on WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setBuyNowOpen(false)}
                        className="py-2.5 px-4 bg-neutral-900 text-white font-bold text-xs uppercase rounded-xl cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleCompleteBuyNowOrder} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                          Phone / WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                        Complete Delivery Address *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={buyerAddress}
                        onChange={(e) => setBuyerAddress(e.target.value)}
                        placeholder="House No, Street, Landmark, City, State"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                        Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={buyerPincode}
                        onChange={(e) => setBuyerPincode(e.target.value)}
                        placeholder="e.g. 781014"
                        className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                      />
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={isSubmittingOrder}
                        className="flex-1 py-3 px-4 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingOrder ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Zap className="w-4 h-4 fill-current" />
                        )}
                        <span>
                          Confirm Order (₹{(product.price * quantity).toLocaleString('en-IN')})
                        </span>
                      </button>

                      <a
                        href={`https://wa.me/918638098776?text=${encodeURIComponent(
                          `Hello NE CRAFT ❤️\n\nI want to Buy Now:\nProduct: ${product.title}${sizeOptions.length > 0 ? `\nSize: ${activeSizeCode}` : ''}\nQty: ${quantity}\nTotal: ₹${(product.price * quantity).toLocaleString('en-IN')}\nLink: ${productUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <WhatsAppIcon variant="monochrome" className="w-4 h-4 text-white" />
                        <span>Instant WhatsApp Buy</span>
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* FULLSCREEN IMAGE ZOOM MODAL                               */}
      {/* ========================================================= */}
      <AnimatePresence>
        {zoomOpen && product && (
          <div
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl aspect-square rounded-2xl overflow-hidden bg-neutral-900"
            >
              <Image
                src={galleryImages[activeImageIndex] || product.image}
                alt={product.title}
                fill
                className="object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. FOOTER */}
      <Footer
        onOpenGetStarted={() => setGetStartedOpen(true)}
        onOpenLearnMore={() => setLearnMoreOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenFAQ={() => setFaqOpen(true)}
      />

      {/* 5. GLOBAL MODALS */}
      <Modals
        getStartedOpen={getStartedOpen}
        onCloseGetStarted={() => setGetStartedOpen(false)}
        learnMoreOpen={learnMoreOpen}
        onCloseLearnMore={() => setLearnMoreOpen(false)}
        faqOpen={faqOpen}
        onCloseFAQ={() => setFaqOpen(false)}
        contactOpen={contactOpen}
        onCloseContact={() => setContactOpen(false)}
        selectedConcept={null}
        onCloseConcept={() => {}}
        selectedProject={null}
        onCloseProject={() => {}}
        selectedBadge={null}
        onCloseBadge={() => {}}
      />
    </main>
  );
}

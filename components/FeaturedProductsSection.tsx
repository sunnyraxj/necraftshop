'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Plus, ChevronRight, ArrowRight, Heart } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { useProducts } from '@/context/ProductsContext';
import { useCart } from '@/context/CartContext';
import { useIsMounted } from '@/lib/useIsMounted';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { getProductDiscountPercent } from '@/lib/products';

export default function FeaturedProductsSection() {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { products, loading } = useProducts();
  const mounted = useIsMounted();

  // Display top 10 featured products (2 full rows of 5 cards on desktop, 4 on tablet)
  const featuredProducts = products.slice(0, 10);
  const origin = mounted ? window.location.origin : '';

  return (
    <section className="w-full bg-[#f9f8f3] pt-10 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-10 border-t border-b border-neutral-200/60">
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 text-left">
          <div>
            <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#ac632e] block mb-1">
              ARTISAN CURATED CATALOG
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#495f3e] leading-tight">
              Featured Products
            </h2>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#617b54] hover:bg-[#4f6644] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all self-start sm:self-end cursor-pointer group"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Products Grid: 2 cols on mobile, 4 cols on tablet, 5 cols on desktop */}
        {!loading && featuredProducts.length === 0 ? (
          <div className="py-12 px-6 text-center bg-white rounded-xl border border-neutral-200/80">
            <p className="text-sm font-bold text-neutral-700">No products published yet.</p>
            <p className="text-xs text-neutral-500 mt-1">Products added from the admin panel will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5 md:gap-4">
            {loading && products.length === 0
              ? Array.from({ length: 10 }).map((_, i) => (
                  <ProductCardSkeleton key={`skeleton-${i}`} />
                ))
              : featuredProducts.map((product, index) => {
                  const wishlisted = isInWishlist(product.id);
                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: index * 0.04 }}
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
                        {/* Product Image */}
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
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#ac632e] text-white text-[9px] font-black uppercase tracking-wider shadow-xs">
                              {getProductDiscountPercent(product)}% OFF
                            </span>
                          )}

                          {/* Wishlist Toggle Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(product);
                            }}
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer z-10 ${
                              wishlisted
                                ? 'bg-rose-500 text-white'
                                : 'bg-white/90 hover:bg-white text-neutral-700 hover:text-rose-500'
                            }`}
                            title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                            aria-label="Wishlist"
                          >
                            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        {/* Content Info */}
                        <div className="px-2.5 py-2 sm:px-3 sm:py-2.5 space-y-1">
                          <div className="flex items-center justify-between gap-1 text-[9px] text-neutral-400 font-bold uppercase tracking-wider">
                            <span className="truncate">{product.origin}</span>
                          </div>
                          <h3 className="text-xs sm:text-sm font-bold text-neutral-800 line-clamp-2 leading-snug group-hover:text-[#ac632e] transition-colors">
                            {product.title}
                          </h3>
                        </div>
                      </Link>

                      {/* Price & Add to Cart Footer */}
                      <div className="px-2.5 py-2 sm:px-3 sm:py-2 flex items-center justify-between border-t border-neutral-100/80 gap-1">
                        <div className="flex flex-col">
                          <span className="text-sm sm:text-base font-black text-[#ac632e] font-mono tabular-nums leading-none">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          {product.originalPrice && (
                            <span className="text-[10px] text-neutral-400 line-through font-mono mt-0.5">
                              ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-0.5 sm:gap-1">
                          {/* WhatsApp Inquire Button for this specific product */}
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

        {/* Bottom CTA Redirect Button */}
        {products.length > 0 && (
          <div className="mt-8 sm:mt-10 text-center">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#ac632e] hover:bg-[#925123] active:scale-95 text-white text-xs sm:text-sm font-extrabold uppercase tracking-widest rounded-lg shadow-md transition-all cursor-pointer group"
            >
              <span>Explore Entire Shop Catalog ({products.length} Items)</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

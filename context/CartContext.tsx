'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Heart, ShoppingCart, X } from 'lucide-react';
import { Product } from '@/lib/products';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
}

interface ToastInfo {
  title: string;
  image: string;
  price: number;
  type?: 'cart' | 'wishlist-add' | 'wishlist-remove';
  size?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedSize?: string) => void;
  removeFromCart: (productId: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistItems: Product[];
  toggleWishlist: (product: Product) => boolean;
  isInWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
  wishlistCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'rupohi_axom_cart';
const WISHLIST_STORAGE_KEY = 'ne_craft_wishlist';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastInfo, setToastInfo] = useState<ToastInfo | null>(null);

  // Load cart and wishlist from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          queueMicrotask(() => {
            setCartItems(parsed);
          });
        }
      }
      const savedWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWish) {
        const parsedWish = JSON.parse(savedWish);
        if (Array.isArray(parsedWish)) {
          queueMicrotask(() => {
            setWishlistItems(parsedWish);
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  // Save wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    } catch {
      // ignore
    }
  }, [wishlistItems]);

  // Auto-dismiss toast after 2.8s
  useEffect(() => {
    if (toastInfo) {
      const timer = setTimeout(() => {
        setToastInfo(null);
      }, 2800);
      return () => clearTimeout(timer);
    }
  }, [toastInfo]);

  const addToCart = (product: Product, quantity = 1, selectedSize?: string) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.selectedSize === selectedSize
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.selectedSize === selectedSize
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
        );
      }
      return [...prev, { product, quantity, selectedSize }];
    });

    setToastInfo({
      title: product.title,
      image: product.image,
      price: product.price,
      type: 'cart',
      size: selectedSize,
    });
  };

  const removeFromCart = (productId: string, selectedSize?: string) => {
    setCartItems((prev) =>
      prev.filter((item) =>
        selectedSize !== undefined
          ? !(item.product.id === productId && item.selectedSize === selectedSize)
          : item.product.id !== productId
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && (selectedSize === undefined || item.selectedSize === selectedSize)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlistItems.some((item) => item.id === productId);
  };

  const toggleWishlist = (product: Product): boolean => {
    const exists = wishlistItems.some((item) => item.id === product.id);
    if (exists) {
      setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
      setToastInfo({
        title: product.title,
        image: product.image,
        price: product.price,
        type: 'wishlist-remove',
      });
      return false;
    } else {
      setWishlistItems((prev) => [product, ...prev]);
      setToastInfo({
        title: product.title,
        image: product.image,
        price: product.price,
        type: 'wishlist-add',
      });
      return true;
    }
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        wishlistItems,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        wishlistCount,
      }}
    >
      {children}

      {/* FLOATING INSTANT TOAST NOTIFICATION ON ADD TO CART OR WISHLIST */}
      <AnimatePresence>
        {toastInfo && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 450, damping: 30 }}
            className="fixed top-3 left-3 right-3 sm:top-5 sm:right-5 sm:left-auto z-50 bg-neutral-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-2xl border border-neutral-700/90 flex items-center gap-2.5 max-w-full sm:max-w-xs select-none pointer-events-auto mx-auto sm:mx-0 overflow-hidden"
          >
            {/* Product Thumbnail */}
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-md overflow-hidden bg-neutral-800 shrink-0 ring-1 ring-white/15">
              <Image
                src={toastInfo.image}
                alt={toastInfo.title}
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 text-left">
              {toastInfo.type === 'wishlist-add' ? (
                <div className="flex items-center gap-1 text-rose-400 font-extrabold text-[10px] uppercase tracking-wider leading-none">
                  <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                  <span>Saved to Wishlist</span>
                </div>
              ) : toastInfo.type === 'wishlist-remove' ? (
                <div className="flex items-center gap-1 text-neutral-400 font-extrabold text-[10px] uppercase tracking-wider leading-none">
                  <Heart className="w-3 h-3 text-neutral-400 shrink-0" />
                  <span>Removed from Wishlist</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-emerald-400 font-extrabold text-[10px] uppercase tracking-wider leading-none">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>Added to Cart{toastInfo.size ? ` (${toastInfo.size})` : ''}</span>
                </div>
              )}
              <p className="text-[11px] font-bold text-white truncate mt-0.5 leading-tight">
                {toastInfo.title}
              </p>
            </div>

            {/* View Cart Button */}
            {toastInfo.type === 'cart' && (
              <button
                onClick={() => {
                  setCartOpen(true);
                  setToastInfo(null);
                }}
                className="px-2 py-1 bg-[#617b54] hover:bg-[#4d6343] active:scale-95 text-white text-[10px] font-extrabold uppercase tracking-wider rounded-md transition-all shrink-0 cursor-pointer shadow-xs flex items-center gap-1"
              >
                <ShoppingCart className="w-3 h-3" />
                <span>View</span>
              </button>
            )}

            {/* Close Toast */}
            <button
              onClick={() => setToastInfo(null)}
              className="text-neutral-400 hover:text-white p-0.5 transition-colors cursor-pointer shrink-0"
              aria-label="Close Toast"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, X, Trash2, Plus, Minus, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
  } = useCart();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep('success');
  };

  const handleClose = () => {
    setCartOpen(false);
    setTimeout(() => setCheckoutStep('cart'), 300);
  };

  // WhatsApp Inquiry Function
  const handleWhatsAppInquiry = () => {
    if (cartItems.length === 0) return;

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const productList = cartItems
      .map(({ product, quantity, selectedSize }) => `- ${product.title}${selectedSize ? ` [Size: ${selectedSize}]` : ''} (x${quantity})\n  Link: ${baseUrl}/product/${product.id}`)
      .join('\n');

    const sweetMessage = `Hello NE CRAFT ❤️\n\nInquiry:\n${productList}\n\n*Total: ₹${cartSubtotal.toLocaleString('en-IN')}*`;

    const targetNumber = '8638098776';
    const whatsappUrl = `https://wa.me/91${targetNumber}?text=${encodeURIComponent(sweetMessage)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden text-left flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 240 }}
            className="relative z-10 w-full max-w-md h-full bg-white shadow-2xl border-l border-neutral-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-neutral-900 px-4 py-3.5 sm:px-5 sm:py-4 text-white flex items-center justify-between shrink-0 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#617b54]/20 border border-[#617b54]/40 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-[#617b54]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold uppercase tracking-tight text-white leading-none">
                    Shopping Cart
                  </h3>
                  <p className="text-[11px] text-neutral-400 font-medium mt-0.5">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Close Cart"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 min-h-0">
              {checkoutStep === 'success' ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-neutral-900 uppercase tracking-tight">
                    Order Inquiry Placed!
                  </h4>
                  <p className="text-xs text-neutral-600 max-w-xs mx-auto leading-relaxed">
                    Thank you, <strong className="text-neutral-800">{name || 'Valued Customer'}</strong>. Our team will contact you at <strong className="text-neutral-800">{phone}</strong> for order confirmation.
                  </p>
                  <div className="bg-neutral-50 p-3.5 rounded-xl text-left text-xs space-y-1.5 border border-neutral-200">
                    <p className="text-neutral-600"><strong>Subtotal:</strong> ₹{cartSubtotal.toLocaleString('en-IN')}</p>
                    <p className="text-neutral-600"><strong>Delivery:</strong> Free Shipping Included</p>
                    <p className="text-neutral-600"><strong>Address:</strong> {address}</p>
                  </div>
                  <button
                    onClick={() => {
                      clearCart();
                      handleClose();
                    }}
                    className="w-full py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-sm cursor-pointer"
                  >
                    Return to Shop
                  </button>
                </div>
              ) : checkoutStep === 'checkout' ? (
                <form onSubmit={handleCheckout} className="space-y-3.5 text-left">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#617b54]">
                      Shipping Details
                    </span>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 font-semibold underline cursor-pointer"
                    >
                      Back to Cart
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-neutral-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-neutral-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-neutral-700 mb-1">
                      Delivery Address & City
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House No, Street, City, State, Pincode"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                    />
                  </div>

                  <div className="bg-[#FAF5EC] p-3 rounded-xl border border-[#eedec9] flex items-center gap-2.5 text-xs text-neutral-800">
                    <ShieldCheck className="w-4 h-4 text-[#617b54] shrink-0" />
                    <span className="text-[11px] leading-tight font-medium">Free Express Shipping & Authentic Artisan Packaging</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-sm cursor-pointer mt-2"
                  >
                    PLACE ORDER (₹{cartSubtotal.toLocaleString('en-IN')})
                  </button>
                </form>
              ) : cartItems.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-neutral-800">Your cart is empty</h4>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                    Browse products and add items to your cart to begin shopping.
                  </p>
                  <button
                    onClick={handleClose}
                    className="px-4 py-2 bg-neutral-900 text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-black transition-all cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {cartItems.map(({ product, quantity, selectedSize }) => (
                    <div
                      key={`${product.id}-${selectedSize || 'default'}`}
                      className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200/80 flex items-center gap-3 text-left"
                    >
                      <Link
                        href={`/product/${product.id}`}
                        onClick={handleClose}
                        className="relative w-14 h-14 bg-neutral-200 rounded-lg overflow-hidden shrink-0 flex items-center justify-center"
                      >
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="text-[10px] font-black text-neutral-400 uppercase">
                            {product.title.slice(0, 2)}
                          </span>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0 pr-1">
                        <Link
                          href={`/product/${product.id}`}
                          onClick={handleClose}
                          className="text-xs font-bold text-neutral-800 hover:text-[#ac632e] truncate leading-snug block transition-colors"
                        >
                          {product.title}
                        </Link>
                        {selectedSize && (
                          <span className="inline-block text-[10px] font-bold text-[#617b54] bg-[#617b54]/10 px-1.5 py-0.5 rounded mt-0.5">
                            Size: {selectedSize}
                          </span>
                        )}
                        <span className="text-xs font-extrabold text-[#ac632e] font-mono tabular-nums block mt-0.5">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          onClick={() => removeFromCart(product.id, selectedSize)}
                          className="text-neutral-400 hover:text-red-600 transition-colors p-0.5 cursor-pointer"
                          aria-label="Remove Item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center border border-neutral-300 rounded-md bg-white">
                          <button
                            onClick={() => updateQuantity(product.id, quantity - 1, selectedSize)}
                            className="px-1.5 py-0.5 text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-1.5 text-xs font-bold font-mono">{quantity}</span>
                          <button
                            onClick={() => updateQuantity(product.id, quantity + 1, selectedSize)}
                            className="px-1.5 py-0.5 text-neutral-600 hover:bg-neutral-100 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Subtotal & Action */}
            {cartItems.length > 0 && checkoutStep === 'cart' && (
              <div className="p-4 sm:p-5 bg-white border-t border-neutral-100 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-neutral-600 uppercase tracking-wider text-xs">
                    Subtotal
                  </span>
                  <span className="font-extrabold text-base text-[#ac632e] font-mono tabular-nums">
                    ₹{cartSubtotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <p className="text-[10px] text-neutral-400 text-left">
                  Taxes and shipping calculated on inquiry / checkout.
                </p>

                {/* BUTTONS IN THE SAME ROW */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* WHATSAPP INQUIRY BUTTON */}
                  <button
                    onClick={handleWhatsAppInquiry}
                    className="py-2.5 px-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-[11px] sm:text-xs uppercase tracking-wider rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <WhatsAppIcon variant="monochrome" className="w-4 h-4 text-white shrink-0" />
                    <span className="truncate">WhatsApp Inquiry</span>
                  </button>

                  {/* DISABLED CHECKOUT BUTTON WITH SOON BADGE */}
                  <button
                    disabled
                    className="py-2.5 px-2 bg-neutral-200 text-neutral-400 font-bold text-[11px] sm:text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-1 cursor-not-allowed opacity-85"
                    title="Online Checkout Coming Soon"
                  >
                    <span className="truncate">Checkout</span>
                    <span className="px-1.5 py-0.5 bg-amber-500 text-white font-black text-[8px] rounded-full uppercase tracking-wider shrink-0">
                      SOON
                    </span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}


'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Cloud,
  Database,
  ExternalLink,
  Layers,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Ruler,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useProducts } from '@/context/ProductsContext';
import { useSiteSettings } from '@/context/SiteSettingsContext';
import {
  ProductSizeOption,
  ProductSpecification,
  getProductSizeOptions,
  getProductDiscountPercent,
} from '@/lib/products';

function AdminProductFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editProductId = searchParams.get('id');
  const isEditMode = Boolean(editProductId);

  const { user, profile, loading: authLoading, isAdmin, logout } = useAuth();
  const {
    products,
    categories,
    loading: productsLoading,
    addProduct,
    editProduct,
    addCategory,
  } = useProducts();
  const { uploadImage } = useSiteSettings();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initializedForId, setInitializedForId] = useState<string | null>(null);

  // Product Form State
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [price, setPrice] = useState<number>(0);
  const [originalPrice, setOriginalPrice] = useState<number | undefined>(undefined);
  const [image, setImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [origin, setOrigin] = useState('');
  const [giTag, setGiTag] = useState(false);
  const [inStock, setInStock] = useState(true);
  const [material, setMaterial] = useState('');
  const [description, setDescription] = useState('');
  const [defaultSize, setDefaultSize] = useState<string>('');
  const [sizeDetails, setSizeDetails] = useState<ProductSizeOption[]>([]);
  const [specifications, setSpecifications] = useState<ProductSpecification[]>([]);

  const [isUploadingProductImage, setIsUploadingProductImage] = useState(false);
  const [isUploadingGalleryImage, setIsUploadingGalleryImage] = useState(false);
  const [productImageUploadMsg, setProductImageUploadMsg] = useState<string | null>(null);

  // Inline New Category Creation State
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatAssameseName, setNewCatAssameseName] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [isUploadingCatImage, setIsUploadingCatImage] = useState(false);
  const [catImageUploadMsg, setCatImageUploadMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Populate form when editing an existing product
  useEffect(() => {
    queueMicrotask(() => {
      if (!editProductId) {
        if (initializedForId !== 'NEW') {
          const defaultCatId = categories[0]?.id || '';
          setTitle('');
          setCategoryId(defaultCatId);
          setPrice(0);
          setOriginalPrice(undefined);
          setImage('');
          setGalleryImages([]);
          setOrigin('');
          setGiTag(false);
          setInStock(true);
          setMaterial('');
          setDescription('');
          setSizeDetails([]);
          setDefaultSize('');
          setSpecifications([]);
          setInitializedForId('NEW');
        }
        return;
      }

      const found = products.find((p) => p.id === editProductId);
      if (found && initializedForId !== editProductId) {
        const prodSizes = getProductSizeOptions(found);
        const existingGallery = (found.images || []).filter(
          (imgUrl) => imgUrl && imgUrl !== found.image
        );
        setTitle(found.title);
        setCategoryId(found.categoryId);
        setPrice(found.price);
        setOriginalPrice(found.originalPrice);
        setImage(found.image);
        setGalleryImages(existingGallery);
        setOrigin(found.origin || '');
        setGiTag(Boolean(found.giTag));
        setInStock(found.inStock !== false);
        setMaterial(found.material || '');
        setDescription(found.description || '');
        setSizeDetails(prodSizes);
        setDefaultSize(found.size || prodSizes[0]?.code || '');
        setSpecifications(
          found.specifications && found.specifications.length > 0
            ? found.specifications.map((s) => ({ label: s.label, value: s.value }))
            : []
        );
        setInitializedForId(editProductId);
      }
    });
  }, [editProductId, products, categories, initializedForId]);

  // Pricing Handlers
  const handleSellingPriceChange = (newPrice: number) => {
    setPrice(newPrice);
  };

  const handleOriginalPriceChange = (newMrp: number | undefined) => {
    setOriginalPrice(newMrp);
  };

  // Upload Primary Product Image to Cloudflare R2
  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingProductImage(true);
    setProductImageUploadMsg('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      setImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.originalSizeFormatted ? res.originalSizeFormatted + ' → ' : ''}${res.compressedSizeFormatted}, EXIF stripped)`
        : 'Primary product image uploaded successfully!';
      setProductImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
      setProductImageUploadMsg(`Upload failed: ${err?.message || 'Error'}`);
      showToast(`Upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingProductImage(false);
    }
  };

  // Upload Multiple Gallery Images to Cloudflare R2
  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGalleryImage(true);
    setProductImageUploadMsg(
      `Uploading ${files.length} gallery image(s) (<150KB, EXIF stripped)...`
    );

    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const res = await uploadImage(files[i]);
        if (res.url) {
          uploadedUrls.push(res.url);
        }
      }
      if (!image && uploadedUrls.length > 0) {
        setImage(uploadedUrls[0]);
        setGalleryImages((prev) => Array.from(new Set([...prev, ...uploadedUrls.slice(1)])));
      } else {
        setGalleryImages((prev) =>
          Array.from(new Set([...prev, ...uploadedUrls.filter((u) => u !== image)]))
        );
      }
      const msg = `Added ${uploadedUrls.length} gallery image(s) to product!`;
      setProductImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
      setProductImageUploadMsg(`Gallery upload failed: ${err?.message || 'Error'}`);
      showToast(`Gallery upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingGalleryImage(false);
      e.target.value = '';
    }
  };

  // Inline Category Image Upload
  const handleCatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCatImage(true);
    setCatImageUploadMsg('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      setNewCatImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.compressedSizeFormatted}, EXIF stripped) • Uploaded!`
        : 'Category image uploaded to Cloudflare R2!';
      setCatImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      setCatImageUploadMsg(`Upload failed: ${err?.message || 'Error'}`);
      showToast(`Category image upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingCatImage(false);
    }
  };

  const handleSaveNewCategory = async () => {
    if (!newCatName.trim()) {
      showToast('Please enter a Category Name.');
      return;
    }
    setIsSubmitting(true);
    try {
      const createdCat = await addCategory({
        name: newCatName.trim(),
        assameseName: newCatAssameseName.trim() || newCatName.trim(),
        image: newCatImage || '',
      });
      setCategoryId(createdCat.id);
      setIsCreatingCategory(false);
      setNewCatName('');
      setNewCatAssameseName('');
      setNewCatImage('');
      setCatImageUploadMsg(null);
      showToast(`Category "${createdCat.name}" created & selected!`);
    } catch (err: any) {
      showToast(`Error creating category: ${err?.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Size Options Management Helpers
  const handleAddSizeRow = () => {
    const nextIdx = sizeDetails.length + 1;
    const newCode = `Size ${nextIdx}`;
    setSizeDetails((prev) => [
      ...prev,
      {
        label: newCode,
        code: newCode,
        dimensions: 'Standard Artisan Dimensions',
        weight: '500g',
      },
    ]);
    if (!defaultSize) {
      setDefaultSize(newCode);
    }
  };

  const handleUpdateSizeRow = (
    idx: number,
    field: keyof ProductSizeOption,
    val: string
  ) => {
    setSizeDetails((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (field === 'label') {
          const wasSameCode = item.code === item.label;
          return {
            ...item,
            label: val,
            code: wasSameCode ? val : item.code,
          };
        }
        return { ...item, [field]: val };
      })
    );
  };

  const handleRemoveSizeRow = (idx: number) => {
    setSizeDetails((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (defaultSize === prev[idx]?.code) {
        setDefaultSize(next[0]?.code || '');
      }
      return next;
    });
  };

  // Specifications Management Helpers
  const handleAddSpecRow = (presetLabel = '', presetValue = '') => {
    setSpecifications((prev) => [
      ...prev,
      { label: presetLabel, value: presetValue },
    ]);
  };

  const handleUpdateSpecRow = (
    idx: number,
    field: 'label' | 'value',
    val: string
  ) => {
    setSpecifications((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleRemoveSpecRow = (idx: number) => {
    setSpecifications((prev) => prev.filter((_, i) => i !== idx));
  };

  // Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a Product Name.');
      return;
    }

    if (!image) {
      showToast('Please upload a primary product image from your device.');
      return;
    }

    setIsSubmitting(true);
    const cat =
      categories.find((c) => c.id === categoryId) ||
      categories[0] || { name: 'Handicraft', id: categoryId };

    const cleanedSizes: ProductSizeOption[] = sizeDetails
      .filter((s) => s && (s.label.trim() || s.code.trim()))
      .map((s) => ({
        label: s.label.trim() || s.code.trim(),
        code: s.code.trim() || s.label.trim(),
        dimensions: s.dimensions.trim() || 'Standard Artisan Size',
        weight: s.weight.trim() || 'Standard Weight',
      }));

    const sizeCodes = cleanedSizes.map((s) => s.code);
    const activeDefaultSize =
      defaultSize && sizeCodes.includes(defaultSize)
        ? defaultSize
        : sizeCodes[0] || 'Standard';

    const cleanedSpecs: ProductSpecification[] = specifications
      .filter((sp) => sp && sp.label.trim() && sp.value.trim())
      .map((sp) => ({
        label: sp.label.trim(),
        value: sp.value.trim(),
      }));

    const allUniqueImages = Array.from(
      new Set([image, ...galleryImages].filter((u) => u && u.trim().length > 0))
    );

    const numericPrice = Number(price);
    const numericOriginalPrice =
      originalPrice && Number(originalPrice) > numericPrice
        ? Number(originalPrice)
        : undefined;
    const finalDiscountPct =
      numericOriginalPrice && numericOriginalPrice > numericPrice
        ? Math.round(((numericOriginalPrice - numericPrice) / numericOriginalPrice) * 100)
        : undefined;

    const payload = {
      title: title.trim(),
      category: cat.name,
      categoryId: cat.id,
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      discountPercentage: finalDiscountPct,
      image,
      images: allUniqueImages,
      origin: origin.trim(),
      giTag,
      inStock,
      material: material.trim(),
      description: description.trim(),
      size: activeDefaultSize,
      sizes: sizeCodes,
      sizeDetails: cleanedSizes,
      specifications: cleanedSpecs,
    };

    try {
      if (isEditMode && editProductId) {
        await editProduct(editProductId, payload);
        showToast('Product Details updated successfully!');
        setTimeout(() => router.push('/admin'), 600);
      } else {
        await addProduct({
          ...payload,
          rating: 5.0,
          reviewsCount: 1,
        });
        showToast('New Product & Details Page published!');
        setTimeout(() => router.push('/admin'), 600);
      }
    } catch (err: any) {
      console.error(err);
      showToast('Error saving product. Please check console.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || (isEditMode && productsLoading && !initializedForId)) {
    return (
      <div className="min-h-screen bg-[#f7f5ef] flex items-center justify-center p-6 text-[#617b54] font-bold text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" />
        Loading Product Editor...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#f7f5ef] py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-neutral-200/90 p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold uppercase tracking-tight text-neutral-900">
            Admin Access Required
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Please sign in with an administrator account on the Admin Panel to add or edit products.
          </p>
          <div className="pt-2">
            <Link
              href="/admin"
              className="w-full py-2.5 bg-[#617b54] hover:bg-[#4d6343] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go to Admin Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeCategoryName =
    categories.find((c) => c.id === categoryId)?.name || 'Handicraft';
  const liveDiscountPct =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-neutral-900 font-sans pb-24">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-[#617b54] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold"
          >
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-[#617b54] hover:text-white text-neutral-700 font-bold text-xs transition-colors shrink-0"
              title="Back to Admin Catalog"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Admin</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold uppercase tracking-tight text-[#495f3e] truncate">
                  {isEditMode
                    ? 'Edit Product & Details Page'
                    : 'Add New Product & Details Page'}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#617b54]/15 text-[#495f3e] font-extrabold text-[10px] tracking-wider uppercase shrink-0">
                  {isEditMode ? 'Edit Mode' : 'New Product'}
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 hidden md:block truncate">
                All information entered on this page dynamically powers the Product Details page
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isEditMode && editProductId && (
              <Link
                href={`/product/${editProductId}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#617b54] bg-[#617b54]/10 hover:bg-[#617b54]/20 rounded-xl transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Live Product Page</span>
              </Link>
            )}

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dedicated Full-Page Form */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left text-xs">
          {/* ========================================================= */}
          {/* LEFT 8 COLUMNS: COMPLETE PRODUCT DETAILS CONFIGURATION     */}
          {/* ========================================================= */}
          <div className="lg:col-span-8 space-y-6">
            {/* Storage & Real-time Sync Banner */}
            <div className="p-3.5 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#617b54]" />
                <span className="font-bold text-neutral-800">
                  Real-time sync with Firebase Firestore &amp; Product Details Page
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-orange-700 font-extrabold uppercase text-[10px]">
                <Cloud className="w-3.5 h-3.5 text-orange-600" />
                <span>Images auto-compressed &amp; hosted on Cloudflare R2</span>
              </div>
            </div>

            {/* ===================================================== */}
            {/* SECTION 1: BASIC PRODUCT INFO & ORIGIN                */}
            {/* ===================================================== */}
            <div className="p-5 sm:p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#617b54] text-white font-black text-xs flex items-center justify-center">
                    1
                  </span>
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#495f3e]">
                    Product Name, Category &amp; Place of Origin
                  </h2>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-bold text-neutral-700 bg-neutral-50 px-3 py-1.5 rounded-xl border border-neutral-200">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 accent-[#617b54] rounded cursor-pointer"
                  />
                  <span className={inStock ? 'text-emerald-700' : 'text-amber-700'}>
                    {inStock ? 'In Stock & Ready to Ship' : 'Crafted on Order'}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                  Product Name / Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Pure Muga Silk Mekhela Sador"
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold text-sm text-neutral-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold uppercase text-neutral-600">
                      Craft Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                      className="text-[10px] font-extrabold text-[#ac632e] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isCreatingCategory ? 'Hide Form' : 'Create Category'}</span>
                    </button>
                  </div>

                  <select
                    value={categoryId}
                    onChange={(e) => {
                      if (e.target.value === 'NEW_CATEGORY') {
                        setIsCreatingCategory(true);
                      } else {
                        setCategoryId(e.target.value);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-semibold text-xs"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} {cat.assameseName ? `(${cat.assameseName})` : ''}
                      </option>
                    ))}
                    <option value="NEW_CATEGORY" className="font-bold text-[#ac632e]">
                      + Create New Category...
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                    Place of Origin *
                  </label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="e.g. Sualkuchi, Kamrup, Assam"
                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                  />
                </div>
              </div>

              {/* Separate Full-Width Create Category Container */}
              {isCreatingCategory && (
                <div className="p-5 sm:p-6 bg-[#FAF5EC] border-2 border-[#eedec9] rounded-2xl shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-[#eedec9] pb-3">
                    <div>
                      <h3 className="font-extrabold text-sm text-[#ac632e] uppercase tracking-wider">
                        Create New Category
                      </h3>
                      <p className="text-[11px] text-neutral-600 mt-0.5">
                        Add a new craft category. If no image is uploaded, a product image in this category will be used automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCreatingCategory(false)}
                      className="w-8 h-8 rounded-full bg-white/80 hover:bg-white border border-[#eedec9] text-neutral-500 hover:text-neutral-800 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                      aria-label="Close create category"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1.5">
                        Category Name *
                      </label>
                      <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g. Woodcarving & Masks"
                        className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] text-sm font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1.5">
                        Assamese Name / Subtitle
                      </label>
                      <input
                        type="text"
                        value={newCatAssameseName}
                        onChange={(e) => setNewCatAssameseName(e.target.value)}
                        placeholder="e.g. Kathor Silpo"
                        className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="bg-white/80 border border-[#eedec9] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-16 h-16 rounded-xl border border-neutral-200 overflow-hidden shrink-0 bg-neutral-100 flex items-center justify-center">
                        {newCatImage ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={newCatImage}
                            alt="Category Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] font-bold text-neutral-400 uppercase text-center px-1 leading-tight">
                            No Image
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-neutral-800">
                          Category Image (Optional)
                        </p>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Upload a custom banner or leave blank to auto-use a product image.
                        </p>
                        {catImageUploadMsg && (
                          <p className="text-[11px] font-bold text-[#617b54] mt-1">
                            {catImageUploadMsg}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {newCatImage && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewCatImage('');
                            setCatImageUploadMsg(null);
                          }}
                          className="px-3 py-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                        >
                          Remove
                        </button>
                      )}
                      <label className="px-4 py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-2 shadow-2xs transition-colors">
                        {isUploadingCatImage ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>
                          {isUploadingCatImage ? 'Uploading...' : 'Upload Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCatImageUpload}
                          disabled={isUploadingCatImage}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#eedec9]">
                    <button
                      type="button"
                      onClick={() => setIsCreatingCategory(false)}
                      className="px-4 py-2 bg-white hover:bg-neutral-100 border border-neutral-200 text-neutral-700 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNewCategory}
                      disabled={isUploadingCatImage || !newCatName.trim()}
                      className="px-5 py-2.5 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-2xs transition-colors"
                    >
                      Save Category
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ===================================================== */}
            {/* SECTION 2: PRICING, MRP & DISCOUNT PERCENTAGE         */}
            {/* ===================================================== */}
            <div className="p-5 sm:p-6 bg-[#FAF5EC] rounded-2xl border border-[#eedec9] shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eedec9] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#ac632e] text-white font-black text-xs flex items-center justify-center">
                    2
                  </span>
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#ac632e]">
                    Pricing &amp; MRP
                  </h2>
                </div>
                {originalPrice && originalPrice > price && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-[11px]">
                    Customer Saves ₹{(originalPrice - price).toLocaleString('en-IN')} (
                    {liveDiscountPct}% OFF Auto-calculated)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => handleSellingPriceChange(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl font-mono font-bold text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-neutral-700 mb-1">
                    MRP / Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={originalPrice || ''}
                    onChange={(e) =>
                      handleOriginalPriceChange(
                        e.target.value ? Number(e.target.value) : undefined
                      )
                    }
                    placeholder="Crossed-out MRP"
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#ac632e]"
                  />
                </div>
              </div>
              <p className="text-[11px] text-neutral-600">
                Tip: Enter Selling Price and MRP. The discount percentage is automatically calculated and displayed across the website.
              </p>
            </div>

            {/* ===================================================== */}
            {/* SECTION 3: SIZES, DIMENSIONS & WEIGHTS                */}
            {/* ===================================================== */}
            <div className="p-5 sm:p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#617b54] text-white font-black text-xs flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#495f3e] flex items-center gap-1.5">
                      <Ruler className="w-4 h-4 text-[#617b54]" />
                      <span>Sizes, Dimensions &amp; Weights ({sizeDetails.length})</span>
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddSizeRow}
                  className="px-3 py-1.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-[11px] uppercase rounded-xl cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add Size Option</span>
                </button>
              </div>

              {/* Size Rows */}
              <div className="space-y-2.5">
                {sizeDetails.map((sz, idx) => {
                  const isDefault = defaultSize === sz.code;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center ${
                        isDefault
                          ? 'bg-[#617b54]/5 border-[#617b54]/40'
                          : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <div className="sm:col-span-3">
                        <label className="block text-[9px] font-bold uppercase text-neutral-500 mb-0.5">
                          Size Label *
                        </label>
                        <input
                          type="text"
                          value={sz.label}
                          onChange={(e) => handleUpdateSizeRow(idx, 'label', e.target.value)}
                          placeholder="e.g. Medium (M)"
                          className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg font-bold text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[9px] font-bold uppercase text-neutral-500 mb-0.5">
                          Short Code *
                        </label>
                        <input
                          type="text"
                          value={sz.code}
                          onChange={(e) => handleUpdateSizeRow(idx, 'code', e.target.value)}
                          placeholder="e.g. Medium"
                          className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg font-mono text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[9px] font-bold uppercase text-neutral-500 mb-0.5">
                          Dimensions / Measurements
                        </label>
                        <input
                          type="text"
                          value={sz.dimensions}
                          onChange={(e) =>
                            handleUpdateSizeRow(idx, 'dimensions', e.target.value)
                          }
                          placeholder="e.g. 38 cm × 26 cm × 22 cm"
                          className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[9px] font-bold uppercase text-neutral-500 mb-0.5">
                          Approx. Weight
                        </label>
                        <input
                          type="text"
                          value={sz.weight}
                          onChange={(e) => handleUpdateSizeRow(idx, 'weight', e.target.value)}
                          placeholder="e.g. 620g"
                          className="w-full px-2.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-1 flex sm:flex-col items-center justify-end gap-1 pt-2 sm:pt-3">
                        <button
                          type="button"
                          onClick={() => setDefaultSize(sz.code)}
                          className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase cursor-pointer ${
                            isDefault
                              ? 'bg-[#617b54] text-white'
                              : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'
                          }`}
                          title="Set as Default Selected Size"
                        >
                          {isDefault ? 'Default' : 'Set Def'}
                        </button>
                        {sizeDetails.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSizeRow(idx)}
                            className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                            title="Remove Size"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ===================================================== */}
            {/* SECTION 4: DESCRIPTION, MATERIAL & ARTISAN CLUSTER    */}
            {/* ===================================================== */}
            <div className="p-5 sm:p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                <span className="w-6 h-6 rounded-lg bg-[#617b54] text-white font-black text-xs flex items-center justify-center">
                  4
                </span>
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#495f3e]">
                  Product Description &amp; Material
                </h2>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                  Primary Material *
                </label>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder="e.g. 100% Handloom Muga Silk"
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                  Full Product Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the handicraft heritage, motifs, craftsmanship, story, and care..."
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] leading-relaxed"
                />
              </div>
            </div>

            {/* ===================================================== */}
            {/* SECTION 5: CUSTOM PRODUCT SPECIFICATIONS              */}
            {/* ===================================================== */}
            <div className="p-5 sm:p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#617b54] text-white font-black text-xs flex items-center justify-center">
                    5
                  </span>
                  <div>
                    <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#495f3e]">
                      Additional Specifications Table ({specifications.length})
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddSpecRow('', '')}
                  className="px-3 py-1.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-[11px] uppercase rounded-xl cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add Specification</span>
                </button>
              </div>

              {specifications.length === 0 ? (
                <p className="text-[11px] text-neutral-400 italic py-1">
                  Standard specifications (Product Name, Category, Selected Size, Weight, Material, Origin) are displayed automatically. Click &quot;Add Specification&quot; above to add custom rows.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {specifications.map((spec, sIdx) => (
                    <div
                      key={sIdx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-neutral-50 p-2.5 rounded-xl border border-neutral-200"
                    >
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={(e) =>
                            handleUpdateSpecRow(sIdx, 'label', e.target.value)
                          }
                          placeholder="Spec Label (e.g. Care Instructions)"
                          className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg font-bold text-xs"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) =>
                            handleUpdateSpecRow(sIdx, 'value', e.target.value)
                          }
                          placeholder="Spec Value (e.g. Dry clean or wipe with soft cloth)"
                          className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveSpecRow(sIdx)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 rounded-lg cursor-pointer"
                          title="Remove Specification"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT 4 COLUMNS: IMAGES UPLOADER & LIVE PREVIEW CARD      */}
          {/* ========================================================= */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-22">
            {/* PRODUCT IMAGES UPLOADER CARD */}
            <div className="p-5 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#495f3e]">
                    Product Images *
                  </h2>
                  <p className="text-[10px] text-neutral-500">
                    Main Cover Photo + Gallery Angles
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 font-extrabold text-[10px]">
                  R2 CDN
                </span>
              </div>

              {productImageUploadMsg && (
                <div className="p-2.5 rounded-xl bg-[#FAF5EC] border border-[#eedec9] text-[11px] font-bold text-[#617b54]">
                  {productImageUploadMsg}
                </div>
              )}

              {/* Unified 3-Cards-Per-Row Product Images Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {/* Primary Cover Image Card */}
                {image && (
                  <div className="relative group aspect-square rounded-xl overflow-hidden border-2 border-[#617b54] bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={title || 'Primary product'}
                      className="w-full h-full object-cover"
                    />
                    {liveDiscountPct > 0 && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#ac632e] text-white font-black text-[8px] uppercase leading-none shadow-sm">
                        {liveDiscountPct}%
                      </span>
                    )}
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-[#617b54] text-white text-[8px] font-extrabold uppercase leading-none shadow-sm">
                      Main
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-1 bg-black/75 flex items-center justify-between gap-1">
                      <label
                        className="text-[9px] font-bold text-white hover:text-amber-300 px-1 truncate cursor-pointer"
                        title="Replace Primary Image"
                      >
                        {isUploadingProductImage ? '...' : 'Replace'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          disabled={isUploadingProductImage}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (galleryImages.length > 0) {
                            setImage(galleryImages[0]);
                            setGalleryImages((prev) => prev.slice(1));
                          } else {
                            setImage('');
                          }
                        }}
                        className="p-0.5 text-red-300 hover:text-red-400 cursor-pointer"
                        title="Remove Primary Image"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Gallery Image Cards */}
                {galleryImages.map((gUrl, gIdx) => (
                  <div
                    key={gIdx}
                    className="relative group aspect-square rounded-xl overflow-hidden border border-neutral-200 bg-neutral-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={gUrl}
                      alt={`Gallery ${gIdx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-1 bg-black/75 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const oldPrimary = image;
                          setImage(gUrl);
                          setGalleryImages((prev) =>
                            prev
                              .map((item, i) => (i === gIdx ? oldPrimary : item))
                              .filter(Boolean)
                          );
                        }}
                        className="text-[9px] font-bold text-white hover:text-amber-300 px-1 truncate cursor-pointer"
                        title="Set as Primary Image"
                      >
                        Set Main
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages((prev) => prev.filter((_, i) => i !== gIdx))
                        }
                        className="p-0.5 text-red-300 hover:text-red-400 cursor-pointer"
                        title="Remove Image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Upload Card Tile */}
                <label className="aspect-square border-2 border-dashed border-neutral-300 hover:border-[#617b54] bg-neutral-50/70 hover:bg-white p-2 rounded-xl text-center flex flex-col items-center justify-center cursor-pointer transition-colors group">
                  <div className="w-8 h-8 rounded-full bg-[#617b54]/10 text-[#617b54] group-hover:scale-110 flex items-center justify-center transition-transform mb-1">
                    {isUploadingProductImage || isUploadingGalleryImage ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-[#617b54]" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </div>
                  <span className="text-[9px] font-extrabold text-neutral-700 leading-tight">
                    {isUploadingProductImage || isUploadingGalleryImage
                      ? 'Uploading...'
                      : image
                      ? 'Add Photo'
                      : 'Upload Cover'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple={Boolean(image)}
                    onChange={image ? handleGalleryImageUpload : handleProductImageUpload}
                    disabled={isUploadingProductImage || isUploadingGalleryImage}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* LIVE SUMMARY & PUBLISH ACTIONS CARD */}
            <div className="p-5 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400 block">
                Live Product Details Summary
              </span>

              <div className="space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#617b54] bg-[#617b54]/10 px-2.5 py-0.5 rounded-md inline-block">
                  {activeCategoryName}
                </span>
                <h3 className="text-sm font-black text-neutral-900 leading-snug">
                  {title || 'Untitled Handicraft Product'}
                </h3>
                <div className="flex flex-wrap items-baseline gap-2 pt-1">
                  <span className="text-xl font-black text-[#ac632e] font-mono">
                    ₹{(price || 0).toLocaleString('en-IN')}
                  </span>
                  {originalPrice && originalPrice > price && (
                    <span className="text-xs text-neutral-400 line-through font-mono">
                      MRP ₹{originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {liveDiscountPct > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                      {liveDiscountPct}% OFF
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-100 space-y-2.5">
                <button
                  type="submit"
                  disabled={
                    isSubmitting || isUploadingProductImage || isUploadingGalleryImage
                  }
                  className="w-full py-3 px-4 bg-[#617b54] hover:bg-[#4f6644] disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>
                    {isEditMode
                      ? 'Save All Product Details'
                      : 'Publish Product & Details Page'}
                  </span>
                </button>

                <Link
                  href="/admin"
                  className="w-full py-2.5 px-4 border border-neutral-200 text-neutral-600 hover:bg-neutral-50 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center"
                >
                  Cancel &amp; Return to Admin
                </Link>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function AdminProductPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f5ef] flex items-center justify-center p-6 text-[#617b54] font-bold text-sm">
          <RefreshCw className="w-5 h-5 animate-spin mr-2" />
          Loading Product Page...
        </div>
      }
    >
      <AdminProductFormContent />
    </Suspense>
  );
}

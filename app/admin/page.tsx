'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Search,
  ArrowLeft,
  Package,
  Layers,
  Sparkles,
  Check,
  X,
  Upload,
  RefreshCw,
  LogOut,
  User,
  ExternalLink,
  Tag,
  AlertCircle,
  Eye,
  Cloud,
  Database,
  Image as ImageIcon,
  Settings,
  Globe,
  Key,
  Copy,
  Lock,
  CheckCircle2,
  HelpCircle,
  FolderUp,
  Sliders,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Ruler,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { GoogleIcon } from '@/components/icons/GoogleIcon';
import AdminInquiriesTab from '@/components/admin/AdminInquiriesTab';
import { useProducts } from '@/context/ProductsContext';
import { useSiteSettings, HeroSlide, ModernConcept } from '@/context/SiteSettingsContext';
import {
  Product,
  Category,
  ProductSizeOption,
  ProductSpecification,
  getProductSizeOptions,
  getProductDiscountPercent,
  getCategoryImage,
} from '@/lib/products';

export default function AdminPage() {
  const { user, profile, loading: authLoading, isAdmin, signInWithGoogle, signInWithEmail, signUpWithEmail, logout, setAdminRole } = useAuth();
  const {
    products,
    categories,
    loading: productsLoading,
    isFirebaseConnected,
    isSyncing,
    addProduct,
    editProduct,
    deleteProduct,
    addCategory,
    editCategory,
    deleteCategory,
  } = useProducts();
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [isSyncingFirebase, setIsSyncingFirebase] = useState<boolean>(false);
  const {
    settings,
    heroSlides,
    loading: settingsLoading,
    updateHeaderLogo,
    updateHeaderBranding,
    uploadImage,
    uploadVideo,
    resetHeaderLogo,
    addHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    reorderHeroSlides,
    updateModernSectionBg,
    modernConcepts,
    addModernConcept,
    updateModernConcept,
    deleteModernConcept,
  } = useSiteSettings();

  // Active Admin Tab: 'products' | 'categories' | 'branding' | 'hero' | 'concepts' | 'inquiries'
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'branding' | 'hero' | 'concepts' | 'inquiries'>('products');
  const [inquiriesPendingCount, setInquiriesPendingCount] = useState<number>(0);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State for Products
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State for Products
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [price, setPrice] = useState<number>(0);
  const [originalPrice, setOriginalPrice] = useState<number | undefined>(undefined);
  const [discountPercentage, setDiscountPercentage] = useState<number | undefined>(undefined);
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

  // New Category Creation Form State inside Modal
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatAssameseName, setNewCatAssameseName] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [isUploadingCatImage, setIsUploadingCatImage] = useState(false);
  const [catImageUploadMsg, setCatImageUploadMsg] = useState<string | null>(null);

  // Dedicated Category Management Modal & Form State
  const [catModalMode, setCatModalMode] = useState<'create' | 'edit' | null>(null);
  const [selectedCatItem, setSelectedCatItem] = useState<Category | null>(null);
  const [catFormName, setCatFormName] = useState('');
  const [catFormAssamese, setCatFormAssamese] = useState('');
  const [catFormImage, setCatFormImage] = useState('');
  const [catFormImageMsg, setCatFormImageMsg] = useState<string | null>(null);
  const [isUploadingCatFormImg, setIsUploadingCatFormImg] = useState(false);
  const [deleteCatConfirmId, setDeleteCatConfirmId] = useState<string | null>(null);

  // Hero Slides Form & Modal State (Max 3 different hero banners)
  const [heroModalMode, setHeroModalMode] = useState<'create' | 'edit' | null>(null);
  const [selectedHero, setSelectedHero] = useState<HeroSlide | null>(null);
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroImage, setHeroImage] = useState('');
  const [isUploadingHeroImage, setIsUploadingHeroImage] = useState(false);
  const [heroImageUploadMsg, setHeroImageUploadMsg] = useState<string | null>(null);
  const [isSubmittingHero, setIsSubmittingHero] = useState(false);
  const [deleteHeroConfirmId, setDeleteHeroConfirmId] = useState<string | null>(null);

  // Modern Concepts Modal State (9:16 Vertical Video Showcase)
  const [conceptModalMode, setConceptModalMode] = useState<'create' | 'edit' | null>(null);
  const [selectedConceptItem, setSelectedConceptItem] = useState<ModernConcept | null>(null);
  const [conceptTitle, setConceptTitle] = useState('');
  const [conceptSubtitle, setConceptSubtitle] = useState('');
  const [conceptPrice, setConceptPrice] = useState<number>(0);
  const [conceptImage, setConceptImage] = useState('');
  const [conceptVideoUrl, setConceptVideoUrl] = useState('');
  const [isUploadingConceptImage, setIsUploadingConceptImage] = useState(false);
  const [conceptImageUploadMsg, setConceptImageUploadMsg] = useState<string | null>(null);
  const [isUploadingConceptVideo, setIsUploadingConceptVideo] = useState(false);
  const [conceptVideoUploadMsg, setConceptVideoUploadMsg] = useState<string | null>(null);
  const [isSubmittingConcept, setIsSubmittingConcept] = useState(false);
  const [deleteConceptConfirmId, setDeleteConceptConfirmId] = useState<string | null>(null);

  // Sign in form state
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingGoogle, setIsSubmittingGoogle] = useState(false);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [domainCopied, setDomainCopied] = useState(false);

  const handleAdminGoogleSignIn = async (useRedirect = false) => {
    setIsSubmittingGoogle(true);
    setAuthError(null);
    setUnauthorizedDomain(null);
    try {
      await signInWithGoogle(useRedirect);
    } catch (err: any) {
      console.warn('Admin Google sign-in notice:', err);
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain' || err?.domain) {
        setUnauthorizedDomain(err?.domain || (typeof window !== 'undefined' ? window.location.hostname : ''));
      }
      setAuthError(err?.message || 'Google Sign-In failed');
    } finally {
      setIsSubmittingGoogle(false);
    }
  };

  const copyAdminDomain = () => {
    const domain = unauthorizedDomain || (typeof window !== 'undefined' ? window.location.hostname : '');
    if (domain) {
      navigator.clipboard.writeText(domain);
      setDomainCopied(true);
      setTimeout(() => setDomainCopied(false), 2500);
    }
  };

  // Header Logo & Branding Form State
  const [logoInputUrl, setLogoInputUrl] = useState('');
  const [brandTitleInput, setBrandTitleInput] = useState('');
  const [brandSubtitleInput, setBrandSubtitleInput] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [modernSectionBgInput, setModernSectionBgInput] = useState('');
  const [isUploadingModernBg, setIsUploadingModernBg] = useState(false);
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  // Sync settings when loaded
  useEffect(() => {
    queueMicrotask(() => {
      setLogoInputUrl(settings.headerLogo || '');
      setBrandTitleInput(settings.headerLogoText || 'NE CRAFT');
      setBrandSubtitleInput(settings.headerLogoSubtext || 'HANDICRAFTS');
      setModernSectionBgInput(settings.modernSectionBg || '');
    });
  }, [settings]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const openCreateModal = () => {
    const defaultCatId = categories[0]?.id || '';
    setSelectedProduct(null);
    setTitle('');
    setCategoryId(defaultCatId);
    setPrice(0);
    setOriginalPrice(undefined);
    setDiscountPercentage(undefined);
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
    setProductImageUploadMsg(null);
    setIsCreatingCategory(false);
    setNewCatName('');
    setNewCatAssameseName('');
    setNewCatImage('');
    setCatImageUploadMsg(null);
    setModalMode('create');
  };

  const openEditModal = (product: Product) => {
    const prodSizes = getProductSizeOptions(product);
    const computedDiscount = getProductDiscountPercent(product);
    const existingGallery = (product.images || []).filter(
      (imgUrl) => imgUrl && imgUrl !== product.image
    );
    setSelectedProduct(product);
    setTitle(product.title);
    setCategoryId(product.categoryId);
    setPrice(product.price);
    setOriginalPrice(product.originalPrice);
    setDiscountPercentage(computedDiscount > 0 ? computedDiscount : undefined);
    setImage(product.image);
    setGalleryImages(existingGallery);
    setOrigin(product.origin || '');
    setGiTag(Boolean(product.giTag));
    setInStock(product.inStock !== false);
    setMaterial(product.material || '');
    setDescription(product.description || '');
    setSizeDetails(prodSizes);
    setDefaultSize(product.size || prodSizes[0]?.code || '');
    setSpecifications(
      product.specifications && product.specifications.length > 0
        ? product.specifications.map((s) => ({ label: s.label, value: s.value }))
        : []
    );
    setProductImageUploadMsg(null);
    setIsCreatingCategory(false);
    setNewCatName('');
    setNewCatAssameseName('');
    setNewCatImage('');
    setCatImageUploadMsg(null);
    setModalMode('edit');
  };

  // Pricing Sync Handlers (Selling Price, MRP, Discount %)
  const handleSellingPriceChange = (newPrice: number) => {
    setPrice(newPrice);
    if (originalPrice && originalPrice > newPrice && newPrice >= 0) {
      setDiscountPercentage(Math.round(((originalPrice - newPrice) / originalPrice) * 100));
    } else if (originalPrice && newPrice >= originalPrice) {
      setDiscountPercentage(0);
    }
  };

  const handleOriginalPriceChange = (newMrp: number | undefined) => {
    setOriginalPrice(newMrp);
    if (newMrp && newMrp > price && price >= 0) {
      setDiscountPercentage(Math.round(((newMrp - price) / newMrp) * 100));
    } else {
      setDiscountPercentage(undefined);
    }
  };

  const handleDiscountPercentChange = (newPct: number | undefined) => {
    if (newPct === undefined || isNaN(newPct)) {
      setDiscountPercentage(undefined);
      return;
    }
    const clampedPct = Math.max(0, Math.min(99, Math.round(newPct)));
    setDiscountPercentage(clampedPct);
    if (clampedPct === 0) {
      if (originalPrice) {
        setPrice(originalPrice);
      }
      return;
    }
    if (originalPrice && originalPrice > 0) {
      const calculatedSelling = Math.max(1, Math.round(originalPrice * (1 - clampedPct / 100)));
      setPrice(calculatedSelling);
    } else if (price > 0) {
      const calculatedMrp = Math.round(price / (1 - clampedPct / 100));
      setOriginalPrice(calculatedMrp);
    }
  };

  // Gallery Image Upload Handler (Multiple Device Files)
  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGalleryImage(true);
    setProductImageUploadMsg(`Uploading ${files.length} gallery image(s) (<150KB, EXIF stripped)...`);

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

  const handleCatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCatImage(true);
    setCatImageUploadMsg('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      setNewCatImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.originalSizeFormatted ? res.originalSizeFormatted + ' → ' : ''}${res.compressedSizeFormatted}, EXIF stripped) • Uploaded!`
        : 'Category image uploaded to Cloudflare R2!';
      setCatImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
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

  // Dedicated Category Handlers
  const openCreateCatModal = () => {
    setSelectedCatItem(null);
    setCatFormName('');
    setCatFormAssamese('');
    setCatFormImage('');
    setCatFormImageMsg(null);
    setCatModalMode('create');
  };

  const openEditCatModal = (cat: Category) => {
    setSelectedCatItem(cat);
    setCatFormName(cat.name);
    setCatFormAssamese(cat.assameseName || cat.name);
    setCatFormImage(cat.image);
    setCatFormImageMsg(null);
    setCatModalMode('edit');
  };

  const handleCatFormImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCatFormImg(true);
    setCatFormImageMsg('Compressing image (<150KB) and stripping EXIF...');

    try {
      const res = await uploadImage(file);
      setCatFormImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.compressedSizeFormatted}) & uploaded to Cloudflare R2!`
        : 'Image uploaded to Cloudflare R2!';
      setCatFormImageMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
      setCatFormImageMsg(`Upload failed: ${err?.message || 'Error'}`);
      showToast(`Upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingCatFormImg(false);
    }
  };

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catFormName.trim()) {
      showToast('Please enter a Category Name.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (catModalMode === 'create') {
        await addCategory({
          name: catFormName.trim(),
          assameseName: catFormAssamese.trim() || catFormName.trim(),
          image: catFormImage || '',
        });
        showToast(`Category "${catFormName.trim()}" created successfully!`);
      } else if (catModalMode === 'edit' && selectedCatItem) {
        await editCategory(selectedCatItem.id, {
          name: catFormName.trim(),
          assameseName: catFormAssamese.trim() || catFormName.trim(),
          image: catFormImage.trim(),
        });
        showToast(`Category "${catFormName.trim()}" updated successfully!`);
      }
      setCatModalMode(null);
    } catch (err: any) {
      showToast(`Error saving category: ${err?.message || 'Failed'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategorySubmit = async (catId: string) => {
    try {
      await deleteCategory(catId);
      showToast('Category removed from store.');
      setDeleteCatConfirmId(null);
    } catch (err: any) {
      showToast(`Error deleting category: ${err?.message}`);
    }
  };



  const handleRowImageUpload = async (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingProductId(productId);
    showToast('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      await editProduct(productId, { image: res.url });
      showToast(
        res.compressedSizeFormatted
          ? `Optimized (${res.compressedSizeFormatted}, EXIF removed) & saved to Firebase!`
          : 'Image uploaded to Cloudflare R2 and product updated in Firebase!'
      );
    } catch (err: any) {
      showToast(`Upload failed: ${err?.message || 'Error'}`);
    } finally {
      setUploadingProductId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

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
      discountPercentage !== undefined && discountPercentage > 0
        ? Math.round(Number(discountPercentage))
        : numericOriginalPrice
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
      if (modalMode === 'create') {
        await addProduct({
          ...payload,
          rating: 5.0,
          reviewsCount: 1,
        });
        showToast('Product and all Product Details saved to Firebase!');
      } else if (modalMode === 'edit' && selectedProduct) {
        await editProduct(selectedProduct.id, payload);
        showToast('Product Details updated across the website!');
      }
      setModalMode(null);
    } catch (err: any) {
      console.error(err);
      showToast('Error saving product. Please check console.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      showToast('Product deleted from catalog.');
      setDeleteConfirmId(null);
    } catch (err) {
      console.error(err);
      showToast('Failed to delete product.');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      if (isRegisterMode) {
        await signUpWithEmail(authEmail, authPassword, authName);
      } else {
        await signInWithEmail(authEmail, authPassword);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  // Upload Product Image to Cloudflare R2 with <150KB compression & EXIF removal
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
        : 'Product image uploaded successfully!';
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

  // Upload Header Logo to Cloudflare R2 with <150KB compression & EXIF removal
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    showToast('Compressing logo (< 150KB, stripping EXIF)...');
    try {
      const res = await uploadImage(file);
      setLogoInputUrl(res.url);
      await updateHeaderLogo(res.url);
      showToast(
        res.compressedSizeFormatted
          ? `Header logo optimized (${res.compressedSizeFormatted}) and applied!`
          : 'Header logo uploaded to Cloudflare R2 and applied!'
      );
    } catch (err: any) {
      console.error(err);
      showToast(`Logo upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // Save Header Logo by URL or text
  const handleSaveLogoAndBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBranding(true);
    try {
      await updateHeaderLogo(logoInputUrl.trim() || null);
      await updateHeaderBranding(brandTitleInput.trim(), brandSubtitleInput.trim());
      showToast('Header branding saved across the site!');
    } catch (err: any) {
      showToast(`Error saving header branding: ${err?.message}`);
    } finally {
      setIsSavingBranding(false);
    }
  };

  // Reset to default SVG emblem
  const handleResetLogo = async () => {
    setLogoInputUrl('');
    await resetHeaderLogo();
    showToast('Reset to default Assamese temple arch logo.');
  };

  const handleModernSectionBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingModernBg(true);
    showToast('Compressing background (< 150KB, stripping EXIF)...');
    try {
      const res = await uploadImage(file);
      setModernSectionBgInput(res.url);
      await updateModernSectionBg(res.url);
      showToast(
        res.compressedSizeFormatted
          ? `Modern section background optimized (${res.compressedSizeFormatted}) and applied!`
          : 'Modern section background uploaded and applied!'
      );
    } catch (err: any) {
      console.error(err);
      showToast(`Background upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingModernBg(false);
    }
  };

  const handleResetModernBg = async () => {
    setModernSectionBgInput('');
    await updateModernSectionBg(null);
    showToast('Reset modern section background to dynamic blur.');
  };

  // Hero Slides Operations (Max 3)
  const openCreateHeroModal = () => {
    if (heroSlides.length >= 3) {
      showToast('Maximum 3 hero banners reached. Delete or edit an existing banner.');
      return;
    }
    setSelectedHero(null);
    setHeroTitle('');
    setHeroSubtitle('');
    setHeroImage('');
    setHeroImageUploadMsg(null);
    setHeroModalMode('create');
  };

  const openEditHeroModal = (slide: HeroSlide) => {
    setSelectedHero(slide);
    setHeroTitle(slide.title);
    setHeroSubtitle(slide.subtitle);
    setHeroImage(slide.image);
    setHeroImageUploadMsg(null);
    setHeroModalMode('edit');
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingHeroImage(true);
    setHeroImageUploadMsg('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      setHeroImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.originalSizeFormatted ? res.originalSizeFormatted + ' → ' : ''}${res.compressedSizeFormatted}, EXIF stripped)`
        : 'Hero image uploaded to Cloudflare R2!';
      setHeroImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
      setHeroImageUploadMsg(`Upload failed: ${err?.message || 'Error'}`);
      showToast(`Upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingHeroImage(false);
    }
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroImage) {
      showToast('Please upload a hero banner image from your device.');
      return;
    }

    setIsSubmittingHero(true);
    try {
      if (heroModalMode === 'create') {
        if (heroSlides.length >= 3) {
          showToast('Maximum 3 hero banners reached.');
          return;
        }
        await addHeroSlide({
          title: heroTitle.trim(),
          subtitle: heroSubtitle.trim(),
          image: heroImage,
        });
        showToast('New hero banner added successfully (saved to Firebase)!');
      } else if (heroModalMode === 'edit' && selectedHero) {
        await updateHeroSlide(selectedHero.id, {
          title: heroTitle.trim(),
          subtitle: heroSubtitle.trim(),
          image: heroImage,
        });
        showToast('Hero banner updated successfully!');
      }
      setHeroModalMode(null);
    } catch (err: any) {
      console.error(err);
      showToast(`Error saving hero banner: ${err?.message || 'Failed'}`);
    } finally {
      setIsSubmittingHero(false);
    }
  };

  const handleDeleteHero = async (id: string) => {
    try {
      await deleteHeroSlide(id);
      showToast('Hero banner removed.');
      setDeleteHeroConfirmId(null);
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete hero banner.');
    }
  };

  const handleMoveHero = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= heroSlides.length) return;
    const reordered = [...heroSlides];
    const temp = reordered[index];
    reordered[index] = reordered[newIndex];
    reordered[newIndex] = temp;
    await reorderHeroSlides(reordered);
    showToast('Hero banners order updated!');
  };

  // Modern Concepts Handlers (9:16 Vertical Video Showcase)

  const openCreateConceptModal = () => {
    setSelectedConceptItem(null);
    setConceptTitle('');
    setConceptSubtitle('');
    setConceptPrice(2500);
    setConceptImage('');
    setConceptVideoUrl('');
    setConceptImageUploadMsg(null);
    setConceptVideoUploadMsg(null);
    setConceptModalMode('create');
  };

  const openEditConceptModal = (concept: ModernConcept) => {
    setSelectedConceptItem(concept);
    setConceptTitle(concept.title);
    setConceptSubtitle(concept.subtitle);
    setConceptPrice(concept.price);
    setConceptImage('');
    setConceptVideoUrl(concept.videoUrl || '');
    setConceptImageUploadMsg(null);
    setConceptVideoUploadMsg(null);
    setConceptModalMode('edit');
  };

  const handleConceptVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingConceptVideo(true);
    setConceptVideoUploadMsg(
      'Stripping EXIF metadata & uploading video to Cloudflare R2 (100% quality preserved)...'
    );

    try {
      const res = await uploadVideo(file);
      setConceptVideoUrl(res.url);
      const isR2 = res.provider === 'cloudflare-r2';
      const msg = isR2
        ? `Uploaded to Cloudflare R2 (${res.compressedSizeFormatted || 'EXIF stripped, 100% quality'})!`
        : res.message || 'Video uploaded and ready for playback!';
      setConceptVideoUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error('Video upload error:', err);
      const errMsg = `Video upload failed: ${err?.message || 'Could not upload to R2'}`;
      setConceptVideoUploadMsg(errMsg);
      showToast(errMsg);
    } finally {
      setIsUploadingConceptVideo(false);
    }
  };

  const handleConceptImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingConceptImage(true);
    setConceptImageUploadMsg('Compressing under 150KB & stripping EXIF metadata...');

    try {
      const res = await uploadImage(file);
      setConceptImage(res.url);
      const msg = res.compressedSizeFormatted
        ? `Optimized (${res.originalSizeFormatted ? res.originalSizeFormatted + ' → ' : ''}${res.compressedSizeFormatted}, EXIF stripped)`
        : 'Modern concept poster image uploaded successfully!';
      setConceptImageUploadMsg(msg);
      showToast(msg);
    } catch (err: any) {
      console.error(err);
      setConceptImageUploadMsg(`Upload failed: ${err?.message || 'Error'}`);
      showToast(`Poster image upload failed: ${err?.message || 'Error'}`);
    } finally {
      setIsUploadingConceptImage(false);
    }
  };

  const handleSaveConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploadingConceptVideo || isUploadingConceptImage) {
      showToast('Please wait for the media upload to finish.');
      return;
    }
    if (!conceptVideoUrl) {
      showToast('Please upload a video or provide a video URL.');
      return;
    }
    if (conceptVideoUrl.startsWith('blob:')) {
      showToast('Please wait for the video to finish uploading to Cloudflare R2.');
      return;
    }

    setIsSubmittingConcept(true);
    try {
      if (conceptModalMode === 'create') {
        await addModernConcept({
          title: conceptTitle.trim() || 'MODERN CONCEPT',
          subtitle: conceptSubtitle.trim() || '',
          price: conceptPrice || 0,
          image: '',
          videoUrl: conceptVideoUrl.trim() || undefined,
        });
        showToast('New 9:16 modern concept video added successfully!');
      } else if (conceptModalMode === 'edit' && selectedConceptItem) {
        await updateModernConcept(selectedConceptItem.id, {
          title: conceptTitle.trim() || 'MODERN CONCEPT',
          subtitle: conceptSubtitle.trim() || '',
          price: conceptPrice || 0,
          image: '',
          videoUrl: conceptVideoUrl.trim() || undefined,
        });
        showToast('Modern concept video card updated successfully!');
      }
      setConceptModalMode(null);
    } catch (err: any) {
      showToast(`Error saving modern concept: ${err?.message || 'Failed'}`);
    } finally {
      setIsSubmittingConcept(false);
    }
  };

  const handleDeleteConcept = async (id: string) => {
    try {
      await deleteModernConcept(id);
      showToast('Modern concept removed.');
      setDeleteConceptConfirmId(null);
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete modern concept.');
    }
  };



  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      searchQuery === '' ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.origin.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'all' || p.categoryId === categoryFilter;
    return matchesSearch && matchesCat;
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f7f5ef] flex items-center justify-center p-6 text-[#617b54] font-bold text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" />
        Checking Authorization...
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#f7f5ef] py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-neutral-200/90 p-6 sm:p-8 text-left">
          <div className="w-12 h-12 rounded-xl bg-[#617b54]/10 text-[#617b54] flex items-center justify-center mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold uppercase tracking-tight text-neutral-900">
            Account Sign In
          </h1>
          <p className="text-xs text-neutral-600 mt-1 mb-6 leading-relaxed">
            Sign in with your user account. If your account holds administrative permissions, the Admin Control Panel unlocks automatically.
          </p>

          {authError && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span className="font-semibold leading-relaxed">{authError}</span>
              </div>

              {unauthorizedDomain && (
                <div className="bg-white/80 p-2.5 rounded-lg border border-red-200/60 space-y-2 mt-1">
                  <p className="text-[11px] text-neutral-600 font-normal">
                    This domain must be added to your Firebase project&apos;s Authorized Domains:
                  </p>
                  <div className="flex items-center gap-1.5 bg-neutral-100 p-1.5 rounded text-[10px] font-mono font-bold text-neutral-800 break-all select-all">
                    <span className="flex-1">{unauthorizedDomain}</span>
                    <button
                      type="button"
                      onClick={copyAdminDomain}
                      className="p-1 px-2 bg-white rounded border border-neutral-300 hover:bg-neutral-50 text-neutral-700 font-sans font-bold flex items-center gap-1 text-[10px] shrink-0 cursor-pointer"
                    >
                      {domainCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="text-[10px] text-neutral-500 font-medium">
                    Firebase Console &rarr; rupohi-axom &rarr; Authentication &rarr; Settings &rarr; Authorized Domains &rarr; Add Domain
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdminGoogleSignIn(true)}
                    className="w-full py-1.5 bg-neutral-800 hover:bg-black text-white text-[11px] font-bold rounded-md transition-colors mt-1"
                  >
                    Try Sign In with Redirect
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Google Sign-in */}
          <button
            disabled={isSubmittingGoogle}
            onClick={() => handleAdminGoogleSignIn(false)}
            className="w-full py-2.5 px-4 bg-white hover:bg-neutral-50 active:scale-[0.99] text-neutral-800 font-bold text-xs uppercase tracking-wider rounded-xl border border-neutral-300 shadow-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer mb-3 disabled:opacity-60"
          >
            {isSubmittingGoogle ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-[#617b54]" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon className="w-4 h-4 shrink-0" />
                <span>Sign In With Google</span>
              </>
            )}
          </button>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-neutral-200 w-full" />
            <span className="bg-white px-2 text-[10px] text-neutral-400 font-bold uppercase tracking-widest absolute">
              Or Email Login
            </span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {isRegisterMode && (
              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer mt-2"
            >
              {isRegisterMode ? 'Register Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-500">
            <button
              type="button"
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="text-[#ac632e] hover:underline font-semibold cursor-pointer"
            >
              {isRegisterMode ? 'Already have an account? Sign In' : 'Need an account? Register'}
            </button>
            <Link href="/" className="hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3 h-3" />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Signed in but not admin
  if (!isAdmin) {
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
            You are signed in as <strong>{user.email}</strong>, which currently holds the <strong>Customer</strong> role. Only administrator accounts can add or modify catalog products and store branding.
          </p>

          <div className="bg-[#FAF5EC] p-3 rounded-xl border border-[#eedec9] text-xs space-y-1 text-left">
            <p className="text-neutral-700"><strong>User ID:</strong> {user.uid}</p>
            <p className="text-neutral-700"><strong>Current Role:</strong> {profile?.role || 'customer'}</p>
          </div>

          {/* Access Denied Controls */}
          <div className="space-y-2 pt-2">
            <button
              onClick={logout}
              className="w-full py-2.5 bg-[#617b54] hover:bg-[#4d6343] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Sign Out & Switch Account</span>
            </button>
            <Link
              href="/"
              className="w-full py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN IS AUTHORIZED: Full Management Dashboard
  return (
    <div className="min-h-screen bg-[#f7f5ef] text-neutral-900 font-sans pb-24">
      {/* Toast Banner */}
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

      {/* Admin Header: Shows Store Control Panel & Log Out Button Only */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              title="Return to Storefront"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold uppercase tracking-tight text-[#495f3e]">
                  Store Control Panel
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#617b54]/15 text-[#495f3e] font-extrabold text-[10px] tracking-wider uppercase">
                  Admin Active
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 hidden sm:block">
                Assam Artisan Heritage Catalog & Store Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-all cursor-pointer shadow-2xs"
              title="Sign Out of Admin Panel"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Vertical Sidebar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Vertical Admin Sidebar Navigation */}
          <aside className="w-full md:w-64 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-3.5 shrink-0 flex flex-col gap-1.5 font-bold text-xs sticky top-20">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-400 px-3 py-1 block">
              Control Panel Options
            </span>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'products'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 shrink-0" />
                <span>Products Catalog</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'products' ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
              }`}>
                {products.length}
              </span>
            </button>

            <Link
              href="/admin/product"
              className="w-full py-2 px-3 rounded-xl flex items-center justify-between transition-all text-left bg-[#FAF5EC] hover:bg-[#f2e8d5] text-[#ac632e] border border-[#eedec9] font-extrabold"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
                <span>Add New Product Page</span>
              </div>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </Link>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'categories'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 shrink-0" />
                <span>Craft Categories</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'categories' ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
              }`}>
                {categories.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('branding')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'branding'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span>Header & Branding</span>
              </div>
              {settings.headerLogo && (
                <span className={`w-2 h-2 rounded-full ${activeTab === 'branding' ? 'bg-white' : 'bg-emerald-500'}`} title="Custom logo active" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('hero')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'hero'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Hero Banners</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'hero' ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
              }`}>
                {heroSlides.length}/3
              </span>
            </button>

            <button
              onClick={() => setActiveTab('concepts')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'concepts'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderUp className="w-4 h-4 shrink-0" />
                <span>Modern Concepts</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'concepts' ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
              }`}>
                {modernConcepts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('inquiries')}
              className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left ${
                activeTab === 'inquiries'
                  ? 'bg-[#617b54] text-white shadow-xs font-extrabold'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Customer Messages</span>
              </div>
              {inquiriesPendingCount > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'inquiries' ? 'bg-white/20 text-white' : 'bg-[#ac632e] text-white'
                }`}>
                  {inquiriesPendingCount}
                </span>
              )}
            </button>

            <div className="pt-2 mt-1 border-t border-neutral-100">
              <Link
                href="/collections"
                target="_blank"
                className="w-full py-2.5 px-3 rounded-xl flex items-center justify-between text-neutral-600 hover:bg-neutral-100 transition-colors font-bold text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <ExternalLink className="w-4 h-4 text-neutral-400" />
                  <span>View Live Storefront</span>
                </div>
              </Link>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* TAB 1: PRODUCT CATALOG */}
            {activeTab === 'products' && (
              <div className="space-y-6 text-left">
                {/* Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-xl border border-neutral-200/90 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Firebase Products
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="Stored in Firebase Firestore" />
                </div>
                <p className="text-2xl font-black text-neutral-900 mt-1 font-mono">
                  {products.length}
                </p>
                <span className="text-[10px] text-emerald-700 font-bold">
                  {isFirebaseConnected ? 'Live in Firestore' : 'Synced / Ready'}
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200/90 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Cloudflare R2 Storage
                  </span>
                  <Cloud className="w-3.5 h-3.5 text-orange-500" />
                </div>
                <p className="text-2xl font-black text-neutral-900 mt-1 font-mono">
                  {products.filter((p) => p.image.includes('r2.dev') || p.image.includes('cloudflarestorage') || p.image.includes('cloudflare') || p.image.includes('/api/r2/stream/')).length +
                    modernConcepts.filter((c) => c.videoUrl && (c.videoUrl.includes('r2.dev') || c.videoUrl.includes('cloudflarestorage') || c.videoUrl.includes('cloudflare') || c.videoUrl.includes('/api/r2/stream/') || c.videoUrl.includes('ne-craft/'))).length}
                </p>
                <span className="text-[10px] text-orange-700 font-bold">
                  Hosted on R2 CDN
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200/90 shadow-2xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Active Categories
                </span>
                <p className="text-2xl font-black text-[#ac632e] mt-1 font-mono">
                  {categories.length}
                </p>
                <span className="text-[10px] text-neutral-500 font-medium">Assam GI crafts</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200/90 shadow-2xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Admin Account
                </span>
                <p className="text-xs font-bold text-neutral-800 mt-1 truncate" title={user.email || ''}>
                  {user.email || user.displayName}
                </p>
                <span className="text-[10px] text-[#617b54] font-bold">Full Access</span>
              </div>
            </div>

            {/* Filter and Control Bar */}
            <div className="bg-white p-3.5 rounded-xl border border-neutral-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 w-full sm:w-auto flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products by title, cluster, or material..."
                    className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="py-2 px-3 text-xs bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-700 font-semibold focus:outline-none focus:ring-2 focus:ring-[#617b54]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Link
                  href="/admin/product"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#617b54] hover:bg-[#4f6644] text-white text-xs font-extrabold uppercase tracking-wider rounded-lg shadow-2xs transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Add Product</span>
                </Link>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-xl border border-neutral-200/90 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-extrabold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Product & Images</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price / MRP / Discount</th>
                      <th className="py-3 px-4">Sizes & Specs</th>
                      <th className="py-3 px-4">Origin</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredProducts.map((product) => {
                      const isR2 =
                        product.image.includes('r2.dev') ||
                        product.image.includes('cloudflarestorage') ||
                        product.image.includes('cloudflare.com');
                      const discountPct = getProductDiscountPercent(product);
                      const prodSizes = getProductSizeOptions(product);
                      const totalImages = Array.from(
                        new Set([product.image, ...(product.images || [])].filter(Boolean))
                      ).length;
                      const specsCount = product.specifications?.filter((s) => s.label && s.value).length || 0;

                      return (
                        <tr key={product.id} className="hover:bg-neutral-50/70 transition-colors">
                          {/* Image & Title & R2/Firebase Badges */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <Link
                                href={`/product/${product.id}`}
                                target="_blank"
                                className="relative w-12 h-12 rounded-lg bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200 group"
                                title="Preview Product Details Page"
                              >
                                <Image
                                  src={product.image}
                                  alt={product.title}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform"
                                  referrerPolicy="no-referrer"
                                />
                                {totalImages > 1 && (
                                  <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-black/75 text-white font-mono font-bold text-[8px]">
                                    +{totalImages - 1}
                                  </span>
                                )}
                              </Link>
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${product.id}`}
                                  target="_blank"
                                  className="font-bold text-neutral-900 hover:text-[#ac632e] line-clamp-1 leading-snug transition-colors"
                                >
                                  {product.title}
                                </Link>
                                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                  {isR2 ? (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-orange-100 text-orange-800 flex items-center gap-0.5">
                                      <Cloud className="w-2.5 h-2.5" />
                                      R2 CDN
                                    </span>
                                  ) : (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-medium text-neutral-500 bg-neutral-100">
                                      Local Asset
                                    </span>
                                  )}
                                  <span className="text-[9px] text-neutral-500 font-semibold">
                                    {totalImages} {totalImages === 1 ? 'Photo' : 'Photos'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 font-bold text-[10px]">
                              {product.category}
                            </span>
                          </td>

                          {/* Price / MRP / Discount */}
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-[#ac632e] font-mono text-sm">
                                  ₹{product.price.toLocaleString('en-IN')}
                                </span>
                                {discountPct > 0 && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[9px]">
                                    {discountPct}% OFF
                                  </span>
                                )}
                              </div>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-[10px] text-neutral-400 line-through font-mono">
                                  MRP ₹{product.originalPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Sizes & Specs */}
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-bold text-neutral-800">
                                {prodSizes.length} {prodSizes.length === 1 ? 'Size' : 'Sizes'} ({prodSizes.slice(0, 2).map((s) => s.code).join(', ')}{prodSizes.length > 2 ? '…' : ''})
                              </span>
                              <span className="text-[10px] text-neutral-500">
                                {specsCount > 0 ? `${specsCount} Custom Specs` : 'Standard Specs'}
                              </span>
                            </div>
                          </td>

                          {/* Origin */}
                          <td className="py-3 px-4 text-neutral-600 font-medium">
                            <span className="line-clamp-1">{product.origin}</span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            {product.inStock ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200 whitespace-nowrap">
                                In Stock
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200 whitespace-nowrap">
                                Crafted on Order
                              </span>
                            )}
                          </td>

                          {/* Action buttons */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {/* View Live Product Details Page */}
                              <Link
                                href={`/product/${product.id}`}
                                target="_blank"
                                className="p-1.5 text-neutral-500 hover:text-[#617b54] hover:bg-[#617b54]/10 rounded-lg transition-colors"
                                title="View Live Product Details Page"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>

                              {/* Direct R2 Image Upload */}
                              <label
                                className="p-1.5 text-neutral-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                                title="Quick Replace Primary Image (Cloudflare R2)"
                              >
                                {uploadingProductId === product.id ? (
                                  <RefreshCw className="w-4 h-4 animate-spin text-orange-600" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleRowImageUpload(product.id, e)}
                                  disabled={uploadingProductId === product.id}
                                  className="hidden"
                                />
                              </label>

                              <Link
                                href={`/admin/product?id=${product.id}`}
                                className="px-2.5 py-1 text-neutral-700 hover:text-white bg-neutral-100 hover:bg-[#617b54] rounded-lg font-bold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"
                                title="Edit All Product Details on Dedicated Page"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit Details</span>
                              </Link>

                              {deleteConfirmId === product.id ? (
                                <div className="flex items-center gap-1 bg-red-50 p-1 rounded-lg border border-red-200">
                                  <span className="text-[10px] text-red-700 font-bold">Sure?</span>
                                  <button
                                    onClick={() => handleDelete(product.id)}
                                    className="px-2 py-0.5 bg-red-600 text-white font-bold text-[10px] rounded cursor-pointer"
                                  >
                                    Yes
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-0.5 bg-neutral-200 text-neutral-700 font-bold text-[10px] rounded cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeleteConfirmId(product.id)}
                                  className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Delete Product from Firebase"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length === 0 && (
                <div className="py-12 text-center space-y-2">
                  <Package className="w-10 h-10 text-neutral-300 mx-auto" />
                  <p className="text-sm font-bold text-neutral-700">No products match your filter</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                    }}
                    className="text-xs text-[#ac632e] font-bold underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB: CATEGORIES MANAGEMENT                                 */}
        {/* ========================================================= */}
        {activeTab === 'categories' && (
          <div className="space-y-6 text-left">
            {/* Header & Add Action */}
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-neutral-900">
                  Craft Categories ({categories.length})
                </h3>
                <p className="text-xs text-neutral-500 max-w-2xl mt-0.5">
                  Manage indigenous Assamese craft categories, titles, Assamese script names, and Cloudflare R2 category banners.
                </p>
              </div>

              <button
                onClick={openCreateCatModal}
                className="px-4 py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Category</span>
              </button>
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const productCount = products.filter((p) => p.categoryId === cat.id || p.category === cat.name).length;
                const displayImage = getCategoryImage(cat, products);
                return (
                  <div
                    key={cat.id}
                    className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs overflow-hidden flex flex-col justify-between transition-all hover:border-[#617b54]/50"
                  >
                    <div className="relative w-full h-36 bg-neutral-100 flex items-center justify-center">
                      {displayImage ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={displayImage}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl font-black text-neutral-300 uppercase">
                          {cat.name.slice(0, 2)}
                        </span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[10px] font-bold tracking-widest text-[#e2a878] uppercase block">
                          {cat.assameseName || cat.name}
                        </span>
                        <h4 className="text-base font-extrabold truncate drop-shadow-sm">
                          {cat.name}
                        </h4>
                      </div>
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-mono font-bold backdrop-blur-sm">
                        {productCount} {productCount === 1 ? 'Product' : 'Products'}
                      </span>
                    </div>

                    <div className="p-4 flex items-center justify-between bg-neutral-50/60 border-t border-neutral-100">
                      <span className="text-[11px] font-mono text-neutral-500 font-bold truncate">
                        ID: {cat.id}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditCatModal(cat)}
                          className="p-1.5 text-neutral-600 hover:text-[#617b54] hover:bg-neutral-200/70 rounded-lg transition-colors cursor-pointer"
                          title="Edit Category"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteCatConfirmId(cat.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Delete Confirmation Overlay */}
                    {deleteCatConfirmId === cat.id && (
                      <div className="p-3 bg-red-50 border-t border-red-200 text-xs text-red-800 space-y-2">
                        <p className="font-bold">Delete category &quot;{cat.name}&quot;?</p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDeleteCategorySubmit(cat.id)}
                            className="px-2.5 py-1 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            onClick={() => setDeleteCatConfirmId(null)}
                            className="px-2.5 py-1 bg-neutral-200 text-neutral-700 font-bold rounded-lg hover:bg-neutral-300 transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: HEADER LOGO & BRANDING                             */}
        {/* ========================================================= */}
        {activeTab === 'branding' && (
          <div className="space-y-6 text-left">
            {/* Live Header Preview Card */}
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div>
                  <h3 className="text-base font-extrabold uppercase tracking-tight text-neutral-900">
                    Live Header Preview
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Real-time visual mockup of the website header with current logo & brand title
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                  Live in Store
                </span>
              </div>

              {/* Mockup Header Box */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-neutral-100 flex items-center justify-center text-neutral-500">
                    <span className="text-[10px] font-bold">≡</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-bold uppercase hidden sm:inline">
                    Collections
                  </span>
                </div>

                {/* Center Mockup Logo (Logo Only) */}
                <div className="flex items-center justify-center min-h-[32px]">
                  {settingsLoading ? (
                    <div className="h-8 w-28" aria-hidden="true" />
                  ) : settings.headerLogo ? (
                    <div className="relative h-8 max-h-8 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={settings.headerLogo}
                        alt="Header Logo Preview"
                        className="h-8 w-auto max-w-[180px] object-contain"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#617b54] text-white flex items-center justify-center text-[10px] font-bold">
                    3
                  </div>
                </div>
              </div>
            </div>

            {/* Logo Configuration Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Option A: Cloudflare R2 Logo Upload */}
              <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#617b54]/10 text-[#617b54] flex items-center justify-center">
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-900 text-sm">
                      Upload Logo to Cloudflare R2
                    </h4>
                    <p className="text-[11px] text-neutral-500">
                      Upload directly from your device (PNG, SVG, WebP, or JPG)
                    </p>
                  </div>
                </div>

                <div className="border-2 border-dashed border-neutral-200 hover:border-[#617b54] rounded-xl p-6 text-center transition-all bg-neutral-50/50 hover:bg-white group cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={isUploadingLogo}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-white shadow-xs border border-neutral-200 flex items-center justify-center text-[#617b54] group-hover:scale-110 transition-transform">
                      {isUploadingLogo ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <span className="font-bold text-xs text-neutral-800">
                        {isUploadingLogo ? 'Uploading to Cloudflare R2...' : 'Click or Drag to Upload Header Logo'}
                      </span>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        Transparent PNG or SVG recommended (approx 200x50px)
                      </p>
                    </div>
                  </div>
                </div>

                {settings.headerLogo && (
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-10 h-10 bg-white rounded-lg border border-neutral-200 p-1 shrink-0 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.headerLogo}
                          alt="Current Logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase block">Active Logo URL</span>
                        <p className="text-xs font-mono text-neutral-700 truncate">{settings.headerLogo}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleResetLogo}
                      className="px-2.5 py-1 text-xs text-red-600 hover:bg-red-50 rounded-lg font-bold transition-colors cursor-pointer shrink-0 ml-2"
                    >
                      Reset to Default
                    </button>
                  </div>
                )}
              </div>

              {/* Option B: Enter Direct URL & Brand Text */}
              <form onSubmit={handleSaveLogoAndBranding} className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#ac632e]/10 text-[#ac632e] flex items-center justify-center">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-neutral-900 text-sm">
                      Header Logo URL & Brand Title
                    </h4>
                    <p className="text-[11px] text-neutral-500">
                      Configure custom image URL and header typography
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                    Header Logo Image URL
                  </label>
                  <input
                    type="url"
                    value={logoInputUrl}
                    onChange={(e) => setLogoInputUrl(e.target.value)}
                    placeholder="https://pub-xxxx.r2.dev/logo.png"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54] font-mono"
                  />
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Leave empty to use the traditional temple arch emblem
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                      Header Brand Title
                    </label>
                    <input
                      type="text"
                      value={brandTitleInput}
                      onChange={(e) => setBrandTitleInput(e.target.value)}
                      placeholder="NE CRAFT"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold uppercase tracking-wider"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                      Subtitle / Tagline
                    </label>
                    <input
                      type="text"
                      value={brandSubtitleInput}
                      onChange={(e) => setBrandSubtitleInput(e.target.value)}
                      placeholder="ASSAM HANDICRAFTS"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54] font-semibold text-neutral-600 uppercase"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleResetLogo}
                    className="px-3 py-2 text-xs font-bold text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingBranding}
                    className="px-4 py-2 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    {isSavingBranding && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Header Branding</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: HERO BANNERS MANAGEMENT (MAX 3)                     */}
        {/* ========================================================= */}
        {activeTab === 'hero' && (
          <div className="space-y-6 text-left">
            {/* Top Overview & Slot Tracker */}
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-100 text-[#ac632e]">
                      Homepage Carousel
                    </span>
                    <span className="text-[11px] font-bold text-neutral-500 font-mono">
                      Max 3 Different Hero Slides
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-neutral-900 mt-1">
                    Hero Banners ({heroSlides.length}/3 Slots Used)
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-2xl mt-0.5">
                    Manage the main rotating hero section displayed at the very top of your homepage.
                    Upload high-resolution images (auto-compressed &lt; 150KB, EXIF stripped) with custom titles and subtitles.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={openCreateHeroModal}
                    disabled={heroSlides.length >= 3}
                    className="px-4 py-2 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>{heroSlides.length >= 3 ? 'Slots Full (3/3)' : 'Add Hero Banner'}</span>
                  </button>
                </div>
              </div>

              {/* Slots Visual Indicator */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-neutral-100">
                {[0, 1, 2].map((slotIdx) => {
                  const slideItem = heroSlides[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                        slideItem
                          ? 'bg-[#fbfaf6] border-[#e7e1d5]'
                          : 'bg-neutral-50/70 border-dashed border-neutral-300'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          slideItem
                            ? 'bg-[#617b54] text-white shadow-2xs'
                            : 'bg-neutral-200 text-neutral-500'
                        }`}
                      >
                        {slotIdx + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                            Slot {slotIdx + 1}
                          </span>
                          {slideItem ? (
                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                              Active
                            </span>
                          ) : (
                            <span className="text-[9px] font-medium text-neutral-400">
                              Available
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-neutral-800 truncate mt-0.5">
                          {slideItem ? slideItem.title : 'Empty Slot'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* List of Hero Banners */}
            <div className="space-y-4">
              {heroSlides.map((slide, index) => {
                const isR2 =
                  slide.image.includes('r2.dev') ||
                  slide.image.includes('cloudflarestorage') ||
                  slide.image.includes('cloudflare.com');

                return (
                  <div
                    key={slide.id}
                    className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs overflow-hidden transition-all hover:border-[#617b54]/50"
                  >
                    <div className="p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-neutral-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-[#617b54] text-white text-xs font-black flex items-center justify-center">
                          {index + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-900">
                              Hero Banner #{index + 1}
                            </span>
                            {index === 0 && (
                              <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold">
                                Default Landing Slide
                              </span>
                            )}
                            {isR2 ? (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-orange-100 text-orange-800 flex items-center gap-0.5">
                                <Cloud className="w-2.5 h-2.5" />
                                R2 CDN
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-medium text-neutral-500 bg-neutral-100">
                                Local Asset
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            ID: {slide.id}
                          </span>
                        </div>
                      </div>

                      {/* Card Actions: Reorder, Edit, Delete */}
                      <div className="flex items-center gap-1.5 self-end lg:self-center">
                        <button
                          onClick={() => handleMoveHero(index, 'up')}
                          disabled={index === 0}
                          className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-30 rounded-lg transition-colors cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMoveHero(index, 'down')}
                          disabled={index === heroSlides.length - 1}
                          className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-30 rounded-lg transition-colors cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditHeroModal(slide)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-neutral-100 hover:bg-[#617b54] hover:text-white text-neutral-700 text-xs font-bold rounded-lg transition-colors cursor-pointer ml-1"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {deleteHeroConfirmId === slide.id ? (
                          <div className="flex items-center gap-1 ml-1">
                            <button
                              onClick={() => handleDeleteHero(slide.id)}
                              className="px-2.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteHeroConfirmId(null)}
                              className="p-1.5 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteHeroConfirmId(slide.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete banner"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Live Visual Preview of the Hero Banner */}
                    <div className="relative w-full h-48 sm:h-56 bg-neutral-900 overflow-hidden">
                      {/* Image */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover opacity-80"
                      />
                      {/* Contrast Scrim */}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/30 pointer-events-none" />

                      {/* Text Content Overlay */}
                      <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-center max-w-xl text-left pointer-events-none">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/90 mb-1">
                          {slide.kicker || 'AUTHENTIC HERITAGE OF ASSAM'}
                        </span>
                        <h4 className="text-xl sm:text-2xl font-black uppercase text-white leading-tight drop-shadow-md">
                          {slide.title}
                        </h4>
                        <p className="text-xs text-white/85 line-clamp-2 mt-1.5 leading-relaxed drop-shadow-sm max-w-md">
                          {slide.subtitle}
                        </p>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="px-3 py-1 bg-[#ac632e] text-white font-bold text-[10px] uppercase rounded-sm">
                            {slide.primaryButtonText || 'GET STARTED'}
                          </span>
                          <span className="px-3 py-1 bg-white text-[#ac632e] font-bold text-[10px] uppercase rounded-sm">
                            {slide.secondaryButtonText || 'LEARN MORE'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Slot Placeholder if less than 3 slides */}
              {heroSlides.length < 3 && (
                <div
                  onClick={openCreateHeroModal}
                  className="border-2 border-dashed border-neutral-300 hover:border-[#ac632e] bg-white/60 hover:bg-[#fbf8f3] rounded-2xl p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-2"
                >
                  <div className="w-12 h-12 rounded-full bg-[#ac632e]/10 text-[#ac632e] group-hover:scale-110 flex items-center justify-center transition-transform">
                    <Plus className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <span className="font-extrabold text-sm text-neutral-800 block">
                      + Add Hero Banner (Slot {heroSlides.length + 1} of 3)
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      You can configure up to 3 rotating hero banners for the homepage
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: MODERN CONCEPTS 9:16 VIDEOS (2x2 ROW CARDS)       */}
        {/* ========================================================= */}
        {activeTab === 'concepts' && (
          <div className="space-y-6 text-left">
            {/* Clean Top Header Bar */}
            <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs p-5 flex items-center justify-between gap-4">
              <h3 className="text-lg font-black text-neutral-900">
                Modern Concepts ({modernConcepts.length})
              </h3>
              <button
                onClick={openCreateConceptModal}
                className="px-4 py-2 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Video</span>
              </button>
            </div>

            {/* Video Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {modernConcepts.map((concept, index) => (
                <div
                  key={concept.id}
                  className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden flex flex-col transition-all hover:border-[#617b54]/50"
                >
                  {/* Top Action Bar */}
                  <div className="p-3 px-3.5 flex items-center justify-between border-b border-neutral-100 bg-[#faf9f5] gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-[#617b54] text-white text-xs font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-xs font-black uppercase text-neutral-900 truncate">
                        {concept.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditConceptModal(concept)}
                        className="px-2.5 py-1 bg-white hover:bg-[#617b54] hover:text-white border border-neutral-200 text-neutral-700 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      {deleteConceptConfirmId === concept.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDeleteConcept(concept.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConceptConfirmId(null)}
                            className="p-1 text-neutral-500 hover:bg-neutral-100 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConceptConfirmId(concept.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete video"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Vertical Video Preview */}
                  <div className="relative w-full aspect-[9/16] max-h-[380px] bg-neutral-900 overflow-hidden flex items-center justify-center">
                    {concept.videoUrl && concept.videoUrl.trim() && (
                      <video
                        src={concept.videoUrl}
                        preload="auto"
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={(e) => {
                          (e.target as HTMLVideoElement).style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white pointer-events-none">
                      <h4 className="text-sm font-black uppercase text-white truncate drop-shadow-md">
                        {concept.title}
                      </h4>
                    </div>
                  </div>
                </div>
              ))}

              {/* Add Card Slot if fewer than 4 */}
              {modernConcepts.length < 4 && (
                <div
                  onClick={openCreateConceptModal}
                  className="border-2 border-dashed border-neutral-300 hover:border-[#617b54] bg-white/60 hover:bg-[#fbfaf6] rounded-2xl p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[300px] gap-2"
                >
                  <div className="w-12 h-12 rounded-full bg-[#617b54]/10 text-[#617b54] group-hover:scale-110 flex items-center justify-center transition-transform">
                    <Plus className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <span className="font-extrabold text-sm text-neutral-800">
                    Add Video
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: CUSTOMER MESSAGES / CONTACT INQUIRIES */}
        {activeTab === 'inquiries' && (
          <AdminInquiriesTab
            showToast={showToast}
            onCountChange={(_total, pending) => setInquiriesPendingCount(pending)}
          />
        )}
        </div>
      </div>
    </main>

      {/* ========================================================= */}
      {/* CREATE / EDIT HERO BANNER MODAL (MAX 3)                   */}
      {/* ========================================================= */}
      <AnimatePresence>
        {heroModalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-neutral-100 max-h-[90vh] flex flex-col overflow-hidden text-left"
            >
              <div className="bg-[#ac632e] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-amber-200">
                    {heroModalMode === 'create'
                      ? `ADD HERO BANNER (SLOT ${heroSlides.length + 1} OF 3)`
                      : 'EDIT HERO BANNER'}
                  </span>
                </div>
                <button
                  onClick={() => setHeroModalMode(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSaveHero} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
                {/* Max 3 and Compression Notice */}
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 text-amber-900 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-[#ac632e]" />
                    <span>Homepage Rotating Carousel (Max 3 different banners)</span>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase text-[#ac632e]">
                    Auto-compressed &lt; 150KB
                  </span>
                </div>

                {/* Hero Banner Image Upload from Device */}
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] font-bold uppercase text-neutral-700">
                      Hero Banner Image (Device Upload Only) *
                    </label>
                    {heroImageUploadMsg && (
                      <span className="text-[10px] font-bold text-[#617b54]">
                        {heroImageUploadMsg}
                      </span>
                    )}
                  </div>

                  {!heroImage ? (
                    <label className="border-2 border-dashed border-neutral-300 hover:border-[#ac632e] bg-white p-6 rounded-xl text-center flex flex-col items-center justify-center cursor-pointer transition-colors group">
                      <div className="w-12 h-12 rounded-full bg-[#ac632e]/10 text-[#ac632e] group-hover:scale-110 flex items-center justify-center transition-transform mb-2">
                        {isUploadingHeroImage ? (
                          <RefreshCw className="w-6 h-6 animate-spin text-[#ac632e]" />
                        ) : (
                          <Upload className="w-6 h-6" />
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-neutral-800">
                        {isUploadingHeroImage
                          ? 'Compressing (<150KB) & Uploading...'
                          : 'Click to Upload Hero Banner Image from Device'}
                      </span>
                      <span className="text-[10px] text-neutral-500 mt-1 max-w-sm">
                        Auto-compressed under 150 KB • EXIF, GPS & device metadata stripped for high speed & best quality
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroImageUpload}
                        disabled={isUploadingHeroImage}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="p-3 bg-white rounded-xl border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-3 w-full sm:w-auto min-w-0">
                        <div className="relative w-24 h-14 rounded-lg overflow-hidden border border-neutral-200 shrink-0 bg-neutral-900">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={heroImage} alt="Hero banner" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold text-neutral-400 uppercase block">Active Banner Image</span>
                          <p className="text-xs font-mono text-neutral-700 truncate max-w-xs">{heroImage}</p>
                          <span className="text-[9px] font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Optimized under 150KB (EXIF stripped)
                          </span>
                        </div>
                      </div>
                      <label className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg font-bold text-xs cursor-pointer shrink-0 transition-colors flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Replace Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroImageUpload}
                          disabled={isUploadingHeroImage}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Live Preview Card */}
                {heroImage && (
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-neutral-400 mb-1.5">
                      Storefront Appearance Preview
                    </span>
                    <div className="relative w-full h-36 rounded-xl bg-neutral-900 overflow-hidden border border-neutral-200 flex flex-col justify-end p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={heroImage} alt="Preview" className="w-full h-full object-cover absolute inset-0 opacity-100" />
                      <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                        <span className="flex-1 py-1.5 bg-[#ac632e] text-white text-[9px] font-bold uppercase text-center rounded-lg shadow-md">
                          GET STARTED
                        </span>
                        <span className="flex-1 py-1.5 bg-white text-[#ac632e] text-[9px] font-bold uppercase text-center rounded-lg shadow-md border border-neutral-200">
                          LEARN MORE
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setHeroModalMode(null)}
                    className="px-4 py-2 text-neutral-600 hover:text-neutral-900 font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingHero || isUploadingHeroImage}
                    className="px-5 py-2 bg-[#ac632e] hover:bg-[#925123] disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5 uppercase tracking-wider"
                  >
                    {isSubmittingHero && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{heroModalMode === 'create' ? 'Save Hero Banner' : 'Update Hero Banner'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE / EDIT MODERN CONCEPT MODAL */}
      <AnimatePresence>
        {conceptModalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-neutral-100 max-h-[90vh] flex flex-col overflow-hidden text-left"
            >
              <div className="bg-[#617b54] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#e2a878]">
                  {conceptModalMode === 'create' ? 'ADD MODERN CONCEPT' : 'EDIT MODERN CONCEPT'}
                </span>
                <button
                  onClick={() => setConceptModalMode(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveConcept} className="p-6 overflow-y-auto space-y-4">
                {/* 1. Video Source Configuration */}
                <div className="p-4 bg-[#faf9f5] rounded-xl border border-neutral-200/90 space-y-3">
                  <label className="block text-[10px] font-extrabold uppercase text-[#495f3e] tracking-wider">
                    Video *
                  </label>

                  {/* Device Video Upload Button */}
                  <div className="flex items-center gap-2">
                    <label className="flex-1 px-3 py-2.5 bg-[#617b54] hover:bg-[#4f6644] text-white font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-2xs">
                      {isUploadingConceptVideo ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isUploadingConceptVideo
                          ? 'Uploading Video...'
                          : 'Upload Video from Device'}
                      </span>
                      <input
                        type="file"
                        accept="video/*,.mp4,.webm,.mov,.m4v"
                        onChange={handleConceptVideoUpload}
                        disabled={isUploadingConceptVideo}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {conceptVideoUploadMsg && (
                    <div className="p-2.5 rounded-lg bg-white border border-[#617b54]/30 flex items-start gap-2 shadow-2xs">
                      {isUploadingConceptVideo ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#617b54] shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <p className="text-[11px] font-semibold text-neutral-800 leading-snug">
                        {conceptVideoUploadMsg}
                      </p>
                    </div>
                  )}

                  {/* Direct Video URL Input */}
                  <div>
                    <label className="block text-[9px] font-bold uppercase text-neutral-500 mb-1">
                      Or Video URL
                    </label>
                    <input
                      type="text"
                      value={conceptVideoUrl}
                      onChange={(e) => setConceptVideoUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#617b54] font-mono"
                    />
                  </div>

                  {/* Live Video Preview in Modal */}
                  {conceptVideoUrl && conceptVideoUrl.trim() && (
                    <div className="pt-2 flex flex-col items-center">
                      <div className="relative w-32 aspect-[9/16] rounded-xl overflow-hidden bg-black shadow-md border border-neutral-300">
                        <video
                          src={conceptVideoUrl}
                          preload="auto"
                          autoPlay
                          muted
                          loop
                          playsInline
                          onError={(e) => {
                            (e.target as HTMLVideoElement).style.display = 'none';
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Card Title Option */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-700 mb-1.5">
                    Card Title *
                  </label>
                  <input
                    type="text"
                    value={conceptTitle}
                    onChange={(e) => setConceptTitle(e.target.value)}
                    placeholder="e.g. SARTHEBARI XORAI"
                    required
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold uppercase"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setConceptModalMode(null)}
                    className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingConcept || isUploadingConceptImage || isUploadingConceptVideo}
                    className="px-5 py-2 bg-[#617b54] hover:bg-[#4f6644] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    {isSubmittingConcept && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{conceptModalMode === 'create' ? 'Create Video Card' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE / EDIT CATEGORY MODAL */}
      <AnimatePresence>
        {catModalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-neutral-100 max-h-[90vh] flex flex-col overflow-hidden text-left"
            >
              <div className="bg-[#617b54] px-6 py-4 text-white flex items-center justify-between shrink-0">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#e2a878]">
                  {catModalMode === 'create' ? 'ADD NEW CATEGORY' : 'EDIT CATEGORY DETAILS'}
                </span>
                <button
                  onClick={() => setCatModalMode(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCategorySubmit} className="p-6 overflow-y-auto space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                      Category Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      value={catFormName}
                      onChange={(e) => setCatFormName(e.target.value)}
                      placeholder="e.g. Bamboo & Cane"
                      className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-600 mb-1">
                      Assamese Script Name / Subtitle
                    </label>
                    <input
                      type="text"
                      value={catFormAssamese}
                      onChange={(e) => setCatFormAssamese(e.target.value)}
                      placeholder="e.g. Banh-Betor Silpo"
                      className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-bold"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold uppercase text-neutral-600">
                      Category Banner Image (Optional)
                    </label>
                    {catFormImage && (
                      <button
                        type="button"
                        onClick={() => {
                          setCatFormImage('');
                          setCatFormImageMsg(null);
                        }}
                        className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mb-2">
                    <label className="flex-1 cursor-pointer">
                      <div className="py-2.5 px-3.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-700 flex items-center justify-center gap-2 transition-colors">
                        <Upload className="w-4 h-4 text-[#617b54]" />
                        <span>Upload from Device</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCatFormImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {catFormImageMsg && (
                    <p className="text-[10px] font-bold text-[#617b54] mb-2">{catFormImageMsg}</p>
                  )}

                  <input
                    type="url"
                    value={catFormImage}
                    onChange={(e) => setCatFormImage(e.target.value)}
                    placeholder="https://... (leave empty to use a product image)"
                    className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#617b54] font-mono"
                  />
                </div>

                {(() => {
                  const previewImg =
                    catFormImage.trim() ||
                    (catModalMode === 'edit' && selectedCatItem
                      ? getCategoryImage({ ...selectedCatItem, image: '' }, products)
                      : '');
                  if (!previewImg) return null;
                  return (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={previewImg} alt="Category Banner Preview" className="w-full h-full object-cover" />
                    </div>
                  );
                })()}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                  <button
                    type="button"
                    onClick={() => setCatModalMode(null)}
                    className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || isUploadingCatFormImg}
                    className="px-5 py-2 bg-[#617b54] hover:bg-[#4f6644] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{catModalMode === 'create' ? 'Create Category' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

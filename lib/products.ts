export interface Category {
  id: string;
  name: string;
  assameseName: string;
  image: string;
  count: number;
}

export interface ProductSizeOption {
  label: string;
  code: string;
  dimensions: string;
  weight: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  image: string;
  images?: string[];
  origin: string;
  giTag: boolean;
  inStock: boolean;
  material: string;
  rating: number;
  reviewsCount: number;
  description: string;
  size?: string;
  sizes?: string[];
  sizeDetails?: ProductSizeOption[];
  specifications?: ProductSpecification[];
}

export function getProductDiscountPercent(product: Pick<Product, 'price' | 'originalPrice' | 'discountPercentage'>): number {
  if (typeof product.discountPercentage === 'number' && product.discountPercentage > 0) {
    return Math.round(product.discountPercentage);
  }
  if (product.originalPrice && product.originalPrice > product.price) {
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  }
  return 0;
}

export function getProductSizeOptions(product?: Partial<Product> | null): ProductSizeOption[] {
  if (!product) return [];
  if (product.sizeDetails !== undefined && Array.isArray(product.sizeDetails)) {
    if (product.sizeDetails.length === 0) return [];
    return product.sizeDetails.filter((s) => s && (s.label || s.code)).map((s) => ({
      label: s.label || s.code,
      code: s.code || s.label,
      dimensions: s.dimensions || '',
      weight: s.weight || '',
    }));
  }
  if (product.sizes !== undefined && Array.isArray(product.sizes)) {
    if (product.sizes.length === 0) return [];
    return product.sizes.filter(Boolean).map((s) => ({
      label: s,
      code: s,
      dimensions: '',
      weight: '',
    }));
  }
  return [];
}

export function getCategoryImage(
  cat: Pick<Category, 'id' | 'name' | 'image'>,
  products: Product[]
): string {
  if (cat.image && cat.image.trim()) {
    return cat.image.trim();
  }
  const match = products.find(
    (p) =>
      (p.categoryId === cat.id ||
        (p.category && cat.name && p.category.toLowerCase() === cat.name.toLowerCase())) &&
      ((p.image && p.image.trim()) ||
        (Array.isArray(p.images) && p.images.some((img) => img && img.trim())))
  );
  if (!match) return '';
  if (match.image && match.image.trim()) return match.image.trim();
  return match.images?.find((img) => img && img.trim())?.trim() || '';
}



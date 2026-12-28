'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Product, Category } from '@/lib/products';

interface ProductsContextType {
  products: Product[];
  categories: Category[];
  loading: boolean;
  isFirebaseConnected: boolean;
  isSyncing: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<string>;
  editProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (categoryData: { name: string; assameseName?: string; image?: string }) => Promise<Category>;
  editCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Sync products in real-time from Firebase Firestore
  useEffect(() => {
    let isMounted = true;
    const productsCol = collection(db, 'products');

    const unsubscribeProducts = onSnapshot(
      productsCol,
      (snapshot) => {
        if (!isMounted) return;

        const list: Product[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id } as Product);
        });
        setProducts(list);
        setIsFirebaseConnected(true);
        setLoading(false);
      },
      (error) => {
        if (!isMounted) return;
        console.warn('Firestore products listener notice:', error.message);
        setIsFirebaseConnected(false);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribeProducts();
    };
  }, []);

  // Sync categories in real-time from Firebase Firestore
  useEffect(() => {
    let isMounted = true;
    const categoriesCol = collection(db, 'categories');

    const unsubscribeCategories = onSnapshot(
      categoriesCol,
      (snapshot) => {
        if (!isMounted) return;

        const firestoreCategories: Category[] = [];
        snapshot.forEach((docSnap) => {
          firestoreCategories.push({ ...docSnap.data(), id: docSnap.id } as Category);
        });
        setCategories(firestoreCategories);
      },
      (error) => {
        if (!isMounted) return;
        console.warn('Firestore categories listener notice:', error.message);
      }
    );

    return () => {
      isMounted = false;
      unsubscribeCategories();
    };
  }, []);

  const sanitizeForFirestore = <T extends Record<string, any>>(obj: T): T => {
    const cleaned: Record<string, any> = {};
    Object.entries(obj).forEach(([k, v]) => {
      if (v !== undefined) {
        cleaned[k] = v;
      }
    });
    return cleaned as T;
  };

  // Add Product to Firebase Firestore
  const addProduct = async (productData: Omit<Product, 'id'>): Promise<string> => {
    setIsSyncing(true);
    try {
      const newId = 'prod-' + Date.now();
      const docRef = doc(db, 'products', newId);
      const newProduct: Product = sanitizeForFirestore({
        ...productData,
        id: newId,
      });

      await setDoc(docRef, newProduct);
      return newId;
    } finally {
      setIsSyncing(false);
    }
  };

  // Edit Product in Firebase Firestore
  const editProduct = async (id: string, updates: Partial<Product>): Promise<void> => {
    setIsSyncing(true);
    try {
      const docRef = doc(db, 'products', id);
      const existing = products.find((p) => p.id === id);
      const payload = existing
        ? sanitizeForFirestore({ ...existing, ...updates, id })
        : sanitizeForFirestore({ ...updates, id });
      await setDoc(docRef, payload, { merge: true });
    } finally {
      setIsSyncing(false);
    }
  };

  // Delete Product from Firebase Firestore
  const deleteProduct = async (id: string): Promise<void> => {
    setIsSyncing(true);
    try {
      const docRef = doc(db, 'products', id);
      await deleteDoc(docRef);
    } finally {
      setIsSyncing(false);
    }
  };

  // Add Dynamic Category to Firebase Firestore
  const addCategory = async (categoryData: {
    name: string;
    assameseName?: string;
    image?: string;
  }): Promise<Category> => {
    setIsSyncing(true);
    try {
      const rawSlug = categoryData.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
      const catId = `cat-${rawSlug || Date.now()}`;

      const newCat: Category = {
        id: catId,
        name: categoryData.name.trim(),
        assameseName: categoryData.assameseName?.trim() || categoryData.name.trim(),
        image: categoryData.image?.trim() || '',
        count: 0,
      };

      const docRef = doc(db, 'categories', catId);
      await setDoc(docRef, newCat);
      return newCat;
    } finally {
      setIsSyncing(false);
    }
  };

  // Edit Existing Category in Firebase Firestore
  const editCategory = async (id: string, updates: Partial<Category>): Promise<void> => {
    setIsSyncing(true);
    try {
      const docRef = doc(db, 'categories', id);
      const existing = categories.find((c) => c.id === id);
      if (!existing) return;

      const updatedCat: Category = {
        ...existing,
        ...updates,
        name: updates.name ? updates.name.trim() : existing.name,
        assameseName: updates.assameseName !== undefined ? updates.assameseName.trim() : existing.assameseName,
        image: updates.image !== undefined ? updates.image.trim() : existing.image,
      };

      await setDoc(docRef, updatedCat, { merge: true });
    } finally {
      setIsSyncing(false);
    }
  };

  // Delete Category from Firebase Firestore
  const deleteCategory = async (id: string): Promise<void> => {
    setIsSyncing(true);
    try {
      const docRef = doc(db, 'categories', id);
      await deleteDoc(docRef);
    } finally {
      setIsSyncing(false);
    }
  };


  return (
    <ProductsContext.Provider
      value={{
        products,
        categories,
        loading,
        isFirebaseConnected,
        isSyncing,
        addProduct,
        editProduct,
        deleteProduct,
        addCategory,
        editCategory,
        deleteCategory,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within ProductsProvider');
  }
  return ctx;
}

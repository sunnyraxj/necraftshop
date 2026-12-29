import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ProductsProvider } from '@/context/ProductsContext';
import { CartProvider } from '@/context/CartContext';
import { SiteSettingsProvider } from '@/context/SiteSettingsContext';
import BottomNav from '@/components/BottomNav';
import ScrollProgressBar from '@/components/ScrollProgressBar';

export const viewport: Viewport = {
  themeColor: '#617B54',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'NE CRAFT - Authentic Assam & Northeast Handicrafts',
  description: 'NE CRAFT - Handcrafted Assam and Northeast treasures featuring bamboo and cane artistry, Sarthebari bell metal, Asharikandi terracotta, and handwoven Muga silk handlooms directly from heritage artisan clusters.',
  openGraph: {
    title: 'NE CRAFT - Authentic Assam & Northeast Handicrafts',
    description: 'NE CRAFT - Handcrafted Assam and Northeast treasures featuring bamboo and cane artistry, Sarthebari bell metal, Asharikandi terracotta, and handwoven Muga silk handlooms directly from heritage artisan clusters.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NE CRAFT - Authentic Assam & Northeast Handicrafts',
    description: 'NE CRAFT - Handcrafted Assam and Northeast treasures featuring bamboo and cane artistry, Sarthebari bell metal, Asharikandi terracotta, and handwoven Muga silk handlooms directly from heritage artisan clusters.',
  },
};

const serverFirebaseConfig = {
  apiKey:
    process.env.FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    'AIzaSyDIOLEuoHek8Mp2i0Mp8yd5cZVdwXVVLO0',
  authDomain:
    process.env.FIREBASE_AUTH_DOMAIN ||
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    'rupohi-axom.firebaseapp.com',
  projectId:
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    'rupohi-axom',
  storageBucket:
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    'rupohi-axom.firebasestorage.app',
  messagingSenderId:
    process.env.FIREBASE_MESSAGING_SENDER_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    '485699388443',
  appId:
    process.env.FIREBASE_APP_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    '1:485699388443:web:1f81611f03894e1a62e4be',
  measurementId:
    process.env.FIREBASE_MEASUREMENT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ||
    'G-75LR2NK9KQ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          id="firebase-env-config"
          dangerouslySetInnerHTML={{
            __html: `window.__FIREBASE_CONFIG__ = ${JSON.stringify(serverFirebaseConfig)};`,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[#ecebe4] text-neutral-900 selection:bg-[#ac632e]/20 selection:text-[#ac632e]" suppressHydrationWarning>
        <ScrollProgressBar />
        <AuthProvider>
          <SiteSettingsProvider>
            <ProductsProvider>
              <CartProvider>
                <div className="min-h-screen pb-20 sm:pb-24">
                  {children}
                </div>
                <BottomNav />
              </CartProvider>
            </ProductsProvider>
          </SiteSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

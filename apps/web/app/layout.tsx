import type React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import './globals.css';
import { AOSProvider } from '@/components/aos-provider';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/header';
import Footer from '@/components/footer';
import { OfferBanner } from '@/components/offer-banner';
import { getCompanyInfo, getOffer } from '@/lib/sanity/queries';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cake Paradise - Handcrafted Cakes, Biscuits & More',
  description:
    'Discover our selection of handcrafted cakes, biscuits, muffins, and chocolate treats. Made fresh daily with premium ingredients.',
};

export const viewport: Viewport = {
  themeColor: '#CA7762',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [companyInfo, offer] = await Promise.all([
    getCompanyInfo(),
    getOffer(),
  ]);
  const offerIsLive = offer && new Date(offer.expiresAt) > new Date();

  const fallbackCompanyInfo = companyInfo || {
    _id: '',
    name: 'Cake Paradise',
    email: 'treatsbycakeparadise@gmail.com',
    phone: '+91 76960 03371',
  };

  return (
    <html lang='en' className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <AOSProvider />
        <div className='min-h-screen bg-background'>
          {offerIsLive && (
            <OfferBanner offer={offer} phone={fallbackCompanyInfo.phone} />
          )}
          <Header />
          {children}
          <Footer companyInfo={fallbackCompanyInfo} />
        </div>
        <Toaster />
      </body>
    </html>
  );
}

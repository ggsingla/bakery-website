'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Offer } from '@/lib/types';
import { whatsappLink } from '@/lib/whatsapp';

interface OfferBannerProps {
  offer: Offer;
  phone: string;
}

export function OfferBanner({ offer, phone }: OfferBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const expiry = new Date(offer.expiresAt).getTime();
    const check = () => setExpired(Date.now() >= expiry);
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [offer.expiresAt]);

  if (dismissed || expired) return null;

  return (
    <aside
      aria-label='Current offer'
      className='offer-banner relative z-50 flex min-h-13 items-center gap-2.5 py-2 pr-12 pl-3 text-offer-foreground sm:justify-center sm:gap-3.5 sm:pl-12'
    >
      <p className='font-serif text-sm leading-snug font-bold text-balance sm:text-[17px]'>
        {offer.text}
      </p>
      <a
        href={whatsappLink(phone, offer.whatsappMessage)}
        target='_blank'
        rel='noopener noreferrer'
        className='shrink-0 rounded-full bg-offer-foreground px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-offer-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offer-foreground sm:px-3.5 sm:text-[13px]'
      >
        {offer.linkText || 'Order on WhatsApp'}
      </a>
      <button
        type='button'
        onClick={() => setDismissed(true)}
        aria-label='Dismiss offer'
        className='absolute top-1/2 right-0.5 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-offer-foreground'
      >
        <X className='h-4.5 w-4.5' aria-hidden='true' />
      </button>
    </aside>
  );
}

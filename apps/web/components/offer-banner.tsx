'use client';

import { useEffect, useState } from 'react';
import { Clock, MessageCircle, X } from 'lucide-react';
import type { Offer } from '@/lib/types';

interface OfferBannerProps {
  offer: Offer;
  phone: string;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const plural = (count: number, unit: string) =>
  `${count} ${unit}${count === 1 ? '' : 's'}`;

function formatTimeLeft(ms: number) {
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  const minutes = Math.floor((ms % HOUR) / MINUTE);
  const seconds = Math.floor((ms % MINUTE) / SECOND);

  if (days > 0) {
    return hours > 0
      ? `${plural(days, 'day')} ${plural(hours, 'hour')}`
      : plural(days, 'day');
  }
  if (hours > 0) return `${plural(hours, 'hour')} ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} sec`;
  return `${seconds} sec`;
}

function whatsappLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '');
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function OfferBanner({ offer, phone }: OfferBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const expiry = new Date(offer.expiresAt).getTime();
    const tick = () => setTimeLeft(expiry - Date.now());
    tick();
    const timer = setInterval(tick, SECOND);
    return () => clearInterval(timer);
  }, [offer.expiresAt]);

  if (dismissed || (timeLeft !== null && timeLeft <= 0)) return null;

  return (
    <aside
      aria-label='Current offer'
      className='offer-banner relative z-50 bg-offer text-offer-foreground'
    >
      <div className='container mx-auto flex flex-col items-center justify-center gap-x-5 gap-y-2.5 px-3 pt-3 pb-2 md:flex-row md:px-14'>
        <p className='px-9 text-center font-serif text-lg font-semibold leading-snug text-balance md:px-0 md:text-left'>
          {offer.text}
        </p>
        <div className='flex flex-wrap items-center justify-center gap-2 md:shrink-0 md:flex-nowrap'>
          <span className='inline-flex h-9 items-center gap-1.5 rounded-full bg-offer-highlight px-2.5 text-xs font-semibold whitespace-nowrap tabular-nums text-offer-ink sm:px-3 sm:text-sm'>
            <Clock className='h-4 w-4' aria-hidden='true' />
            <span className={timeLeft === null ? 'invisible' : undefined}>
              Expires in {formatTimeLeft(timeLeft ?? DAY + 2 * HOUR)}
            </span>
          </span>
          <a
            href={whatsappLink(phone, offer.whatsappMessage)}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex h-9 items-center gap-1.5 rounded-full bg-offer-foreground px-3 text-xs font-semibold whitespace-nowrap text-offer-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-offer-foreground sm:px-4 sm:text-sm'
          >
            <MessageCircle className='h-4 w-4' aria-hidden='true' />
            {offer.linkText || 'Order on WhatsApp'}
          </a>
        </div>
      </div>
      <button
        type='button'
        onClick={() => setDismissed(true)}
        aria-label='Dismiss offer'
        className='absolute top-1 right-1 md:top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-offer-foreground sm:right-3'
      >
        <X className='h-5 w-5' aria-hidden='true' />
      </button>
    </aside>
  );
}

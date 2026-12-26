'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import styles from './header.module.css';

const links = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header id='site-header' className={styles.header}>
      <Link href='/' className={styles.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src='/logo-mark.svg' alt='' className={styles.dock} />
        <span className={styles.name}>Cake Paradise</span>
      </Link>

      <nav className={cn(styles.nav, 'hidden items-center gap-8 md:flex')}>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className='text-[13px] font-medium text-foreground underline-offset-4 hover:underline'
          >
            {label}
          </Link>
        ))}
      </nav>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type='button'
            aria-label='Open menu'
            className={cn(
              styles.burger,
              '-mr-3 grid h-11 w-11 cursor-pointer place-items-center md:hidden'
            )}
          >
            <span className='h-3 w-5 border-y-2 border-foreground' />
          </button>
        </PopoverTrigger>
        <PopoverContent className='w-48 p-2' align='end'>
          <nav className='flex flex-col space-y-1'>
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className='flex items-center rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted'
              >
                {label}
              </Link>
            ))}
          </nav>
        </PopoverContent>
      </Popover>
    </header>
  );
}

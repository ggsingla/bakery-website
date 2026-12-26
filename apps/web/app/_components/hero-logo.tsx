'use client';

import { useEffect, useRef } from 'react';
import styles from './hero.module.css';

export function HeroLogo() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mark = ref.current;
    const logo = mark?.querySelector('img');
    const header = document.getElementById('site-header');
    const hero = document.querySelector<HTMLElement>('[data-home-hero]');
    const perch = hero?.querySelector<HTMLElement>('[data-perch]');
    if (!mark || !logo || !header || !hero || !perch) return;

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let start = 0;
    let end = 0;
    let small = 1;

    const move = () => {
      const scrolled = -hero.getBoundingClientRect().top;
      const raw = Math.min(1, Math.max(0, scrolled / (start - end)));
      const p = still.matches ? Math.floor(raw) : raw * raw * (3 - 2 * raw);
      const docked = p === 1;
      header.style.setProperty('--p', String(p));
      header.toggleAttribute('data-docked', docked);
      logo.style.transform = `scale(${1 + (small - 1) * p})`;
      mark.style.visibility = docked ? 'hidden' : 'visible';
    };

    const place = () => {
      const box = perch.getBoundingClientRect();
      const floating = !still.matches;
      start = box.top - hero.getBoundingClientRect().top;
      end = floating
        ? parseFloat(getComputedStyle(mark).top)
        : header.offsetHeight;
      small = header.querySelector('img')!.offsetWidth / box.width;
      mark.style.display = floating ? 'block' : 'none';
      mark.style.height = `${box.height}px`;
      mark.style.marginTop = `${start}px`;
      mark.style.marginBottom = `${-start - box.height}px`;
      perch.style.visibility = floating ? 'hidden' : 'visible';
      move();
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(hero);
    observer.observe(perch.parentElement!);
    observer.observe(document.body);
    addEventListener('scroll', move, { passive: true });
    still.addEventListener('change', place);
    return () => {
      observer.disconnect();
      removeEventListener('scroll', move);
      still.removeEventListener('change', place);
      header.style.removeProperty('--p');
      header.removeAttribute('data-docked');
    };
  }, []);

  return (
    <div ref={ref} className={styles.mark} aria-hidden='true'>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src='/logo-mark.svg' alt='' />
    </div>
  );
}

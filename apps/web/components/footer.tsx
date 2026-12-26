import Link from 'next/link';
import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { CompanyInfo } from '@/lib/types';

const MAPS_URL = 'https://maps.google.com/?cid=2205980270028813831';

interface FooterProps {
  companyInfo: CompanyInfo;
}

const Footer = ({ companyInfo }: FooterProps) => {
  return (
    <footer className='border-t border-border py-12 px-4 sm:px-6 lg:px-8'>
      <div className='container mx-auto max-w-7xl'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          <div>
            <h3 className='font-serif text-xl font-bold mb-4'>
              {companyInfo.name}
            </h3>
            <p className='text-sm text-muted-foreground'>
              Handcrafted baked goods made with love and premium ingredients.
            </p>
          </div>
          <div>
            <h4 className='font-semibold mb-4'>Quick Links</h4>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link
                  href='/products'
                  className='text-muted-foreground hover:text-foreground transition-colors'
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  href='/contact'
                  className='text-muted-foreground hover:text-foreground transition-colors'
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className='font-semibold mb-4'>Contact</h4>
            <p className='text-sm text-muted-foreground'>
              Email:{' '}
              <a
                href={`mailto:${companyInfo.email}`}
                className='underline-offset-4 transition-colors hover:text-foreground hover:underline'
              >
                {companyInfo.email}
              </a>
            </p>
            <p className='text-sm text-muted-foreground'>
              Phone:{' '}
              <a
                href={`tel:${companyInfo.phone.replace(/[^\d+]/g, '')}`}
                className='underline-offset-4 transition-colors hover:text-foreground hover:underline'
              >
                {companyInfo.phone}
              </a>
            </p>
            {companyInfo.address && (
              <a
                href={MAPS_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='group mt-4 flex max-w-sm items-start gap-3 rounded-lg border border-border p-3 text-sm transition-colors hover:border-primary/50 hover:bg-primary/5'
              >
                <MapPin
                  className='mt-0.5 size-4 shrink-0 text-primary'
                  aria-hidden='true'
                />
                <span>
                  <span className='block text-muted-foreground transition-colors group-hover:text-foreground'>
                    {companyInfo.address.replace(/,\s*$/, '')}
                    {companyInfo.city && `, ${companyInfo.city}`}
                    {companyInfo.state && `, ${companyInfo.state}`}
                    {companyInfo.zip && ` ${companyInfo.zip}`}
                  </span>
                  <span className='mt-1 inline-flex items-center gap-1 font-medium text-primary'>
                    Open in Google Maps
                    <ArrowUpRight
                      className='size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
                      aria-hidden='true'
                    />
                  </span>
                </span>
              </a>
            )}
          </div>
        </div>
        <div className='mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground'>
          <p>
            &copy; {new Date().getFullYear()} {companyInfo.name}. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

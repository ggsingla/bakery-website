import Link from 'next/link';
import type { Product } from '@/lib/types';
import { urlFor } from '@/lib/sanity/image';
import { whatsappLink } from '@/lib/whatsapp';
import { PhotoWall, type WallCake } from './photo-wall';
import styles from './hero.module.css';

interface HeroProps {
  products: Product[];
  phone: string;
}

const LANES = [
  [
    ['two-tier-pink-rainbow-birthday-cake', 'Two-tier rainbow'],
    ['classic-black-forest-birthday-cake', 'Black Forest'],
    ['rainbow-mirror-glaze-birthday-cake', 'Rainbow mirror'],
    ['romantic-white-cake-with-pink-ribbons-and-hearts', 'Pink ribbons'],
    ['dark-chocolate-truffles-with-white-drizzle', 'Dark truffles'],
    [
      'fresh-fruit-lavender-cake-with-white-chocolate-drip',
      'Lavender and fruit',
    ],
  ],
  [
    [
      'rainbow-striped-birthday-cake-with-multicolored-rosettes',
      'Rainbow stripes',
    ],
    ['luxury-birthday-cake-with-gold-accents', 'Gold accents'],
    ['elegant-white-birthday-cake-with-red-roses', 'Red roses'],
    ['layered-jar-cake-with-caramel-drizzle', 'Jar cake'],
    ['anniversary-cake-with-red-hearts-and-figurines', 'Red hearts'],
  ],
];
const SOLD_EACH = 'dark-chocolate-truffles-with-white-drizzle';

const Hero = ({ products, phone }: HeroProps) => {
  const bySlug = new Map(products.map(p => [p.slug.current, p]));
  const lanes = LANES.map(lane =>
    lane.flatMap(([slug, name]): WallCake[] => {
      const product = bySlug.get(slug);
      if (!product?.mainImage) return [];
      const price = `₹${product.price.toLocaleString('en-IN')}`;
      return [
        {
          href: `/products/${slug}`,
          name,
          price: slug === SOLD_EACH ? `${price} each` : `from ${price}`,
          image: urlFor(product.mainImage)
            .width(680)
            .height(680)
            .auto('format')
            .url(),
        },
      ];
    })
  ).filter(lane => lane.length > 0);

  return (
    <section data-home-hero className={styles.hero}>
      <div className={styles.left}>
        <div className={styles.say}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-perch
            src='/logo-mark.svg'
            alt=''
            className={styles.perch}
          />
          <h1>
            <span>Pick a cake.</span> <span>We’ll bake it.</span>
          </h1>
          <p>Eggless cakes, made to order at our home bakery in Samana.</p>
          <div className={styles.actions}>
            <Link href='/products' className={styles.primary}>
              See our cakes
            </Link>
            <a
              href={whatsappLink(phone, 'Hi! I would like to order a cake.')}
              target='_blank'
              rel='noopener noreferrer'
            >
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
      <PhotoWall lanes={lanes} />
    </section>
  );
};

export default Hero;

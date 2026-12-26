import { CheckmarkCircleIcon, CloseCircleIcon } from '@sanity/icons';
import { defineType, defineField, getPublishedId } from 'sanity';

const isExpired = (expiresAt: string) => new Date(expiresAt) <= new Date();

const formatDate = (date: string) =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export default defineType({
  name: 'offer',
  title: 'Offer',
  type: 'document',
  description:
    'Shown at the top of every page until it expires. Unpublish to hide it early.',
  fields: [
    defineField({
      name: 'text',
      title: 'Offer Text',
      type: 'string',
      description: 'For example: 20% off all birthday cakes this week',
      validation: rule => [
        rule.required(),
        rule.max(90).warning('Keep it under 90 characters to fit on phones'),
      ],
    }),
    defineField({
      name: 'linkText',
      title: 'Button Text',
      type: 'string',
      initialValue: 'Order on WhatsApp',
      validation: rule => rule.max(30),
    }),
    defineField({
      name: 'whatsappMessage',
      title: 'WhatsApp Message',
      type: 'text',
      rows: 3,
      description:
        'Pre-filled message the customer sends. It goes to the phone number in Company Info.',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'expiresAt',
      title: 'Expires At',
      type: 'datetime',
      description: 'The banner counts down to this time, then disappears.',
      validation: rule => [
        rule.required(),
        rule
          .custom(
            value =>
              !value ||
              !isExpired(value) ||
              'This offer has expired and is not shown on the website'
          )
          .warning(),
        rule.custom(async (value, { document, getClient }) => {
          if (!value || !document || isExpired(value)) return true;
          const other = await getClient({ apiVersion: '2025-02-19' }).fetch<
            string | null
          >(
            `*[_type == "offer" && _id != $id && expiresAt > $now][0].text`,
            { id: getPublishedId(document._id), now: new Date().toISOString() },
            { perspective: 'published', useCdn: false }
          );
          return (
            !other ||
            `Only one offer can run at a time. Unpublish "${other}" or wait for it to expire.`
          );
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: 'Expiry, latest first',
      name: 'expiresAtDesc',
      by: [{ field: 'expiresAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { text: 'text', expiresAt: 'expiresAt' },
    prepare: ({ text, expiresAt }) => {
      const title = text || 'Untitled offer';
      if (!expiresAt) return { title, subtitle: 'No expiry date set' };
      return isExpired(expiresAt)
        ? {
            title: `[EXPIRED] ${title}`,
            subtitle: `Expired on ${formatDate(expiresAt)}`,
            media: CloseCircleIcon,
          }
        : {
            title,
            subtitle: `Expires on ${formatDate(expiresAt)}`,
            media: CheckmarkCircleIcon,
          };
    },
  },
});

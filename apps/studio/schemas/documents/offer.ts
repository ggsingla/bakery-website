import { CheckmarkCircleIcon, ClockIcon, CloseCircleIcon } from '@sanity/icons';
import { defineType, defineField, getPublishedId } from 'sanity';

const TIME_ZONE = 'Asia/Kolkata';

const indianTime = {
  displayTimeZone: TIME_ZONE,
  allowTimeZoneSwitch: false,
  dateFormat: 'DD MMM YYYY',
  timeFormat: 'hh:mm A',
};

const isExpired = (expiresAt: string) => new Date(expiresAt) <= new Date();

const formatDate = (date: string) =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: TIME_ZONE,
  });

export default defineType({
  name: 'offer',
  title: 'Offer',
  type: 'document',
  description:
    'Shown at the top of every page from its start date until it expires. Unpublish to hide it early.',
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
      name: 'startsAt',
      title: 'Starts At (Indian time)',
      type: 'datetime',
      options: indianTime,
      description: 'The banner stays hidden until this time.',
      initialValue: () => new Date().toISOString(),
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'expiresAt',
      title: 'Expires At (Indian time)',
      type: 'datetime',
      options: indianTime,
      description: 'The banner counts down to this time, then disappears.',
      validation: rule => [
        rule.required(),
        rule
          .min(rule.valueOfField('startsAt'))
          .error('The offer must expire after it starts'),
        rule
          .custom(
            value =>
              !value ||
              !isExpired(value) ||
              'This offer has expired and is not shown on the website'
          )
          .warning(),
        rule.custom(async (value, { document, getClient }) => {
          const startsAt = document?.startsAt as string | undefined;
          if (!value || !document || !startsAt || isExpired(value)) return true;
          const other = await getClient({ apiVersion: '2025-02-19' }).fetch<
            string | null
          >(
            `*[_type == "offer" && _id != $id && startsAt < $expiresAt && expiresAt > $startsAt && expiresAt > $now][0].text`,
            {
              id: getPublishedId(document._id),
              startsAt,
              expiresAt: value,
              now: new Date().toISOString(),
            },
            { perspective: 'published', useCdn: false }
          );
          return (
            !other ||
            `These dates overlap with "${other}". Only one offer can run at a time, so change the dates or unpublish that one.`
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
    select: { text: 'text', startsAt: 'startsAt', expiresAt: 'expiresAt' },
    prepare: ({ text, startsAt, expiresAt }) => {
      const title = text || 'Untitled offer';
      if (!startsAt || !expiresAt) {
        return { title, subtitle: 'Start or expiry date missing' };
      }
      if (isExpired(expiresAt)) {
        return {
          title: `[EXPIRED] ${title}`,
          subtitle: `Expired on ${formatDate(expiresAt)}`,
          media: CloseCircleIcon,
        };
      }
      if (new Date(startsAt) > new Date()) {
        return {
          title: `[SCHEDULED] ${title}`,
          subtitle: `Starts on ${formatDate(startsAt)}`,
          media: ClockIcon,
        };
      }
      return {
        title,
        subtitle: `Expires on ${formatDate(expiresAt)}`,
        media: CheckmarkCircleIcon,
      };
    },
  },
});

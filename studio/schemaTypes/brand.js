import { defineField, defineType } from 'sanity';

export const brand = defineType({
  name: 'brand',
  title: 'Partner Brand',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Brand name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'categories',
      title: 'Show in catalogue sections',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'LV Switchgear', value: 'lvswitchgear' },
          { title: 'Enclosures', value: 'enclosures' },
          { title: 'Automation & Control', value: 'automationcontrol' },
        ],
      },
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'detail',
      title: 'Short description',
      type: 'string',
      initialValue: 'Authorised product and solution support',
    }),
    defineField({
      name: 'logo',
      title: 'Brand logo',
      type: 'image',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      initialValue: 1,
    }),
  ],
  preview: {
    select: {
      title: 'name',
      media: 'logo',
    },
  },
});

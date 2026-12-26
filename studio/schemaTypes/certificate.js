import { defineField, defineType } from 'sanity';

export const certificate = defineType({
  name: 'certificate',
  title: 'Partner Certificate',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Certificate title',
      type: 'string',
      initialValue: 'nVent HOFFMAN Certified Business Partner',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'issuer',
      title: 'Brand / Issuer',
      type: 'string',
      initialValue: 'nVent HOFFMAN',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'validity',
      title: 'Validity period',
      type: 'string',
      placeholder: '15.05.2026 – 14.05.2027',
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'string',
      initialValue: 'Chennai – INDIA',
    }),
    defineField({
      name: 'image',
      title: 'Certificate image (upright PNG/JPG)',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'pdfFile',
      title: 'Downloadable certificate PDF',
      type: 'file',
      options: { accept: '.pdf' },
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
      title: 'title',
      subtitle: 'validity',
      media: 'image',
    },
  },
});

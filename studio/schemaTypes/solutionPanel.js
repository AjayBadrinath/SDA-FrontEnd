import { defineField, defineType } from 'sanity';

export const solutionPanel = defineType({
  name: 'solutionPanel',
  title: 'Solution Panel',
  type: 'document',
  fields: [
    defineField({
      name: 'panelType',
      title: 'Panel page',
      type: 'string',
      options: {
        list: [
          { title: 'Control Panels', value: 'controlpanel' },
          { title: 'Drive Panels', value: 'drivepanel' },
          { title: 'LV Panels', value: 'lvpanel' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Optional description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'image',
      title: 'Panel photo',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'panelType',
      media: 'image',
    },
  },
});

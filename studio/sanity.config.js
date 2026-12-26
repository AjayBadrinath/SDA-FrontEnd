import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';
import { AiBlogWriterTool } from './components/AiBlogWriterTool';

export default defineConfig({
  name: 'default',
  title: 'Smart Drives Automation CMS',
  projectId: 'lyp82evs',
  dataset: 'production',
  plugins: [structureTool(), visionTool()],
  tools: (prev) => [
    ...prev,
    {
      name: 'ai-blog-writer',
      title: 'AI Blog Writer',
      component: AiBlogWriterTool,
    },
  ],
  schema: {
    types: schemaTypes,
  },
});

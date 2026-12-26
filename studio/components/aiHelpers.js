export const BLOG_API_URL = 'https://sdrives.co.in/api/generate-blog';
export const IMAGE_API_URL = 'https://sdrives.co.in/api/generate-image';

export function makeKey(prefix, index) {
  return `${prefix}-${index}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sectionsToPortableText(sections) {
  const blocks = [];
  (sections || []).forEach((section, sIdx) => {
    if (section.heading && String(section.heading).trim()) {
      blocks.push({
        _type: 'block',
        _key: makeKey('h', sIdx),
        style: 'h2',
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: makeKey('hs', sIdx),
            text: String(section.heading).trim(),
            marks: [],
          },
        ],
      });
    }
    (section.paragraphs || []).forEach((para, pIdx) => {
      if (!String(para || '').trim()) return;
      blocks.push({
        _type: 'block',
        _key: makeKey(`p${sIdx}`, pIdx),
        style: 'normal',
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: makeKey(`ps${sIdx}`, pIdx),
            text: String(para).trim(),
            marks: [],
          },
        ],
      });
    });
    (section.bullets || []).forEach((bullet, bIdx) => {
      if (!String(bullet || '').trim()) return;
      blocks.push({
        _type: 'block',
        _key: makeKey(`b${sIdx}`, bIdx),
        style: 'normal',
        listItem: 'bullet',
        level: 1,
        markDefs: [],
        children: [
          {
            _type: 'span',
            _key: makeKey(`bs${sIdx}`, bIdx),
            text: String(bullet).trim(),
            marks: [],
          },
        ],
      });
    });
  });
  return blocks;
}

export function portableTextToPlainText(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .filter((block) => block?._type === 'block' && Array.isArray(block.children))
    .map((block) => {
      const text = block.children.map((child) => child.text || '').join('');
      if (block.style === 'h2' || block.style === 'h3') return `## ${text}`;
      if (block.listItem === 'bullet') return `- ${text}`;
      return text;
    })
    .filter((line) => line.trim())
    .join('\n\n');
}

export function base64ToBlob(base64, mimeType = 'image/png') {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function uploadCoverImageToSanity(client, { imageBase64, mimeType = 'image/png', filename, alt }) {
  const ext = mimeType.includes('jpeg') || mimeType.includes('jpg') ? 'jpg' : mimeType.includes('webp') ? 'webp' : 'png';
  const safeName = `${String(filename || 'ai-cover').replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}.${ext}`;
  const blob = base64ToBlob(imageBase64, mimeType);
  const asset = await client.assets.upload('image', blob, {
    filename: safeName,
    contentType: mimeType,
  });
  return {
    _type: 'image',
    asset: {
      _type: 'reference',
      _ref: asset._id,
    },
    alt: alt || 'Blog cover image',
  };
}

import React, { useState } from 'react';
import { useClient } from 'sanity';
import {
  BLOG_API_URL,
  IMAGE_API_URL,
  sectionsToPortableText,
  uploadCoverImageToSanity,
} from './aiHelpers';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected PDF file.'));
    reader.readAsDataURL(file);
  });
}

const cardStyle = {
  background: '#13161c',
  border: '1px solid #2a303c',
  borderRadius: '12px',
  padding: '20px',
  marginBottom: '16px',
};

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: '#94a3b8',
  marginBottom: '8px',
};

const btnPrimary = {
  padding: '10px 18px',
  borderRadius: '8px',
  border: 0,
  background: '#0f766e',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
};

const btnSecondary = {
  padding: '8px 14px',
  borderRadius: '8px',
  border: '1px solid #334155',
  background: '#1e2430',
  color: '#e2e8f0',
  fontWeight: 600,
  fontSize: '13px',
  cursor: 'pointer',
};

export function AiBlogWriterTool() {
  const client = useClient({ apiVersion: '2024-07-01' });

  const [topic, setTopic] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [autoImage, setAutoImage] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatingImg, setGeneratingImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
  const [imagePrompt, setImagePrompt] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [savedDocId, setSavedDocId] = useState('');
  const [copiedField, setCopiedField] = useState('');

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (file && file.size > 3 * 1024 * 1024) {
      setError('Please pick a PDF smaller than 3 MB.');
      setPdfFile(null);
      return;
    }
    setError('');
    setPdfFile(file);
  };

  const generateCoverImage = async ({ promptText, titleText, categoryText }) => {
    setGeneratingImg(true);
    try {
      const response = await fetch(IMAGE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          title: titleText,
          category: categoryText,
          aspectRatio: '16:9',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate cover image.');
      }
      setCoverImage(data);
    } catch (err) {
      setError(err.message || 'Cover image generation failed.');
    } finally {
      setGeneratingImg(false);
    }
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    setError('');
    setSavedDocId('');
    setCoverImage(null);

    if (!topic.trim() && !pdfFile) {
      setError('Enter a blog topic/notes or upload a vendor PDF brochure first.');
      return;
    }

    try {
      setGenerating(true);
      let pdfBase64 = '';
      if (pdfFile) {
        pdfBase64 = await fileToBase64(pdfFile);
      }

      const response = await fetch(BLOG_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'full',
          topic: topic.trim(),
          pdfBase64,
          pdfName: pdfFile?.name || '',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate blog draft.');
      }
      setDraft(data);
      const nextImgPrompt = data.imagePrompt || `Modern industrial automation scene illustrating ${data.title}`;
      setImagePrompt(nextImgPrompt);

      if (autoImage) {
        await generateCoverImage({
          promptText: nextImgPrompt,
          titleText: data.title,
          categoryText: data.category,
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to generate blog draft.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToSanity = async () => {
    if (!draft) return;
    setError('');
    setSaving(true);
    try {
      const baseId = `ai-post-${Date.now()}`;
      let mainImageField;
      if (coverImage?.imageBase64) {
        mainImageField = await uploadCoverImageToSanity(client, {
          imageBase64: coverImage.imageBase64,
          mimeType: coverImage.mimeType,
          filename: draft.slug || baseId,
          alt: coverImage.alt || draft.title,
        });
      }

      const doc = {
        _id: `drafts.${baseId}`,
        _type: 'post',
        title: draft.title,
        slug: { _type: 'slug', current: draft.slug || baseId },
        category: draft.category || 'Insights',
        excerpt: draft.excerpt || '',
        publishedAt: new Date().toISOString(),
        ...(mainImageField ? { mainImage: mainImageField } : {}),
        body: sectionsToPortableText(draft.sections),
      };
      await client.create(doc);
      setSavedDocId(baseId);
    } catch (err) {
      setError(err.message || 'Could not save draft into Sanity.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '28px 20px 60px', color: '#e2e8f0' }}>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ color: '#2dd4bf', fontSize: '12px', fontWeight: 800, letterSpacing: '0.1em' }}>
          SDA CONTENT AGENT · GEMINI AI + IMAGE STUDIO
        </div>
        <h1 style={{ margin: '6px 0 6px', fontSize: '26px', color: '#ffffff' }}>
          AI Blog, Cover Image &amp; LinkedIn Writer
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: 1.55 }}>
          Type a topic or upload a vendor product PDF (nVent, Schneider, Siemens, ABB, Rockwell, Mitsubishi). AI drafts
          a structured Sanity Blog Post, generates a 16:9 cover image, and prepares your LinkedIn + WhatsApp posts.
        </p>
      </div>

      <form onSubmit={handleGenerate} style={cardStyle}>
        <label htmlFor="ai-blog-topic" style={labelStyle}>
          1. Topic, Product Highlights, or Notes
        </label>
        <textarea
          id="ai-blog-topic"
          rows={4}
          placeholder="Example: Write a practical guide for Chennai food & beverage plants on why IP66 stainless steel nVent HOFFMAN enclosures prevent VFD failures during washdowns..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #334155',
            background: '#0b0e14',
            color: '#f8fafc',
            fontSize: '14px',
            lineHeight: 1.5,
            boxSizing: 'border-box',
          }}
        />

        <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <label htmlFor="ai-blog-pdf" style={labelStyle}>
              2. Optional: Attach Vendor Brochure PDF (under 3 MB)
            </label>
            <input
              id="ai-blog-pdf"
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              style={{ color: '#cbd5e1', fontSize: '13px' }}
            />
            {pdfFile && (
              <div style={{ marginTop: '6px', fontSize: '12px', color: '#5eead4' }}>
                Attached: {pdfFile.name} ({Math.round(pdfFile.size / 1024)} KB)
              </div>
            )}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoImage}
              onChange={(e) => setAutoImage(e.target.checked)}
            />
            Auto-generate 16:9 Cover Image
          </label>
        </div>

        {error && (
          <div style={{ marginTop: '14px', padding: '10px 12px', borderRadius: '8px', background: '#3b151a', color: '#fecaca', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="submit" style={{ ...btnPrimary, opacity: generating || generatingImg ? 0.7 : 1 }} disabled={generating || generatingImg}>
            {generating
              ? 'Drafting Article with Gemini…'
              : generatingImg
              ? 'Generating Cover Image…'
              : 'Generate Blog + Cover Image ✨'}
          </button>
          <button
            type="button"
            style={btnSecondary}
            onClick={() => {
              setTopic(
                'How to prevent VFD overheating in Chennai factories (40°C ambient) using nVent HOFFMAN enclosures, filter fans, and Schneider/ABB drives.'
              );
              setError('');
            }}
          >
            Try Sample Topic
          </button>
        </div>
      </form>

      {draft && (
        <>
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <span style={{ ...labelStyle, marginBottom: 0 }}>AI Cover Image (16:9)</span>
              <button
                type="button"
                style={{ ...btnSecondary, opacity: generatingImg ? 0.7 : 1 }}
                disabled={generatingImg}
                onClick={() =>
                  generateCoverImage({
                    promptText: imagePrompt,
                    titleText: draft.title,
                    categoryText: draft.category,
                  })
                }
              >
                {generatingImg ? 'Generating Image…' : coverImage ? 'Regenerate Cover Image' : 'Generate Cover Image'}
              </button>
            </div>

            <input
              type="text"
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder="Describe the cover visual..."
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                background: '#0b0e14',
                color: '#f8fafc',
                fontSize: '13px',
                marginBottom: '12px',
                boxSizing: 'border-box',
              }}
            />

            {coverImage?.imageBase64 ? (
              <img
                src={`data:${coverImage.mimeType || 'image/png'};base64,${coverImage.imageBase64}`}
                alt={coverImage.alt || draft.title}
                style={{
                  width: '100%',
                  maxHeight: '360px',
                  objectFit: 'cover',
                  borderRadius: '10px',
                  border: '1px solid #2a303c',
                  display: 'block',
                }}
              />
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', borderRadius: '10px', border: '1px dashed #334155', color: '#64748b', fontSize: '13px' }}>
                {generatingImg
                  ? 'Creating a custom industrial cover image with Gemini…'
                  : 'Click "Generate Cover Image" above to create a 16:9 cover image (will be uploaded automatically with your draft).'}
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div>
                <div style={{ color: '#2dd4bf', fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em' }}>
                  {draft.category} · /{draft.slug}
                </div>
                <h2 style={{ margin: '4px 0 0', fontSize: '20px', color: '#ffffff' }}>{draft.title}</h2>
              </div>
              <button
                type="button"
                style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}
                disabled={saving || Boolean(savedDocId)}
                onClick={handleSaveToSanity}
              >
                {savedDocId
                  ? 'Saved as Draft ✓'
                  : saving
                  ? coverImage
                    ? 'Uploading Cover & Saving Draft…'
                    : 'Saving Draft…'
                  : 'Create Draft in Sanity →'}
              </button>
            </div>

            {savedDocId && (
              <div style={{ marginBottom: '14px', padding: '12px', borderRadius: '8px', background: '#0c2d2a', border: '1px solid #0f766e', color: '#99f6e4', fontSize: '13px' }}>
                Draft saved{coverImage ? ' with Cover Image' : ''}! Open{' '}
                <a
                  href={`/structure/post;${savedDocId}`}
                  style={{ color: '#5eead4', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Open Draft in Editor →
                </a>{' '}
                to refine with the inline AI Writing Coach and click <strong>Publish</strong>.
              </div>
            )}

            <p style={{ margin: '0 0 16px', color: '#cbd5e1', fontSize: '14px', fontStyle: 'italic' }}>
              {draft.excerpt}
            </p>

            <div style={{ borderTop: '1px solid #262c38', paddingTop: '14px', display: 'grid', gap: '12px' }}>
              {(draft.sections || []).map((sec, i) => (
                <div key={i}>
                  {sec.heading && (
                    <h3 style={{ margin: '0 0 6px', fontSize: '16px', color: '#ffffff' }}>{sec.heading}</h3>
                  )}
                  {(sec.paragraphs || []).map((p, j) => (
                    <p key={j} style={{ margin: '0 0 8px', color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6 }}>
                      {p}
                    </p>
                  ))}
                  {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                    <ul style={{ margin: '4px 0 8px 18px', color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6 }}>
                      {sec.bullets.map((b, k) => (
                        <li key={k}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ ...labelStyle, marginBottom: 0 }}>LinkedIn Post</span>
                <button
                  type="button"
                  style={btnSecondary}
                  onClick={() => handleCopy('linkedin', draft.linkedinPost)}
                >
                  {copiedField === 'linkedin' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '13px', lineHeight: 1.55, color: '#e2e8f0' }}>
                {draft.linkedinPost}
              </pre>
            </div>

            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ ...labelStyle, marginBottom: 0 }}>WhatsApp Broadcast</span>
                <button
                  type="button"
                  style={btnSecondary}
                  onClick={() => handleCopy('whatsapp', draft.whatsappBlurb)}
                >
                  {copiedField === 'whatsapp' ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '13px', lineHeight: 1.55, color: '#e2e8f0' }}>
                {draft.whatsappBlurb}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

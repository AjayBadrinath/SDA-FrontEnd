import React, { useState } from 'react';
import { useClient } from 'sanity';

const API_URL = 'https://sdrives.co.in/api/generate-blog';

function makeKey(prefix, index) {
  return `${prefix}-${index}-${Math.random().toString(36).slice(2, 7)}`;
}

function sectionsToPortableText(sections) {
  const blocks = [];
  (sections || []).forEach((section, sIdx) => {
    if (section.heading && String(section.heading).trim()) {
      blocks.push({
        _type: 'block',
        _key: makeKey('h', sIdx),
        style: 'h2',
        markDefs: [],
        children: [{ _type: 'span', _key: makeKey('hs', sIdx), text: String(section.heading).trim(), marks: [] }],
      });
    }
    (section.paragraphs || []).forEach((para, pIdx) => {
      if (!String(para || '').trim()) return;
      blocks.push({
        _type: 'block',
        _key: makeKey(`p${sIdx}`, pIdx),
        style: 'normal',
        markDefs: [],
        children: [{ _type: 'span', _key: makeKey(`ps${sIdx}`, pIdx), text: String(para).trim(), marks: [] }],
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
        children: [{ _type: 'span', _key: makeKey(`bs${sIdx}`, bIdx), text: String(bullet).trim(), marks: [] }],
      });
    });
  });
  return blocks;
}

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
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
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

  const handleGenerate = async (event) => {
    event.preventDefault();
    setError('');
    setSavedDocId('');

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

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
      const doc = {
        _id: `drafts.${baseId}`,
        _type: 'post',
        title: draft.title,
        slug: { _type: 'slug', current: draft.slug || baseId },
        category: draft.category || 'Insights',
        excerpt: draft.excerpt || '',
        publishedAt: new Date().toISOString(),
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
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '28px 20px 60px', color: '#e2e8f0' }}>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ color: '#2dd4bf', fontSize: '12px', fontWeight: 800, letterSpacing: '0.1em' }}>
          SDA CONTENT AGENT · GEMINI AI
        </div>
        <h1 style={{ margin: '6px 0 6px', fontSize: '26px', color: '#ffffff' }}>
          AI Blog, LinkedIn &amp; Brochure Writer
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', lineHeight: 1.55 }}>
          Type a topic or upload a vendor product PDF (nVent, Schneider, Siemens, ABB, Rockwell, Mitsubishi). AI drafts
          a structured Sanity Blog Post + LinkedIn post + WhatsApp broadcast ready to publish.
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

        <div style={{ marginTop: '14px' }}>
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

        {error && (
          <div style={{ marginTop: '14px', padding: '10px 12px', borderRadius: '8px', background: '#3b151a', color: '#fecaca', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="submit" style={{ ...btnPrimary, opacity: generating ? 0.7 : 1 }} disabled={generating}>
            {generating ? 'Generating Draft with Gemini…' : 'Generate Blog + LinkedIn Draft ✨'}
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
                {savedDocId ? 'Saved as Draft ✓' : saving ? 'Saving Draft…' : 'Create Draft in Sanity →'}
              </button>
            </div>

            {savedDocId && (
              <div style={{ marginBottom: '14px', padding: '12px', borderRadius: '8px', background: '#0c2d2a', border: '1px solid #0f766e', color: '#99f6e4', fontSize: '13px' }}>
                Draft saved! Open <strong>Structure → Blog Post</strong> (or click{' '}
                <a
                  href={`/structure/post;${savedDocId}`}
                  style={{ color: '#5eead4', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Open Draft in Editor →
                </a>
                ) to add a Cover Image and click <strong>Publish</strong> (which will also email your newsletter subscribers).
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

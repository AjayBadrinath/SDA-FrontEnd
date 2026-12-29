import React, { useState } from 'react';
import { useClient, useFormValue } from 'sanity';
import {
  BLOG_API_URL,
  IMAGE_API_URL,
  makeKey,
  portableTextToPlainText,
  sectionsToPortableText,
  uploadCoverImageToSanity,
} from './aiHelpers';

const boxStyle = {
  background: '#11161f',
  border: '1px solid #263244',
  borderRadius: '10px',
  padding: '14px 16px',
  marginBottom: '14px',
  color: '#e2e8f0',
};

const chipBtn = {
  padding: '7px 12px',
  borderRadius: '7px',
  border: '1px solid #334155',
  background: '#1c2432',
  color: '#e2e8f0',
  fontSize: '12px',
  fontWeight: 600,
  cursor: 'pointer',
};

const primaryBtn = {
  padding: '7px 14px',
  borderRadius: '7px',
  border: 0,
  background: '#0f766e',
  color: '#ffffff',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer',
};

export function PostAiAssistantInput() {
  const client = useClient({ apiVersion: '2024-07-01' });
  const docId = useFormValue(['_id']);
  const title = useFormValue(['title']) || '';
  const category = useFormValue(['category']) || '';
  const excerpt = useFormValue(['excerpt']) || '';
  const bodyValue = useFormValue(['body']);

  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [loadingAction, setLoadingAction] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [guideData, setGuideData] = useState(null);
  const [continueSections, setContinueSections] = useState(null);
  const [metaData, setMetaData] = useState(null);
  const [socialData, setSocialData] = useState(null);
  const [coverData, setCoverData] = useState(null);
  const [copied, setCopied] = useState('');

  const getDraftId = () => {
    const raw = String(docId || '');
    if (!raw) return '';
    return raw.startsWith('drafts.') ? raw : `drafts.${raw}`;
  };

  const appendBlocksToDraftBody = async (newBlocks, successMessage) => {
    if (!newBlocks.length) return;
    const draftId = getDraftId();
    if (!draftId) {
      setError('Type a character in the Title first so Sanity initializes the draft.');
      return;
    }
    setError('');
    await client.createIfNotExists({ _id: draftId, _type: 'post' });
    await client.patch(draftId).setIfMissing({ body: [] }).append('body', newBlocks).commit();
    setStatusMsg(successMessage);
  };

  const appendSectionsToBody = async (sections) => {
    const newBlocks = sectionsToPortableText(sections);
    if (!newBlocks.length) return;
    setLoadingAction('append-body');
    try {
      await appendBlocksToDraftBody(newBlocks, 'Inserted into Article content below ✓');
    } catch (err) {
      setError(err.message || 'Could not insert into article.');
    } finally {
      setLoadingAction('');
    }
  };

  const runAssist = async (action) => {
    setError('');
    setStatusMsg('');
    setLoadingAction(action);
    try {
      const bodyText = portableTextToPlainText(bodyValue);
      const response = await fetch(BLOG_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'assist',
          action,
          title: String(title),
          category: String(category),
          excerpt: String(excerpt),
          bodyText,
          instruction: instruction.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI Assistant could not complete that request.');
      }

      if (action === 'guide') {
        setGuideData(data);
        setContinueSections(null);
      } else if (action === 'continue') {
        setContinueSections(data.sections || []);
      } else if (action === 'metadata') {
        setMetaData(data);
        if (data.imagePrompt) setImagePrompt(data.imagePrompt);
      } else if (action === 'social') {
        setSocialData(data);
      }
    } catch (err) {
      setError(err.message || 'AI Assistant request failed.');
    } finally {
      setLoadingAction('');
    }
  };

  const handleApplyMetadata = async () => {
    if (!metaData) return;
    const draftId = getDraftId();
    if (!draftId) {
      setError('Type a character in the Title first so Sanity initializes the draft.');
      return;
    }
    setError('');
    setLoadingAction('apply-meta');
    try {
      await client.createIfNotExists({ _id: draftId, _type: 'post' });
      await client
        .patch(draftId)
        .set({
          title: metaData.title || title,
          slug: { _type: 'slug', current: metaData.slug || `post-${Date.now()}` },
          category: metaData.category || category || 'Insights',
          excerpt: metaData.excerpt || excerpt,
        })
        .commit();
      setStatusMsg('Updated Title, Slug, Category & Summary on this draft ✓');
    } catch (err) {
      setError(err.message || 'Could not apply metadata to draft.');
    } finally {
      setLoadingAction('');
    }
  };

  const handleGenerateCover = async () => {
    setError('');
    setStatusMsg('');
    setLoadingAction('image');
    try {
      const response = await fetch(IMAGE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt.trim() || instruction.trim(),
          title: String(title),
          category: String(category || 'Industrial Automation'),
          aspectRatio: '16:9',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate cover image.');
      }
      setCoverData(data);
    } catch (err) {
      setError(err.message || 'Cover image generation failed.');
    } finally {
      setLoadingAction('');
    }
  };

  const handleApplyCover = async () => {
    if (!coverData?.imageBase64) return;
    const draftId = getDraftId();
    if (!draftId) {
      setError('Type a character in the Title first so Sanity initializes the draft.');
      return;
    }
    setError('');
    setLoadingAction('apply-image');
    try {
      const mainImage = await uploadCoverImageToSanity(client, {
        imageBase64: coverData.imageBase64,
        mimeType: coverData.mimeType,
        filename: String(title || 'blog-cover').slice(0, 50),
        alt: coverData.alt || String(title || 'Blog cover image'),
      });
      await client.createIfNotExists({ _id: draftId, _type: 'post' });
      await client.patch(draftId).set({ mainImage }).commit();
      setStatusMsg('Uploaded & attached as Cover image above ✓');
    } catch (err) {
      setError(err.message || 'Could not upload cover image.');
    } finally {
      setLoadingAction('');
    }
  };

  const handleInsertImageIntoBody = async () => {
    if (!coverData?.imageBase64) return;
    setError('');
    setLoadingAction('insert-image');
    try {
      const uploaded = await uploadCoverImageToSanity(client, {
        imageBase64: coverData.imageBase64,
        mimeType: coverData.mimeType,
        filename: String(title || 'article-image').slice(0, 50),
        alt: coverData.alt || String(title || 'Article illustration'),
      });
      const imageBlock = {
        ...uploaded,
        _key: makeKey('img', Date.now()),
        caption: coverData.alt || '',
      };
      await appendBlocksToDraftBody(
        [imageBlock],
        'Inserted AI image into Article content below — drag it anywhere in your post ✓'
      );
    } catch (err) {
      setError(err.message || 'Could not insert image into article.');
    } finally {
      setLoadingAction('');
    }
  };

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div style={boxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ color: '#2dd4bf', fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em' }}>
              ✨ AI WRITING COACH &amp; IMAGE STUDIO
            </span>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Guide your writing, expand sections, auto-fill SEO summary, or generate a 16:9 cover image.
            </div>
          </div>
          <button type="button" style={open ? chipBtn : primaryBtn} onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide Assistant' : 'Open AI Coach ✨'}
          </button>
        </div>

        {open && (
          <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #232d3f' }}>
            <textarea
              rows={2}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Optional instruction (e.g. 'Add a section comparing IP54 vs IP66 for coastal Chennai plants' or 'Describe a cover image scene')"
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: '8px',
                border: '1px solid #334155',
                background: '#0b0e14',
                color: '#f8fafc',
                fontSize: '13px',
                boxSizing: 'border-box',
                marginBottom: '10px',
              }}
            />

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" style={primaryBtn} disabled={Boolean(loadingAction)} onClick={() => runAssist('guide')}>
                {loadingAction === 'guide' ? 'Reviewing Draft…' : 'Guide & Outline'}
              </button>
              <button type="button" style={chipBtn} disabled={Boolean(loadingAction)} onClick={() => runAssist('continue')}>
                {loadingAction === 'continue' ? 'Writing…' : 'Write Next Section'}
              </button>
              <button type="button" style={chipBtn} disabled={Boolean(loadingAction)} onClick={() => runAssist('metadata')}>
                {loadingAction === 'metadata' ? 'Generating SEO…' : 'Auto-Fill Title & Summary'}
              </button>
              <button type="button" style={chipBtn} disabled={Boolean(loadingAction)} onClick={handleGenerateCover}>
                {loadingAction === 'image' ? 'Generating Image…' : 'Generate Cover Image'}
              </button>
              <button type="button" style={chipBtn} disabled={Boolean(loadingAction)} onClick={() => runAssist('social')}>
                {loadingAction === 'social' ? 'Drafting Posts…' : 'LinkedIn & WhatsApp'}
              </button>
            </div>

            {error && (
              <div style={{ marginTop: '10px', padding: '8px 10px', borderRadius: '6px', background: '#3b151a', color: '#fecaca', fontSize: '12px' }}>
                {error}
              </div>
            )}

            {statusMsg && (
              <div style={{ marginTop: '10px', padding: '8px 10px', borderRadius: '6px', background: '#0c2d2a', color: '#99f6e4', fontSize: '12px' }}>
                {statusMsg}
              </div>
            )}

            {guideData && (
              <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#2dd4bf', marginBottom: '6px' }}>
                  EDITORIAL FEEDBACK
                </div>
                <p style={{ margin: '0 0 8px', fontSize: '13px', lineHeight: 1.5 }}>{guideData.summary}</p>
                {guideData.tips?.length > 0 && (
                  <ul style={{ margin: '0 0 10px 18px', fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
                    {guideData.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                )}
                {guideData.suggestedSections?.length > 0 && (
                  <div style={{ borderTop: '1px solid #1e293b', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>SUGGESTED NEXT SECTIONS</span>
                      <button
                        type="button"
                        style={primaryBtn}
                        onClick={() => appendSectionsToBody(guideData.suggestedSections)}
                      >
                        Insert All into Article ↓
                      </button>
                    </div>
                    {guideData.suggestedSections.map((sec, idx) => (
                      <div key={idx} style={{ marginBottom: '8px', padding: '8px 10px', borderRadius: '6px', background: '#131a26' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ fontSize: '13px', color: '#fff' }}>{sec.heading}</strong>
                          <button type="button" style={chipBtn} onClick={() => appendSectionsToBody([sec])}>
                            Insert ↓
                          </button>
                        </div>
                        {(sec.paragraphs || []).map((p, j) => (
                          <p key={j} style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#cbd5e1' }}>
                            {p}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {continueSections && continueSections.length > 0 && (
              <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#2dd4bf' }}>GENERATED NEXT SECTION</span>
                  <button type="button" style={primaryBtn} onClick={() => appendSectionsToBody(continueSections)}>
                    Append to Article ↓
                  </button>
                </div>
                {continueSections.map((sec, idx) => (
                  <div key={idx} style={{ marginBottom: '8px' }}>
                    {sec.heading && <div style={{ fontWeight: 700, fontSize: '14px', color: '#fff', marginBottom: '4px' }}>{sec.heading}</div>}
                    {(sec.paragraphs || []).map((p, j) => (
                      <p key={j} style={{ margin: '0 0 6px', fontSize: '13px', color: '#cbd5e1', lineHeight: 1.55 }}>
                        {p}
                      </p>
                    ))}
                    {sec.bullets?.length > 0 && (
                      <ul style={{ margin: '4px 0 0 18px', fontSize: '12.5px', color: '#cbd5e1' }}>
                        {sec.bullets.map((b, k) => (
                          <li key={k}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {metaData && (
              <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#2dd4bf' }}>SEO METADATA SUGGESTION</span>
                  <button
                    type="button"
                    style={primaryBtn}
                    disabled={loadingAction === 'apply-meta'}
                    onClick={handleApplyMetadata}
                  >
                    {loadingAction === 'apply-meta' ? 'Applying…' : 'Apply to Post Fields ↑'}
                  </button>
                </div>
                <div style={{ fontSize: '13px', color: '#fff', fontWeight: 700 }}>{metaData.title}</div>
                <div style={{ fontSize: '12px', color: '#5eead4', margin: '2px 0 6px' }}>
                  {metaData.category} · /{metaData.slug}
                </div>
                <div style={{ fontSize: '12.5px', color: '#cbd5e1' }}>{metaData.excerpt}</div>
              </div>
            )}

            {coverData?.imageBase64 && (
              <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#2dd4bf' }}>GENERATED COVER IMAGE (16:9)</span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" style={chipBtn} disabled={Boolean(loadingAction)} onClick={handleGenerateCover}>
                      Regenerate
                    </button>
                    <button
                      type="button"
                      style={chipBtn}
                      disabled={Boolean(loadingAction)}
                      onClick={handleInsertImageIntoBody}
                    >
                      {loadingAction === 'insert-image' ? 'Inserting…' : 'Insert into Article ↓'}
                    </button>
                    <button
                      type="button"
                      style={primaryBtn}
                      disabled={Boolean(loadingAction)}
                      onClick={handleApplyCover}
                    >
                      {loadingAction === 'apply-image' ? 'Uploading…' : 'Set as Cover Image ↑'}
                    </button>
                  </div>
                </div>
                <img
                  src={`data:${coverData.mimeType || 'image/png'};base64,${coverData.imageBase64}`}
                  alt={coverData.alt || 'Generated cover'}
                  style={{ width: '100%', maxHeight: '260px', objectFit: 'cover', borderRadius: '8px', display: 'block' }}
                />
              </div>
            )}

            {socialData && (
              <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                <div style={{ padding: '10px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#2dd4bf' }}>LINKEDIN POST</span>
                    <button type="button" style={chipBtn} onClick={() => handleCopy('li', socialData.linkedinPost)}>
                      {copied === 'li' ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '12px', color: '#cbd5e1' }}>
                    {socialData.linkedinPost}
                  </pre>
                </div>
                <div style={{ padding: '10px', borderRadius: '8px', background: '#0b0f17', border: '1px solid #243042' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#2dd4bf' }}>WHATSAPP BLURB</span>
                    <button type="button" style={chipBtn} onClick={() => handleCopy('wa', socialData.whatsappBlurb)}>
                      {copied === 'wa' ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '12px', color: '#cbd5e1' }}>
                    {socialData.whatsappBlurb}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

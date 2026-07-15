import { useState } from 'react';
import { blogRequest } from './blogApi';

const emptyPost = { title: '', category: 'Insights', excerpt: '', content: '# New post\n\nWrite your article here.' };

export default function BlogAdmin() {
  const [ownerKey, setOwnerKey] = useState(() => sessionStorage.getItem('sda-blog-owner-key') || '');
  const [post, setPost] = useState(emptyPost);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  function updatePost(event) {
    setPost((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function publish(event) {
    event.preventDefault();
    setMessage('');
    setSaving(true);
    try {
      const savedPost = await blogRequest('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-blog-admin-key': ownerKey },
        body: JSON.stringify(post),
      });
      sessionStorage.setItem('sda-blog-owner-key', ownerKey);
      setPost(emptyPost);
      setMessage(`Published “${savedPost.title}”.`);
    } catch (requestError) {
      setMessage(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="blog-admin-page">
      <section className="blog-admin-shell">
        <header>
          <p className="catalog-eyebrow">OWNER PUBLISHING</p>
          <h1>Publish an SDA insight</h1>
          <p>Write in Markdown. Your post is published immediately after saving.</p>
        </header>
        <form className="blog-editor" onSubmit={publish}>
          <label>Owner key<input type="password" value={ownerKey} onChange={(event) => setOwnerKey(event.target.value)} required autoComplete="current-password" /></label>
          <div className="blog-editor-row">
            <label>Title<input name="title" value={post.title} onChange={updatePost} required maxLength="140" /></label>
            <label>Category<input name="category" value={post.category} onChange={updatePost} maxLength="60" /></label>
          </div>
          <label>Short summary<input name="excerpt" value={post.excerpt} onChange={updatePost} maxLength="240" placeholder="A concise introduction shown on the blog page" /></label>
          <label>Article (Markdown)<textarea name="content" value={post.content} onChange={updatePost} required rows="18" /></label>
          <button type="submit" disabled={saving}>{saving ? 'Publishing…' : 'Publish post'}</button>
          {message && <p className="blog-admin-message">{message}</p>}
        </form>
      </section>
    </main>
  );
}

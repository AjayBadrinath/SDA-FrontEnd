import { SANITY_PROJECT_ID } from './sanityClient';

export default function BlogAdmin() {
  const studioUrl = import.meta.env.VITE_SANITY_STUDIO_URL;

  return (
    <main className="blog-admin-page">
      <section className="blog-admin-shell">
        <header>
          <p className="catalog-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Manage SDA content in Sanity Studio</h1>
          <p>
            Blogs, products, and partner brands are managed securely through Sanity Studio. Any changes you publish
            reflect on the live website immediately—no redeploy required.
          </p>
        </header>
        <div className="blog-editor">
          {studioUrl ? (
            <a className="blog-admin-cta" href={studioUrl} target="_blank" rel="noopener noreferrer">
              Open Sanity Studio →
            </a>
          ) : (
            <a
              className="blog-admin-cta"
              href={`https://www.sanity.io/manage/project/${SANITY_PROJECT_ID}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Sanity Project Dashboard →
            </a>
          )}
          <p className="blog-admin-message">
            Run <code>cd studio &amp;&amp; npx sanity deploy</code> to host your dedicated Studio URL, then set{' '}
            <code>VITE_SANITY_STUDIO_URL</code> in Vercel.
          </p>
        </div>
      </section>
    </main>
  );
}

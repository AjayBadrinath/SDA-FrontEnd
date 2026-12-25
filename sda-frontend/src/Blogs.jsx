import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchBlogPosts, urlFor } from './sanityClient';
import { Footer } from './Footer';

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

export default function Blogs() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchBlogPosts()
      .then((data) => {
        if (active) setPosts(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load blog posts.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <main className="blog-page">
        <header className="blog-hero">
          <p className="catalog-eyebrow">SDA INSIGHTS</p>
          <h1>Ideas for smarter industrial operations.</h1>
          <p>Practical updates on automation, electrical solutions and the work behind reliable industrial systems.</p>
        </header>
        {loading && <p className="blog-message">Loading articles…</p>}
        {error && <p className="blog-message">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <p className="blog-message">No posts yet. Please check back soon.</p>
        )}
        <section className="blog-grid" aria-label="Blog posts">
          {posts.map((post) => (
            <article className="blog-card" key={post._id || post.slug}>
              {post.mainImage && (
                <Link to={`/blogs/${post.slug}`} className="blog-card-image-wrap">
                  <img
                    className="blog-card-image"
                    src={urlFor(post.mainImage).width(700).height(420).fit('crop').auto('format').url()}
                    alt={post.mainImage.alt || post.title}
                  />
                </Link>
              )}
              <p className="blog-category">{post.category || 'Insights'}</p>
              <h2><Link to={`/blogs/${post.slug}`}>{post.title}</Link></h2>
              {post.excerpt && <p>{post.excerpt}</p>}
              <div className="blog-card-footer">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                <Link to={`/blogs/${post.slug}`}>Read article →</Link>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}

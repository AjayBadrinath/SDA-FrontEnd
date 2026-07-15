import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogRequest } from './blogApi';
import { Footer } from './Footer';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

export default function Blogs() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    blogRequest('/api/blogs').then(setPosts).catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <>
      <main className="blog-page">
        <header className="blog-hero">
          <p className="catalog-eyebrow">SDA INSIGHTS</p>
          <h1>Ideas for smarter industrial operations.</h1>
          <p>Practical updates on automation, electrical solutions and the work behind reliable industrial systems.</p>
        </header>
        {error && <p className="blog-message">{error}</p>}
        {!error && posts.length === 0 && <p className="blog-message">No posts yet. Please check back soon.</p>}
        <section className="blog-grid" aria-label="Blog posts">
          {posts.map((post) => (
            <article className="blog-card" key={post.slug}>
              <p className="blog-category">{post.category}</p>
              <h2><Link to={`/blogs/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.excerpt}</p>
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

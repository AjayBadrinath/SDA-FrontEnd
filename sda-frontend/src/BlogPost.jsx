import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PortableText } from '@portabletext/react';
import { fetchBlogPost, urlFor } from './sanityClient';
import { Footer } from './Footer';

const portableTextComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      return (
        <figure className="article-inline-figure">
          <img
            src={urlFor(value).width(900).auto('format').url()}
            alt={value.alt || ''}
          />
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      );
    },
  },
  marks: {
    link: ({ children, value }) => {
      const href = value?.href || '#';
      const isExternal = /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        >
          {children}
        </a>
      );
    },
  },
};

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchBlogPost(slug)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setError('Blog post not found.');
        } else {
          setPost(data);
          if (data.title) {
            document.title = `${data.title} | SDA Insights`;
          }
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load blog post.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <>
      <main className="article-page">
        <Link className="article-back" to="/blogs">← All insights</Link>
        {loading && <p className="blog-message">Loading article…</p>}
        {error && <p className="blog-message">{error}</p>}
        {!loading && post && (
          <article className="article-shell">
            <header>
              <p className="blog-category">{post.category || 'Insights'}</p>
              <h1>{post.title}</h1>
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>
                  {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.publishedAt))}
                </time>
              )}
            </header>
            {post.mainImage && (
              <img
                className="article-cover"
                src={urlFor(post.mainImage).width(1200).auto('format').url()}
                alt={post.mainImage.alt || post.title}
              />
            )}
            <div className="markdown-content">
              <PortableText value={post.body || []} components={portableTextComponents} />
            </div>
          </article>
        )}
      </main>
      <Footer />
    </>
  );
}

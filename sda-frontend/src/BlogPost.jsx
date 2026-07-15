import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { blogRequest } from './blogApi';
import { Footer } from './Footer';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    blogRequest(`/api/blogs/${slug}`).then(setPost).catch((requestError) => setError(requestError.message));
  }, [slug]);

  return (
    <>
      <main className="article-page">
        <Link className="article-back" to="/blogs">← All insights</Link>
        {error && <p className="blog-message">{error}</p>}
        {post && (
          <article className="article-shell">
            <header>
              <p className="blog-category">{post.category}</p>
              <h1>{post.title}</h1>
              <time dateTime={post.publishedAt}>{new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(post.publishedAt))}</time>
            </header>
            <div className="markdown-content"><ReactMarkdown>{post.content}</ReactMarkdown></div>
          </article>
        )}
      </main>
      <Footer />
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BLOG_API_URL } from './blogApi';
import { getRecaptchaToken } from './recaptcha';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [feedback, setFeedback] = useState('');

  const handleSubscribe = async (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setStatus('loading');
    setFeedback('');

    try {
      const recaptchaToken = await getRecaptchaToken('subscribe');
      const response = await fetch(`${BLOG_API_URL}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, recaptchaToken }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to subscribe right now.');
      }
      setStatus('success');
      setFeedback(data.message || 'Subscribed! You will be notified about new blogs and product launches.');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setFeedback(err.message || 'Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <section className="cta-newsletter-band" aria-label="Newsletter signup and enquiry">
      <div className="cta-newsletter-inner">
        <div className="cta-newsletter-left">
          <p className="cta-newsletter-eyebrow">
            <span className="cta-eyebrow-line" aria-hidden="true" />
            START A CONVERSATION
          </p>
          <h2 className="cta-newsletter-heading">
            <span className="cta-accent">Let’s power your</span> automation{' '}
            <span className="cta-accent">journey today.</span>
          </h2>
          <Link to="/contact-us" className="cta-pill-btn">
            Let’s Connect
          </Link>
        </div>

        <div className="cta-newsletter-right">
          <p className="cta-newsletter-copy">
            Sign up to receive the latest insights, blog articles &amp; new product lineup updates from us.
          </p>
          <form className="cta-newsletter-form" onSubmit={handleSubscribe}>
            <label htmlFor="newsletter-email" className="cta-newsletter-label">
              Your Email *
            </label>
            <div className="cta-newsletter-input-row">
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === 'loading'}
              />
              <button type="submit" className="cta-pill-btn" disabled={status === 'loading'}>
                {status === 'loading' ? 'Sending…' : 'Send'}
              </button>
            </div>
            {feedback && (
              <p className={`cta-newsletter-feedback ${status === 'error' ? 'is-error' : 'is-success'}`}>
                {feedback}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { Footer } from './Footer';

export default function NotFound() {
  return (
    <>
      <main
        style={{
          minHeight: '68vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '120px 20px 64px',
          background: 'linear-gradient(180deg, #061525 0%, #091d33 100%)',
          color: '#e2e8f0',
        }}
      >
        <div
          style={{
            maxWidth: '620px',
            width: '100%',
            textAlign: 'center',
            padding: '44px 28px',
            borderRadius: '18px',
            background: 'rgba(13, 30, 50, 0.72)',
            border: '1px solid rgba(45, 212, 191, 0.22)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div
            style={{
              fontSize: '13px',
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: '#2dd4bf',
              textTransform: 'uppercase',
            }}
          >
            Error 404 · Page Not Found
          </div>
          <h1
            style={{
              margin: '12px 0 14px',
              fontSize: 'clamp(28px, 5vw, 40px)',
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.2,
            }}
          >
            We couldn&apos;t find that page
          </h1>
          <p style={{ margin: '0 0 28px', fontSize: '15px', lineHeight: 1.65, color: '#cbd5e1' }}>
            The link may have moved or been mistyped. Explore our authorised automation &amp; LV switchgear range, use
            our engineering calculators, or request a fast quote from our Korattur, Chennai team.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/"
              style={{
                padding: '11px 22px',
                borderRadius: '999px',
                background: '#2dd4bf',
                color: '#061525',
                fontWeight: 700,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Back to Home
            </Link>
            <Link
              to="/lvswitchgear"
              style={{
                padding: '11px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                color: '#f8fafc',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Browse Products
            </Link>
            <Link
              to="/tools"
              style={{
                padding: '11px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                color: '#f8fafc',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Engineering Tools
            </Link>
            <Link
              to="/contact-us"
              style={{
                padding: '11px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(45, 212, 191, 0.45)',
                color: '#5eead4',
                fontWeight: 600,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Request a Quote →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

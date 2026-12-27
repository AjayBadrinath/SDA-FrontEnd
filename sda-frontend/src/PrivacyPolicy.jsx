import { Link } from 'react-router-dom';
import { Footer } from './Footer';

const sectionStyle = {
  marginBottom: '26px',
};

const h2Style = {
  fontSize: '20px',
  fontWeight: 700,
  color: '#ffffff',
  margin: '0 0 10px',
};

const pStyle = {
  fontSize: '15px',
  lineHeight: 1.7,
  color: '#cbd5e1',
  margin: '0 0 10px',
};

export default function PrivacyPolicy() {
  return (
    <>
      <main
        style={{
          minHeight: '70vh',
          padding: '116px 20px 72px',
          background: 'linear-gradient(180deg, #061525 0%, #091d33 100%)',
          color: '#e2e8f0',
        }}
      >
        <div
          style={{
            maxWidth: '820px',
            margin: '0 auto',
            padding: '36px 28px',
            borderRadius: '18px',
            background: 'rgba(13, 30, 50, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.14em', color: '#2dd4bf', textTransform: 'uppercase' }}>
            Legal &amp; Data Protection
          </div>
          <h1 style={{ margin: '8px 0 8px', fontSize: 'clamp(28px, 4vw, 38px)', fontWeight: 800, color: '#ffffff' }}>
            Privacy Policy
          </h1>
          <p style={{ margin: '0 0 28px', fontSize: '13px', color: '#94a3b8' }}>
            Effective Date: December 2026 · Smart Drives Automation, Korattur, Chennai
          </p>

          <section style={sectionStyle}>
            <h2 style={h2Style}>1. Information We Collect</h2>
            <p style={pStyle}>
              Smart Drives Automation (&ldquo;SDA&rdquo;) collects only the information you voluntarily submit on{' '}
              <strong>sdrives.co.in</strong>:
            </p>
            <ul style={{ margin: '0 0 10px 20px', color: '#cbd5e1', fontSize: '15px', lineHeight: 1.7 }}>
              <li>
                <strong>Quote &amp; Contact Enquiries:</strong> Name, company name, email address, phone number, and
                technical requirements or Bill of Materials (BOM) submitted through our Contact, BOM Quote, or
                Engineering Tools forms.
              </li>
              <li>
                <strong>Newsletter Subscriptions:</strong> Email address submitted via the footer subscription banner
                to receive notifications when we publish new technical insights or product lineup updates.
              </li>
              <li>
                <strong>AI Assistant &amp; BOM Parser Inputs:</strong> Questions or part lists you enter into the SDA
                Assistant or Paste-Your-BOM tool are processed via Google Gemini API solely to answer your query or
                structure your RFQ. Please avoid entering sensitive personal or financial information.
              </li>
              <li>
                <strong>Privacy-Friendly Analytics:</strong> We use Vercel Web Analytics to measure aggregate page
                views and site performance without cross-site advertising cookies.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2 style={h2Style}>2. How We Use Your Information</h2>
            <p style={pStyle}>
              We use submitted information strictly to respond to product enquiries, prepare commercial quotations,
              provide technical sizing assistance, and send blog or product-lineup updates to opted-in subscribers. We
              never sell, rent, or trade your contact details to third-party marketers.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2 style={h2Style}>3. Third-Party Service Providers</h2>
            <p style={pStyle}>
              To operate this website reliably, we rely on trusted infrastructure partners: Vercel (hosting &amp;
              analytics), Sanity.io (content management), Web3Forms (enquiry email delivery), Resend (newsletter
              delivery), and Google Gemini API (AI assistant &amp; BOM structuring). Each provider processes data only
              as needed to deliver its service.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2 style={h2Style}>4. Unsubscribing &amp; Data Deletion</h2>
            <p style={pStyle}>
              You may opt out of newsletter updates or request deletion of your contact information at any time by
              reaching out through our{' '}
              <Link to="/contact-us" style={{ color: '#2dd4bf', textDecoration: 'underline' }}>
                Contact Us page
              </Link>
              .
            </p>
          </section>

          <section style={{ marginBottom: 0 }}>
            <h2 style={h2Style}>5. Office Address</h2>
            <p style={{ ...pStyle, marginBottom: 0 }}>
              Smart Drives Automation
              <br />
              Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai - 600 080, Tamil Nadu, India.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

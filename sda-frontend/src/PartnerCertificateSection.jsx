import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import nventCertImg from './assets/nvent-partner-certificate.png';
import { fetchCertificates, urlFor } from './sanityClient';

const FALLBACK_CERTIFICATES = [
  {
    id: 'nvent-hoffman-2026-2027',
    title: 'nVent HOFFMAN Certified Business Partner',
    issuer: 'nVent HOFFMAN',
    validity: '15.05.2026 – 14.05.2027',
    region: 'Chennai – INDIA',
    imageUrl: nventCertImg,
    pdfUrl: '/nvent-partner-certificate.pdf',
  },
];

export default function PartnerCertificateSection({ compact = false, showCatalogueLink = false }) {
  const [certificates, setCertificates] = useState(FALLBACK_CERTIFICATES);
  const [zoomed, setZoomed] = useState(null);

  useEffect(() => {
    let active = true;
    fetchCertificates()
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped = data
          .filter((item) => item.image)
          .map((item) => ({
            id: item._id,
            title: item.title || 'Authorised Partner Certificate',
            issuer: item.issuer || '',
            validity: item.validity || '',
            region: item.region || '',
            imageUrl: urlFor(item.image).width(1400).auto('format').url(),
            pdfUrl: item.pdfUrl || '',
          }));
        if (mapped.length > 0) setCertificates(mapped);
      })
      .catch(() => {
        // Keep static fallback certificate
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setZoomed(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

  return (
    <section className={compact ? 'cert-band cert-band--compact' : 'home-band'} aria-labelledby="cert-heading">
      <div className="home-band-header">
        <p className="catalog-eyebrow">OFFICIAL AUTHORISATION</p>
        <h2 id="cert-heading">Certified Business Partner</h2>
      </div>

      <div className="cert-list">
        {certificates.map((cert) => (
          <article className="cert-card" key={cert.id}>
            <button
              type="button"
              className="cert-preview-btn"
              onClick={() => setZoomed(cert)}
              aria-label={`View full size ${cert.title}`}
            >
              <img src={cert.imageUrl} alt={cert.title} loading="lazy" />
              <span className="cert-zoom-hint">Click to enlarge</span>
            </button>

            <div className="cert-copy">
              <div className="cert-badges">
                {cert.issuer && <span className="seo-brand-pill">{cert.issuer}</span>}
                {cert.validity && <span className="cert-validity-pill">Valid: {cert.validity}</span>}
              </div>
              <h3>{cert.title}</h3>
              <p>
                Officially certified preferred Business Partner — Reseller{cert.region ? ` in ${cert.region}` : ''}.
                Buy 100% genuine OEM enclosures, protection cabinets, and accessories with full manufacturer-backed
                support.
              </p>
              <div className="cert-actions">
                <button type="button" className="panel-quote-cta" onClick={() => setZoomed(cert)}>
                  View Full Certificate
                </button>
                {cert.pdfUrl && (
                  <a
                    href={cert.pdfUrl}
                    download="Smart-Drives-nVent-Partner-Certificate.pdf"
                    className="profile-secondary-btn"
                  >
                    Download PDF
                  </a>
                )}
                {showCatalogueLink && (
                  <Link to="/nvent-hoffman-chennai" className="home-band-link">
                    Explore nVent HOFFMAN →
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {zoomed && (
        <div className="cert-lightbox" role="dialog" aria-modal="true" aria-label={zoomed.title} onClick={() => setZoomed(null)}>
          <div className="cert-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cert-lightbox-close"
              aria-label="Close certificate preview"
              onClick={() => setZoomed(null)}
            >
              ×
            </button>
            <img src={zoomed.imageUrl} alt={zoomed.title} />
          </div>
        </div>
      )}
    </section>
  );
}

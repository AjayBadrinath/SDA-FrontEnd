import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from './Footer';
import { fetchCatalogByCategory, urlFor } from './sanityClient';
import PartnerCertificateSection from './PartnerCertificateSection';

const CHENNAI_HUBS = [
  'Korattur',
  'Ambattur Industrial Estate',
  'Sriperumbudur',
  'Oragadam',
  'Guindy Industrial Estate',
  'Maraimalai Nagar',
  'Padi & Thirumudivakkam',
  'Across Tamil Nadu & India',
];

export const LANDING_PAGES = {
  nvent: {
    path: '/nvent-hoffman-chennai',
    category: 'enclosures',
    metaTitle: 'nVent HOFFMAN Authorised Channel Partner in Chennai | Smart Drives Automation',
    metaDescription:
      'Authorised channel partner for nVent HOFFMAN industrial enclosures in Korattur, Chennai. Supplying IP55/IP66 wall-mount, floor-standing, modular, and stainless steel enclosures across Tamil Nadu.',
    eyebrow: 'AUTHORISED CHANNEL PARTNER · CHENNAI & TAMIL NADU',
    headline: 'nVent HOFFMAN Industrial Enclosures Distributor in Chennai',
    subheadline:
      'Smart Drives Automation (Korattur, Chennai) is an authorised channel partner for nVent HOFFMAN — supplying genuine IP55/IP66 wall-mount, floor-standing, modular, and stainless steel enclosures for OEMs, panel builders, and manufacturing plants.',
    quoteProduct: 'nVent HOFFMAN Industrial Enclosures',
    brands: ['nVent HOFFMAN'],
    highlights: [
      {
        title: 'Wall-Mount & Compact Enclosures',
        detail: 'Mild steel and stainless steel IP55 / IP66 cabinets for machine control and factory floor installations.',
      },
      {
        title: 'Floor-Standing & Modular Systems',
        detail: 'MCS / MCS-HP bayable cabinet systems with one-piece polyurethane gaskets and quick one-person side-panel assembly.',
      },
      {
        title: 'Food & Beverage Stainless Steel',
        detail: 'Hygienic Type 4X / IP66 corrosion-resistant enclosures built for washdown and pharma environments.',
      },
      {
        title: 'Thermal Management & Accessories',
        detail: 'Filter fans, cooling units, mounting plates, plinths, and genuine nVent HOFFMAN cabinet accessories.',
      },
    ],
    faqs: [
      {
        q: 'Is Smart Drives Automation an authorised partner for nVent HOFFMAN in Chennai?',
        a: 'Yes. Smart Drives Automation (founded in 2018 in Korattur, Chennai) is an authorised channel partner for nVent HOFFMAN industrial enclosures and protection solutions.',
      },
      {
        q: 'Do you supply across Ambattur, Oragadam, Sriperumbudur, and outside Chennai?',
        a: 'Yes. From our Korattur office in Chennai, we supply industrial buyers, OEMs, and panel builders across all Chennai industrial estates, Tamil Nadu, and pan-India.',
      },
      {
        q: 'How can I get pricing and lead time for specific nVent HOFFMAN part numbers?',
        a: 'Use our Request a Quote button or paste your full BOM / part list into our AI BOM Quote tool for a fast, accurate quotation.',
      },
    ],
  },
  switchgear: {
    path: '/lv-switchgear-distributor-chennai',
    category: 'lvswitchgear',
    metaTitle: 'LV Switchgear Distributor in Chennai — Schneider, Siemens & ABB | Smart Drives Automation',
    metaDescription:
      'Trusted LV switchgear distributor in Korattur, Chennai supplying genuine Schneider Electric, Siemens, and ABB contactors, MCCBs, ACBs, MCBs, and motor protection products.',
    eyebrow: 'LV SWITCHGEAR DISTRIBUTOR · CHENNAI & TAMIL NADU',
    headline: 'Schneider Electric, Siemens & ABB LV Switchgear Supplier in Chennai',
    subheadline:
      'Smart Drives Automation supplies genuine low-voltage switching, protection, and power distribution components from Schneider Electric, Siemens, and ABB to panel builders, OEMs, and industrial plants across Chennai and Tamil Nadu.',
    quoteProduct: 'LV Switchgear (Schneider / Siemens / ABB)',
    brands: ['Schneider Electric', 'Siemens', 'ABB'],
    highlights: [
      {
        title: 'Circuit Protection (ACB, MCCB, MCB)',
        detail: 'High-breaking-capacity air circuit breakers, moulded case circuit breakers, and din-rail protection for industrial feeders.',
      },
      {
        title: 'Motor Control & Starters',
        detail: 'Power contactors, thermal & electronic overload relays, MPCBs, and soft starters for reliable motor operation.',
      },
      {
        title: 'Energy Management & Metering',
        detail: 'Schneider Electric and Elmeasure multifunction energy meters and power monitoring devices for plant efficiency.',
      },
      {
        title: 'Genuine OEM Sourcing & Support',
        detail: 'Direct, authentic components backed by two decades of industrial automation domain expertise in Chennai.',
      },
    ],
    faqs: [
      {
        q: 'Which LV switchgear brands does Smart Drives Automation supply?',
        a: 'We supply genuine LV switchgear and control components from Schneider Electric, Siemens, and ABB, along with Energy Management meters from Schneider Electric and Elmeasure.',
      },
      {
        q: 'Can panel builders submit a bulk BOM for switchgear pricing?',
        a: 'Yes! Paste your Excel, email, or WhatsApp BOM directly into our AI Paste BOM tool and we will quote your full list quickly.',
      },
      {
        q: 'Where is Smart Drives Automation located?',
        a: 'Our office is at Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai - 600 080, close to Ambattur Industrial Estate and Padi.',
      },
    ],
  },
  automation: {
    path: '/industrial-automation-vfd-chennai',
    category: 'automationcontrol',
    metaTitle: 'Industrial Automation, PLC, HMI & VFD Distributor in Chennai | Smart Drives Automation',
    metaDescription:
      'Industrial automation distributor in Chennai supplying VFDs, PLCs, HMIs, SCADA, PID & process controllers from Siemens, Schneider Electric, ABB, Rockwell Automation, and Mitsubishi Electric.',
    eyebrow: 'AUTOMATION & DRIVES DISTRIBUTOR · CHENNAI & TAMIL NADU',
    headline: 'PLC, VFD, HMI & Industrial Automation Distributor in Chennai',
    subheadline:
      'From Variable Frequency Drives (VFDs) and PLCs to HMIs, SCADA, and process controllers, Smart Drives Automation delivers genuine automation products and technical selection support for factories across Tamil Nadu.',
    quoteProduct: 'Industrial Automation (PLC / VFD / HMI)',
    brands: ['Siemens', 'Schneider Electric', 'ABB', 'Rockwell Automation', 'Mitsubishi Electric', 'Honeywell', 'Autonics'],
    highlights: [
      {
        title: 'Variable Frequency Drives (VFDs)',
        detail: 'Schneider Electric, ABB, and Mitsubishi Electric AC drives for pumps, conveyors, compressors, and OEM machinery.',
      },
      {
        title: 'PLCs, HMIs & SCADA',
        detail: 'Programmable logic controllers and operator interfaces from Siemens, Schneider Electric, Rockwell Automation, and Mitsubishi Electric.',
      },
      {
        title: 'PID & Process Controllers',
        detail: 'Precision temperature and process control instruments from Autonics, Honeywell, Fuji, ABB, and Emerson.',
      },
      {
        title: 'Panel Solutions & Application Support',
        detail: 'End-to-end sourcing and solution support for Control, Drive (VSD), PCC, MCC, and LV panel requirements.',
      },
    ],
    faqs: [
      {
        q: 'Which VFD and PLC brands can I source through Smart Drives Automation?',
        a: 'We distribute and support VFDs from Schneider Electric, ABB, and Mitsubishi Electric, and PLCs/HMIs from Siemens, Schneider Electric, Rockwell Automation, and Mitsubishi Electric.',
      },
      {
        q: 'Does Smart Drives Automation manufacture automation equipment?',
        a: 'No — we are an authorised distributor and sales & service partner, supplying 100% genuine OEM automation products and complete solution support.',
      },
      {
        q: 'Can you help select the right VFD or PLC for our application?',
        a: 'Yes. Share your motor kW/HP, voltage, or control specs via our Contact Us page or chat with our SDA Assistant for guidance.',
      },
    ],
  },
};

export default function BrandLandingPage({ pageKey }) {
  const config = LANDING_PAGES[pageKey];
  const [liveProducts, setLiveProducts] = useState([]);

  useEffect(() => {
    if (!config) return;
    document.title = config.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', config.metaDescription);
    }

    let active = true;
    fetchCatalogByCategory(config.category)
      .then((data) => {
        if (active && Array.isArray(data?.products)) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {
        // Optional live product strip
      });

    return () => {
      active = false;
    };
  }, [config]);

  if (!config) return null;

  return (
    <>
      <main className="seo-landing-page">
        <section className="seo-landing-hero">
          <p className="catalog-eyebrow">{config.eyebrow}</p>
          <h1>{config.headline}</h1>
          <p className="seo-landing-lead">{config.subheadline}</p>
          <div className="seo-brand-pills">
            {config.brands.map((brand) => (
              <span className="seo-brand-pill" key={brand}>{brand}</span>
            ))}
          </div>
          <div className="seo-landing-actions">
            <Link
              className="panel-quote-cta"
              to={`/contact-us?product=${encodeURIComponent(config.quoteProduct)}`}
            >
              Request a Quote →
            </Link>
            <Link className="profile-secondary-btn" to="/contact-us?mode=bom">
              AI Paste BOM / Bulk RFQ ✨
            </Link>
            <Link className="profile-secondary-btn" to={`/${config.category}`}>
              Browse Full Catalogue
            </Link>
          </div>
        </section>

        <section className="seo-section">
          <p className="catalog-eyebrow">WHAT WE SUPPLY</p>
          <h2>Core Product Range &amp; Capabilities</h2>
          <div className="seo-highlights-grid">
            {config.highlights.map((item) => (
              <article className="industry-card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {liveProducts.length > 0 && (
          <section className="seo-section">
            <div className="home-band-header home-band-header--row">
              <div>
                <p className="catalog-eyebrow">AVAILABLE IN OUR CATALOGUE</p>
                <h2>Featured Products</h2>
              </div>
              <Link className="home-band-link" to={`/${config.category}`}>
                View all products →
              </Link>
            </div>
            <div className="catalog-grid">
              {liveProducts.slice(0, 3).map((product) => (
                <article className="catalog-card" key={product._id || product.name}>
                  {product.image && (
                    <div className="catalog-image-wrap">
                      <img
                        src={urlFor(product.image).width(800).auto('format').url()}
                        alt={product.name}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="catalog-card-copy">
                    <h2>{product.name}</h2>
                    <p>{product.description}</p>
                    <div className="catalog-card-actions">
                      <Link
                        className="quote-btn"
                        to={`/contact-us?product=${encodeURIComponent(product.name)}`}
                      >
                        Request a Quote →
                      </Link>
                      {product.datasheetUrl && (
                        <a
                          className="datasheet-link"
                          href={product.datasheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Datasheet (PDF)
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {pageKey === 'nvent' && <PartnerCertificateSection compact />}

        <section className="seo-section">
          <p className="catalog-eyebrow">LOCAL COVERAGE</p>
          <h2>Serving Industrial Corridors Across Chennai &amp; Tamil Nadu</h2>
          <p className="seo-section-copy">
            From our office in <strong>Korattur, Chennai (600 080)</strong>, Smart Drives Automation delivers genuine OEM
            products and technical support to plants, OEMs, and panel builders across:
          </p>
          <div className="seo-hub-pills">
            {CHENNAI_HUBS.map((hub) => (
              <span className="seo-hub-pill" key={hub}>{hub}</span>
            ))}
          </div>
        </section>

        <section className="seo-section">
          <p className="catalog-eyebrow">FREQUENTLY ASKED QUESTIONS</p>
          <h2>Common Buyer Questions</h2>
          <div className="seo-faq-list">
            {config.faqs.map((faq) => (
              <article className="seo-faq-item" key={faq.q}>
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

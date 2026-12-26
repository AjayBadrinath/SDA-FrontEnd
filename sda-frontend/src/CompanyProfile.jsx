import { Link } from 'react-router-dom';
import { FaBolt, FaCheckCircle, FaFilePdf, FaLinkedin, FaMapMarkerAlt, FaShieldAlt } from 'react-icons/fa';
import pdf from './assets/company_profile.pdf';
import { Footer } from './Footer';
import PartnerCertificateSection from './PartnerCertificateSection';

const STATS = [
  { value: '2018', label: 'Founded in Chennai' },
  { value: '20+ Yrs', label: 'Partner Domain Expertise' },
  { value: '10+', label: 'Global OEM Brands' },
  { value: '100%', label: 'Genuine Authorised Supply' },
];

const PARTNERS = [
  {
    initials: 'NB',
    name: 'Mr. N. R. Badrinath',
    role: 'Managing Partner · Industrial Automation',
    highlights: ['20+ years in Industrial Automation', '10+ years formerly with Schneider Electric India'],
    bio: 'Brings over two decades of deep industrial automation expertise, having handled multiple divisions during his decade-long tenure at Schneider Electric India. Known for smart sourcing, disciplined execution, and translating complex client requirements into reliable, practical solutions.',
  },
  {
    initials: 'AR',
    name: 'Mr. A. R. Rajagopalan',
    role: 'Partner · Strategy & IT Automation',
    highlights: ['20+ years across IT Automation & Services', 'System Integration & Commercial Strategy'],
    bio: 'An industry veteran with more than two decades of business leadership spanning IT automation, retail, and industrial services. Strengthens SDA with structured operations and helps customers achieve efficient, cost-effective system integration within budget.',
  },
];

const PRODUCT_MATRIX = [
  {
    category: 'Industrial Enclosures',
    brands: ['nVent HOFFMAN'],
    scope: 'Authorised Channel Partner',
    link: '/enclosures',
  },
  {
    category: 'LV Switchgear',
    brands: ['Schneider Electric', 'Siemens', 'ABB'],
    scope: 'Product Sales',
    link: '/lvswitchgear',
  },
  {
    category: 'PLC (Programmable Logic Controllers)',
    brands: ['Schneider Electric', 'Mitsubishi Electric', 'Siemens', 'Rockwell Automation'],
    scope: 'Product & Solution Sales',
    link: '/automationcontrol',
  },
  {
    category: 'VFD (Variable Frequency Drives)',
    brands: ['Schneider Electric', 'ABB', 'Mitsubishi Electric'],
    scope: 'Product & Solution Sales',
    link: '/automationcontrol',
  },
  {
    category: 'HMI (Human-Machine Interfaces)',
    brands: ['Schneider Electric', 'Mitsubishi Electric', 'Siemens'],
    scope: 'Product Sales',
    link: '/automationcontrol',
  },
  {
    category: 'SCADA Systems',
    brands: ['Schneider Electric'],
    scope: 'Customer-Based Product Sales',
    link: '/automationcontrol',
  },
  {
    category: 'PID Controllers',
    brands: ['Autonics', 'Honeywell', 'Fuji'],
    scope: 'Product Sales',
    link: '/contact-us?product=PID%20Controllers',
  },
  {
    category: 'Process Controllers',
    brands: ['Honeywell', 'ABB', 'Emerson'],
    scope: 'Product Sales',
    link: '/contact-us?product=Process%20Controllers',
  },
  {
    category: 'Energy Management Systems',
    brands: ['Schneider Electric', 'Elmeasure'],
    scope: 'Product & Solution Sales',
    link: '/contact-us?product=Energy%20Management%20Systems',
  },
  {
    category: 'Panel Solutions',
    brands: ['HT Panels', 'PCC', 'MCC', 'PLC', 'VSD Panels', 'Control Desk'],
    scope: 'Sourced to Client Needs',
    link: '/controlpanel',
  },
];

const PILLARS = [
  {
    title: 'Our Mission',
    body: 'Principled in thinking and sincere in approach, we ensure every project is conceived with our customers’ best interests at heart and delivered within agreed timelines and budgets.',
  },
  {
    title: 'Our Goal',
    body: 'To provide timely, high-quality sales and service support backed by the latest automation technologies and competitive pricing—delivering complete solutions to our customers’ utmost satisfaction.',
  },
  {
    title: 'Our Values',
    body: 'We uphold strict professional ethics and moral values, believing in the power of teamwork, mutual respect, and leaving no stone unturned to guarantee client satisfaction.',
  },
];

const WHY_SDA = [
  'Unwavering commitment to deliver on time and on specification.',
  'Hassle-free, trust-based, and result-oriented relationships with every stakeholder.',
  '100% driven by real customer requirements—genuine OEM sourcing, never shortcuts.',
];

function CompanyProfile() {
  return (
    <>
      <main className="about-page">
        {/* Hero Section */}
        <section className="about-hero">
          <div className="about-hero-grid-bg" aria-hidden="true" />
          <div className="about-hero-content">
            <p className="catalog-eyebrow">
              <FaBolt className="inline mr-1.5 -mt-0.5" />
              ABOUT SMART DRIVES AUTOMATION · EST. 2018
            </p>
            <h1>Powering Smarter, Reliable Industrial Operations.</h1>
            <p className="about-hero-lead">
              Founded in 2018 in Korattur, Chennai, <strong>Smart Drives Automation (SDA)</strong> is a partnership firm
              and authorised distributor providing sales, sourcing, and technical support for leading global industrial
              automation and electrical brands—spanning LV switchgear, PLCs, SCADA, HMIs, VFDs, nVent HOFFMAN
              enclosures, robotics integration, and Energy Management Systems.
            </p>

            <div className="about-hero-actions">
              <Link to="/contact-us" className="panel-quote-cta">
                Request a Quote →
              </Link>
              <a
                href={pdf}
                download="Smart-Drives-Automation-Profile.pdf"
                className="profile-secondary-btn"
              >
                <FaFilePdf className="mr-2 text-teal-400" />
                Download Profile PDF
              </a>
              <a
                href="https://www.linkedin.com/company/smart-drives-automation/home/"
                target="_blank"
                rel="noopener noreferrer"
                className="profile-secondary-btn"
              >
                <FaLinkedin className="mr-2 text-sky-400" />
                LinkedIn ↗
              </a>
            </div>

            <div className="about-stats-grid">
              {STATS.map((stat) => (
                <div className="about-stat-card" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership / Partners */}
        <section className="about-section" aria-labelledby="partners-heading">
          <div className="about-section-head">
            <p className="catalog-eyebrow">LEADERSHIP</p>
            <h2 id="partners-heading">Built on Decades of Industrial Expertise</h2>
          </div>
          <div className="about-partners-grid">
            {PARTNERS.map((partner) => (
              <article className="partner-card" key={partner.name}>
                <div className="partner-card-top">
                  <div className="partner-avatar" aria-hidden="true">
                    {partner.initials}
                  </div>
                  <div>
                    <h3>{partner.name}</h3>
                    <p className="partner-role">{partner.role}</p>
                  </div>
                </div>
                <div className="partner-tags">
                  {partner.highlights.map((tag) => (
                    <span className="seo-brand-pill" key={tag}>{tag}</span>
                  ))}
                </div>
                <p className="partner-bio">{partner.bio}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Complete Products & Brands Matrix */}
        <section className="about-section" aria-labelledby="matrix-heading">
          <div className="about-section-head about-section-head--row">
            <div>
              <p className="catalog-eyebrow">DISTRIBUTION PORTFOLIO</p>
              <h2 id="matrix-heading">Products, Solutions &amp; Authorised Brands</h2>
            </div>
            <Link to="/contact-us?mode=bom" className="home-band-link">
              Have a BOM? Try AI Quick RFQ →
            </Link>
          </div>
          <div className="matrix-table-wrap">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Product / Solution Line</th>
                  <th>OEM Brands Supplied</th>
                  <th>Scope</th>
                  <th aria-label="Action" />
                </tr>
              </thead>
              <tbody>
                {PRODUCT_MATRIX.map((row) => (
                  <tr key={row.category}>
                    <td className="matrix-category">{row.category}</td>
                    <td>
                      <div className="matrix-brand-list">
                        {row.brands.map((brand) => (
                          <span className="matrix-brand-chip" key={brand}>{brand}</span>
                        ))}
                      </div>
                    </td>
                    <td className="matrix-scope">{row.scope}</td>
                    <td className="matrix-action">
                      <Link to={row.link} className="matrix-link">
                        Explore →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mission, Goal, Values & Why SDA */}
        <section className="about-section" aria-labelledby="pillars-heading">
          <div className="about-section-head">
            <p className="catalog-eyebrow">OUR PHILOSOPHY</p>
            <h2 id="pillars-heading">Mission, Goal &amp; Core Values</h2>
          </div>
          <div className="about-pillars-grid">
            {PILLARS.map((pillar) => (
              <article className="pillar-card" key={pillar.title}>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>

          <div className="why-sda-banner">
            <div className="why-sda-title">
              <FaShieldAlt className="text-teal-400" size={22} />
              <h3>Why Industrial Buyers Choose SDA</h3>
            </div>
            <ul className="why-sda-list">
              {WHY_SDA.map((point) => (
                <li key={point}>
                  <FaCheckCircle className="text-teal-400 shrink-0 mt-0.5" size={16} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="why-sda-footer">
              <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                <FaMapMarkerAlt className="text-teal-400" />
                Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai – 600 080
              </span>
              <a
                href="https://maps.app.goo.gl/3Z5DFrUe7QdRw83e6"
                target="_blank"
                rel="noopener noreferrer"
                className="home-band-link"
              >
                View on Google Maps ↗
              </a>
            </div>
          </div>
        </section>

        {/* Official Partner Certificate */}
        <PartnerCertificateSection compact />
      </main>
      <Footer />
    </>
  );
}

export default CompanyProfile;

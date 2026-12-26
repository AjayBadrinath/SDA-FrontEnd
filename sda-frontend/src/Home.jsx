import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './App.css';
import Hero1 from './Hero1';
import { Footer } from './Footer';
import MainMarquee from './MainMarquee';
import { SectionContext } from './SectionContext';
import { fetchBlogPosts, urlFor } from './sanityClient';
import PartnerCertificateSection from './PartnerCertificateSection';

const INDUSTRIES = [
  {
    title: 'Automotive OEM & Tier-1',
    detail: 'PLC/SCADA control panels, VFD automation, and high-uptime switchgear for assembly lines.',
  },
  {
    title: 'Food & Beverage',
    detail: 'Hygienic IP66 stainless-steel nVent HOFFMAN enclosures built for washdown environments.',
  },
  {
    title: 'Process & Manufacturing',
    detail: 'Motor control centres (MCC), drive panels, and precision industrial automation components.',
  },
  {
    title: 'Material Handling & Logistics',
    detail: 'Reliable variable-speed drives, protection cabinets, and power distribution assemblies.',
  },
];

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export default function Home() {
  const se2 = useRef(null);
  const [latestPosts, setLatestPosts] = useState([]);

  useEffect(() => {
    let active = true;
    fetchBlogPosts(3)
      .then((data) => {
        if (active && Array.isArray(data)) setLatestPosts(data);
      })
      .catch(() => {
        // Hide insights preview silently if Sanity is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className='d1 z-100'>
      <div className='flex flex-col w-full z-1000'>
        <MainMarquee />

        <SectionContext.Provider value={se2}>
          <Hero1 />
        </SectionContext.Provider>

        <div className='values-section'>
          <section ref={se2} className="values-content z-0 flex justify-center bg-black">
            <div className="values-grid p-0 bg-green-300">
              <div className="value-card shadow-[0_0_50px_red] rounded-3xl flex items-center">
                <div className="text-center text-black z-0 p-5">
                  <h1 className="text-xl text-center font-extrabold z-0">Our Goal</h1>
                  <p className="value-text font-mono mt-5">
                    SDA’s goal is to provide customers with timely and quality sales and service support
                    with the latest technological innovations and competitive pricing to give customers the
                    most complete solution to their utmost satisfaction.
                  </p>
                </div>
              </div>
              <div className="value-card shadow-[0_0_50px_green] rounded-3xl flex items-center">
                <div className="text-center text-black z-0 p-5">
                  <h1 className="text-xl text-center font-extrabold z-0">Our Values</h1>
                  <p className="value-text font-mono mt-5">
                    SDA will maintain its professional ethics and moral values and will leave no stone
                    unturned to assure complete client satisfaction. We believe in the power of team spirit
                    and team work. We will ensure an environment of mutual respect and professionalism
                    throughout.
                  </p>
                </div>
              </div>
              <div className="value-card shadow-[0_0_50px_blue] rounded-3xl flex items-center">
                <div className="text-center text-black z-auto p-5">
                  <h1 className="text-xl text-center font-extrabold z-auto">Why SDA?</h1>
                  <p className="value-text font-mono mt-5">
                    At SDA, we believe in a unique philosophy toward providing industrial automation
                    services to our clients, backed by an unflinching dedication to its practice. The
                    essence of this is the following:
                  </p>
                  <ul className="font-mono text-sm mt-5">
                    <li>Commitment to deliver</li>
                    <li>Enter into hassle-free, trust-based and result-oriented relationships with stakeholders</li>
                    <li>Be driven by customer requirements.</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>

        <PartnerCertificateSection showCatalogueLink />

        <section className="home-band" aria-labelledby="industries-heading">
          <div className="home-band-header">
            <p className="catalog-eyebrow">INDUSTRIES WE SERVE</p>
            <h2 id="industries-heading">Engineered for demanding industrial floors.</h2>
          </div>
          <div className="industries-grid">
            {INDUSTRIES.map((industry) => (
              <article className="industry-card" key={industry.title}>
                <h3>{industry.title}</h3>
                <p>{industry.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {latestPosts.length > 0 && (
          <section className="home-band" aria-labelledby="latest-insights-heading">
            <div className="home-band-header home-band-header--row">
              <div>
                <p className="catalog-eyebrow">SDA INSIGHTS</p>
                <h2 id="latest-insights-heading">Latest articles &amp; technical updates</h2>
              </div>
              <Link className="home-band-link" to="/blogs">View all articles →</Link>
            </div>
            <div className="blog-grid">
              {latestPosts.map((post) => (
                <article className="blog-card" key={post._id || post.slug}>
                  {post.mainImage && (
                    <Link to={`/blogs/${post.slug}`} className="blog-card-image-wrap">
                      <img
                        className="blog-card-image"
                        src={urlFor(post.mainImage).width(700).height(420).fit('crop').auto('format').url()}
                        alt={post.mainImage.alt || post.title}
                        loading="lazy"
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
            </div>
          </section>
        )}

        <div>
          <Footer />
        </div>
      </div>
    </div>
  );
}

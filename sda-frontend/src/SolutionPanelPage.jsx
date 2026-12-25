import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from './Footer';
import { fetchSolutionPanel, urlFor } from './sanityClient';

export default function SolutionPanelPage({ panelType, fallbackTitle, fallbackImage, fallbackAlt }) {
  const [panel, setPanel] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSolutionPanel(panelType)
      .then((data) => {
        if (active && data) setPanel(data);
      })
      .catch(() => {
        // Keep static fallback if Sanity is unreachable
      });
    return () => {
      active = false;
    };
  }, [panelType]);

  const heading = panel?.title || fallbackTitle;
  const imageSrc = panel?.image ? urlFor(panel.image).width(1200).auto('format').url() : fallbackImage;

  return (
    <>
      <div className='product-detail-page flex flex-col z-0 justify-center text-xl sm:text-3xl text-white text-center font-extrabold'>
        <h2 className='mt-5 text-align: center'>{heading}</h2>
        {panel?.description && (
          <p className='mx-auto mt-3 max-w-2xl text-base font-normal text-slate-300'>{panel.description}</p>
        )}
        <div className='mt-6 flex justify-center'>
          <Link className="panel-quote-cta" to={`/contact-us?product=${encodeURIComponent(heading)}`}>
            Request a Quote for {heading} →
          </Link>
        </div>

        <div className="product-detail-card shadow-[0_0_30px_aqua] z-0 m-auto mt-8 flex items-center">
          <img src={imageSrc} className="product-detail-image" alt={heading || fallbackAlt} />
        </div>
        <div className='mt-10'></div>
      </div>
      <hr />
      <Footer />
    </>
  );
}

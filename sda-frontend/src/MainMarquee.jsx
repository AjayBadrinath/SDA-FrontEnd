import { useEffect, useState } from 'react';
import Marquee from 'react-fast-marquee';
import { motion } from 'framer-motion';
import nVent from './assets/nvent.png';
import se from './assets/se.png';
import siemens from './assets/siemens.png';
import abb from './assets/abb.png';
import rockwell from './assets/rockwell.png';
import { fetchAllBrands, urlFor } from './sanityClient';

const FALLBACK_BRANDS = [
  { name: 'nVent HOFFMAN', logo: nVent },
  { name: 'Schneider Electric', logo: se },
  { name: 'Siemens', logo: siemens },
  { name: 'ABB', logo: abb },
  { name: 'Rockwell Automation', logo: rockwell },
];

export default function MainMarquee() {
  const [brands, setBrands] = useState(FALLBACK_BRANDS);

  useEffect(() => {
    let active = true;
    fetchAllBrands()
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped = data
          .filter((item) => item.logo)
          .map((item) => ({
            name: item.name,
            logo: urlFor(item.logo).height(140).auto('format').url(),
          }));
        if (mapped.length > 0) setBrands(mapped);
      })
      .catch(() => {
        // Keep fallback logos
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="brand-marquee text-white text-center font-extrabold">
      <h2 className="mt-5 text-align: center">Authorised Partners &amp; Leading Automation Brands</h2>
      <Marquee gradient={false} speed={40} pauseOnHover>
        {brands.map((brand) => (
          <div className="marquee-logo-pill" key={brand.name}>
            <motion.img
              src={brand.logo}
              alt={brand.name}
              title={brand.name}
              whileHover={{ scale: 1.1 }}
            />
          </div>
        ))}
      </Marquee>
    </div>
  );
}

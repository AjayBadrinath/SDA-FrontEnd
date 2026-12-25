import 'tailwindcss/tailwind.css';
import { useContext, useEffect, useState } from 'react';
import ScrollAnim from './ScrollAnim';
import CarouselImg from './CarouselImg';
import automation from './assets/automation.png';
import Fb from './assets/F&b.png';
import material from './assets/material.png';
import process from './assets/Process.png';
import { SectionContext } from './SectionContext';
import video from './assets/Eldon.mp4';
import { fetchHeroSlides, urlFor } from './sanityClient';

const FALLBACK_SLIDES = [
  {
    img: automation,
    h3text: 'Auto Mobile OEM & EU',
    ptext: 'Key Focus in Industrial Automation .',
  },
  {
    img: Fb,
    h3text: 'SS Enclosures',
    ptext: '',
  },
  {
    img: process,
    h3text: 'Electrical  Automation Products',
    ptext: 'LV Switchgear and Factory Automation Products with Protection Cabinet',
  },
  {
    img: material,
    h3text: 'Electrical  Automation Products',
    ptext: 'Electrical Cabinets And Motors ',
  },
];

export default function Hero1() {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const se2 = useContext(SectionContext);

  useEffect(() => {
    let active = true;
    fetchHeroSlides()
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        setSlides(
          data.map((slide) => ({
            img: slide.image ? urlFor(slide.image).width(1200).auto('format').url() : '',
            h3text: slide.heading || '',
            ptext: slide.caption || '',
          }))
        );
      })
      .catch(() => {
        // Keep static fallback slides if Sanity is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToNextSection = () => {
    se2?.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className='hero-section'>
      <section className="hero-content flex flex-col z-100">
        <video autoPlay loop muted className="hero-video">
          <source src={video} type="video/mp4" />
        </video>
        <div className="hero-grid">
          <div className="hero-card hero-card--copy">
            <div className="text-center text-emerald-900 p-5">
              <h1 className="hero-heading text-center font-extrabold">
                Smart Drives Automation
              </h1>
              <p className="hero-lead mt-5">Product and solution providers for industry.</p>
              <p className="hero-description mt-6">
                Smart Drives Automation (SDA) is a partnership firm founded in 2018. We provide sales and service support for leading industrial automation vendors.
              </p>
              <p className="hero-description mt-4">
                Our expertise includes LV switchgear, SCADA, HMI, VFDs, connection and protection solutions.
              </p>
            </div>
          </div>
          <div className="hero-card hero-card--carousel">
            <CarouselImg img={slides} h={650} x={250} />
          </div>
        </div>

        <div className="hero-scroll-control flex justify-center m-auto items-center">
          <button onClick={scrollToNextSection}><ScrollAnim /></button>
        </div>
      </section>
    </div>
  );
}

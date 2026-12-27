import { Typography } from '@material-tailwind/react';
import { Link } from 'react-router-dom';
import { FaLinkedin } from 'react-icons/fa';
import NewsletterBanner from './NewsletterBanner';

const LINKS = [
  {
    title: 'Products',
    items: [
      { name: 'LV Switchgear', url: '/lvswitchgear' },
      { name: 'Automation & Control', url: '/automationcontrol' },
      { name: 'Enclosures', url: '/enclosures' },
    ],
  },
  {
    title: 'Solutions',
    items: [
      { name: 'Control Panels', url: '/controlpanel' },
      { name: 'Drive Panels', url: '/drivepanel' },
      { name: 'LV Panels', url: '/lvpanel' },
    ],
  },
  {
    title: 'Company',
    items: [
      { name: 'Company Profile', url: '/companyprofile' },
      { name: 'Engineering Tools', url: '/tools' },
      { name: 'Blogs & Insights', url: '/blogs' },
      { name: 'Contact Us', url: '/contact-us' },
    ],
  },
];

const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <>
      <NewsletterBanner />
      <footer className="relative w-full">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-1 justify-between gap-8 md:grid-cols-2">
            <div>
              <Typography variant="h5" className="mb-3 break-words text-2xl sm:text-3xl">
                Smart Drives Automation
              </Typography>
              <p className="footer-tagline">
                Authorised distributor &amp; sales and service partner for nVent HOFFMAN enclosures, LV switchgear,
                industrial automation products, and panel solutions since 2018.
              </p>
              <p className="footer-contact-line">
                Plot No. 1266, 66th Street, Near New Water Tank, Korattur, Chennai - 600 080
                <br />
                <a
                  href="https://maps.app.goo.gl/3Z5DFrUe7QdRw83e6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  View on Google Maps ↗
                </a>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4">
              {LINKS.map(({ title, items }) => (
                <ul key={title}>
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="mb-3 font-medium uppercase tracking-wider opacity-60"
                  >
                    {title}
                  </Typography>
                  {items.map(({ name, url }) => (
                    <li key={name}>
                      <Typography
                        as="span"
                        color="gray"
                        className="block py-1.5 font-normal transition-colors hover:text-blue-gray-900"
                      >
                        <Link to={url}>{name}</Link>
                      </Typography>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sky-200/10 pt-5 text-xs">
            <span className="uppercase tracking-wider opacity-60">Chennai Distributor Guides:</span>
            <Link to="/nvent-hoffman-chennai" className="underline opacity-85 hover:opacity-100">
              nVent HOFFMAN Enclosures Chennai
            </Link>
            <Link to="/lv-switchgear-distributor-chennai" className="underline opacity-85 hover:opacity-100">
              LV Switchgear Distributor Chennai
            </Link>
            <Link to="/industrial-automation-vfd-chennai" className="underline opacity-85 hover:opacity-100">
              PLC, HMI &amp; VFD Distributor Chennai
            </Link>
          </div>
          <div className="mt-6 flex w-full flex-col items-center justify-center border-t border-sky-200/15 py-4 md:flex-row md:justify-between">
            <Typography
              variant="small"
              className="mb-2 text-center font-normal text-blue-gray-900 md:mb-0"
            >
              &copy; {currentYear} <Link to="/">Smart Drives Automation</Link>. All Rights Reserved. ·{' '}
              <Link to="/privacy-policy" className="underline opacity-80 hover:opacity-100">
                Privacy Policy
              </Link>
            </Typography>
            <div className="flex items-center gap-5">
              <a
                href="https://www.linkedin.com/company/smart-drives-automation/home/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Smart Drives Automation on LinkedIn"
                className="inline-flex items-center gap-1.5 text-sm font-medium opacity-85 transition-opacity hover:opacity-100"
              >
                <FaLinkedin size={20} />
                <span>LinkedIn</span>
              </a>
              <Link to="/contact-us" className="text-sm font-semibold text-teal-400 hover:underline">
                Request a Quote →
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

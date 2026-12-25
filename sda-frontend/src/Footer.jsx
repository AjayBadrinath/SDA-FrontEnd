import { Typography } from '@material-tailwind/react';
import { Link } from 'react-router-dom';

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
      { name: 'Blogs & Insights', url: '/blogs' },
      { name: 'Contact Us', url: '/contact-us' },
    ],
  },
];

const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative w-full">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-1 justify-between gap-8 md:grid-cols-2">
          <div>
            <Typography variant="h5" className="mb-3 break-words text-2xl sm:text-3xl">
              Smart Drives Automation
            </Typography>
            <p className="footer-tagline">
              Industrial automation, LV switchgear, nVent HOFFMAN enclosures, and custom Control, Drive &amp; LV panel
              solutions since 2018.
            </p>
            <p className="footer-contact-line">
              Email:{' '}
              <a href="mailto:badri@sdrives.in" className="underline">
                badri@sdrives.in
              </a>
            </p>
            <p className="footer-contact-line">
              Location: Chennai, Tamil Nadu ·{' '}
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
        <div className="mt-10 flex w-full flex-col items-center justify-center border-t border-sky-200/15 py-4 md:flex-row md:justify-between">
          <Typography
            variant="small"
            className="mb-2 text-center font-normal text-blue-gray-900 md:mb-0"
          >
            &copy; {currentYear} <Link to="/">Smart Drives Automation</Link>. All Rights Reserved.
          </Typography>
          <Link to="/contact-us" className="text-sm font-semibold text-teal-400 hover:underline">
            Request a Quote →
          </Link>
        </div>
      </div>
    </footer>
  );
}

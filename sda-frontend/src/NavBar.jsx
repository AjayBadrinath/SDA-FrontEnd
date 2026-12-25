import { useEffect, useState } from 'react';
import 'tailwindcss/tailwind.css';
import sdaLogo from './assets/sdalogo.svg';
import { useMediaQuery } from 'react-responsive';
import { FaBars, FaTimes } from 'react-icons/fa';
import { Dropdown } from 'flowbite-react';
import { Link, useLocation } from 'react-router-dom';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const small = useMediaQuery({ query: '(max-width:800px)' });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const closeMenu = () => setOpen(false);
  const isActive = (path) => (pathname === path ? 'site-nav-link is-active' : 'site-nav-link');

  const menu = (
    <nav className={`site-nav ${small ? 'site-nav--mobile' : ''}`} aria-label="Main navigation">
      <Link to="/contact-us" className={isActive('/contact-us')} onClick={closeMenu}>
        Contact Us
      </Link>
      <Dropdown label="About Us" className="bg-inherit z-10000" dismissOnClick={true}>
        <Dropdown.Item as={Link} to="/companyprofile" onClick={closeMenu}>
          Company Profile
        </Dropdown.Item>
      </Dropdown>
      <Link to="/blogs" className={isActive('/blogs')} onClick={closeMenu}>
        Blogs
      </Link>
      <Dropdown label="Products" className="bg-inherit" dismissOnClick={true}>
        <Dropdown.Item as={Link} to="/lvswitchgear" onClick={closeMenu}>
          LV Switchgear
        </Dropdown.Item>
        <Dropdown.Item as={Link} to="/enclosures" onClick={closeMenu}>
          Enclosures
        </Dropdown.Item>
        <Dropdown.Item as={Link} to="/automationcontrol" onClick={closeMenu}>
          Automation &amp; Control
        </Dropdown.Item>
      </Dropdown>
      <Dropdown label="Solutions" className="bg-inherit" dismissOnClick={true}>
        <Dropdown.Item as={Link} to="/controlpanel" onClick={closeMenu}>
          Control Panels
        </Dropdown.Item>
        <Dropdown.Item as={Link} to="/lvpanel" onClick={closeMenu}>
          LV Panels
        </Dropdown.Item>
        <Dropdown.Item as={Link} to="/drivepanel" onClick={closeMenu}>
          Drive Panels
        </Dropdown.Item>
      </Dropdown>
    </nav>
  );

  return (
    <header className="site-header">
      <div className="site-brand">
        <Link to="/" onClick={closeMenu}>
          <img src={sdaLogo} className="site-logo" alt="Smart Drives Automation" />
        </Link>
      </div>
      <div className="site-title">
        <div className="font-mono uppercase text-white">
          <Link to="/" onClick={closeMenu}>
            <h3>Smart Drives Automation</h3>
          </Link>
        </div>
      </div>
      {small && (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="site-menu-button"
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      )}
      {(!small || open) && menu}
    </header>
  );
}

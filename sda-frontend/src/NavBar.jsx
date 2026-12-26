import { useEffect, useRef, useState } from 'react';
import 'tailwindcss/tailwind.css';
import sdaLogo from './assets/sdalogo.svg';
import { useMediaQuery } from 'react-responsive';
import { FaBars, FaChevronDown, FaTimes } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';

function NavDropdown({ label, items, isOpen, onToggle, onSelect, pathname }) {
  const hasActiveChild = items.some((item) => item.to === pathname);

  return (
    <div className="nav-dropdown">
      <button
        type="button"
        className={`site-nav-link nav-dropdown-trigger ${hasActiveChild || isOpen ? 'is-active' : ''}`}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span>{label}</span>
        <FaChevronDown className={`nav-chevron ${isOpen ? 'is-open' : ''}`} size={11} />
      </button>
      {isOpen && (
        <div className="nav-dropdown-menu" role="menu">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              role="menuitem"
              className={`nav-dropdown-item ${pathname === item.to ? 'is-active' : ''}`}
              onClick={onSelect}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const ABOUT_ITEMS = [{ label: 'Company Profile', to: '/companyprofile' }];
const PRODUCT_ITEMS = [
  { label: 'LV Switchgear', to: '/lvswitchgear' },
  { label: 'Enclosures', to: '/enclosures' },
  { label: 'Automation & Control', to: '/automationcontrol' },
];
const SOLUTION_ITEMS = [
  { label: 'Control Panels', to: '/controlpanel' },
  { label: 'LV Panels', to: '/lvpanel' },
  { label: 'Drive Panels', to: '/drivepanel' },
];

export default function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const headerRef = useRef(null);
  const { pathname } = useLocation();
  const small = useMediaQuery({ query: '(max-width:800px)' });

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeAll = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
  };

  const toggleDropdown = (name) => {
    setOpenDropdown((current) => (current === name ? null : name));
  };

  const isActive = (path) => (pathname === path ? 'site-nav-link is-active' : 'site-nav-link');

  const menu = (
    <nav className={`site-nav ${small ? 'site-nav--mobile' : ''}`} aria-label="Main navigation">
        <Link to="/contact-us" className={isActive('/contact-us')} onClick={closeAll}>
          Contact Us
        </Link>
          <NavDropdown
            label="About Us"
            items={ABOUT_ITEMS}
            isOpen={openDropdown === 'about'}
            onToggle={() => toggleDropdown('about')}
            onSelect={closeAll}
            pathname={pathname}
          />
          <Link to="/blogs" className={isActive('/blogs')} onClick={closeAll}>
            Blogs
          </Link>
          <Link to="/tools" className={isActive('/tools')} onClick={closeAll}>
            Tools
          </Link>
          <NavDropdown
            label="Products"
            items={PRODUCT_ITEMS}
            isOpen={openDropdown === 'products'}
            onToggle={() => toggleDropdown('products')}
            onSelect={closeAll}
            pathname={pathname}
          />
          <NavDropdown
            label="Solutions"
            items={SOLUTION_ITEMS}
            isOpen={openDropdown === 'solutions'}
            onToggle={() => toggleDropdown('solutions')}
            onSelect={closeAll}
            pathname={pathname}
          />
        </nav>
        );

        return (
          <header className="site-header" ref={headerRef}>
            <div className="site-brand">
                <Link to="/" onClick={closeAll}>
                  <img src={sdaLogo} className="site-logo" alt="Smart Drives Automation" />
                </Link>
            </div>
            <div className="site-title">
              <div className="font-mono uppercase text-white">
                  <Link to="/" onClick={closeAll}>
                    <h3>Smart Drives Automation</h3>
                  </Link>
              </div>
            </div>
            {small && (
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="site-menu-button"
                aria-label="Toggle navigation"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <FaTimes /> : <FaBars />}
              </button>
            )}
            {(!small || mobileOpen) && menu}
          </header>
          );
}

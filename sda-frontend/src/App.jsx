import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Home from './Home';
import NavBar from './NavBar';
import ChatBot from './ChatBot';

const VFD = lazy(() => import('./VFD'));
const AutoCntl = lazy(() => import('./AutoCntl'));
const Panel = lazy(() => import('./Panel'));
const CompanyProfile = lazy(() => import('./CompanyProfile'));
const ControlPanel = lazy(() => import('./ControlPanel'));
const DrivePanel = lazy(() => import('./DrivePanel'));
const LVPanel = lazy(() => import('./LVPanel'));
const ContactUs = lazy(() => import('./ContactUs'));
const Submitted = lazy(() => import('./Submitted'));
const Blogs = lazy(() => import('./Blogs'));
const BlogPost = lazy(() => import('./BlogPost'));
const BlogAdmin = lazy(() => import('./BlogAdmin'));
const BrandLandingPage = lazy(() => import('./BrandLandingPage'));
const EngineeringTools = lazy(() => import('./EngineeringTools'));
const PrivacyPolicy = lazy(() => import('./PrivacyPolicy'));
const NotFound = lazy(() => import('./NotFound'));

const PAGE_TITLES = {
  '/': 'Smart Drives Automation — Industrial Automation & Control Solutions',
  '/lvswitchgear': 'LV Switchgear | Smart Drives Automation',
  '/enclosures': 'Industrial Enclosures | Smart Drives Automation',
  '/automationcontrol': 'Automation & Control | Smart Drives Automation',
  '/controlpanel': 'Control Panels | Smart Drives Automation',
  '/drivepanel': 'Drive Panels | Smart Drives Automation',
  '/lvpanel': 'LV Panels | Smart Drives Automation',
  '/companyprofile': 'Company Profile | Smart Drives Automation',
  '/contact-us': 'Contact Us & Request a Quote | Smart Drives Automation',
  '/submitted': 'Enquiry Submitted | Smart Drives Automation',
  '/blogs': 'SDA Insights & Blogs | Smart Drives Automation',
  '/blog-admin': 'Content Management | Smart Drives Automation',
  '/Chat': 'SDA Assistant | Smart Drives Automation',
  '/nvent-hoffman-chennai': 'nVent HOFFMAN Authorised Channel Partner in Chennai | Smart Drives Automation',
  '/lv-switchgear-distributor-chennai': 'LV Switchgear Distributor in Chennai — Schneider, Siemens & ABB | Smart Drives Automation',
  '/industrial-automation-vfd-chennai': 'Industrial Automation, PLC, HMI & VFD Distributor in Chennai | Smart Drives Automation',
  '/tools': 'Free Industrial Engineering Calculators | Smart Drives Automation',
  '/privacy-policy': 'Privacy Policy | Smart Drives Automation',
};

function PageTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!pathname.startsWith('/blogs/')) {
      document.title = PAGE_TITLES[pathname] || 'Smart Drives Automation';
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <PageTitleManager />
      <NavBar />
      <Suspense fallback={<div className="route-loading">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="lvswitchgear" element={<VFD />} />
          <Route path="enclosures" element={<Panel />} />
          <Route path="Chat" element={<ChatBot />} />
          <Route path="automationcontrol" element={<AutoCntl />} />
          <Route path="companyprofile" element={<CompanyProfile />} />
          <Route path="controlpanel" element={<ControlPanel />} />
          <Route path="drivepanel" element={<DrivePanel />} />
          <Route path="lvpanel" element={<LVPanel />} />
          <Route path="contact-us" element={<ContactUs />} />
          <Route path="submitted" element={<Submitted />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="blogs/:slug" element={<BlogPost />} />
          <Route path="blog-admin" element={<BlogAdmin />} />
          <Route path="nvent-hoffman-chennai" element={<BrandLandingPage pageKey="nvent" />} />
          <Route path="lv-switchgear-distributor-chennai" element={<BrandLandingPage pageKey="switchgear" />} />
          <Route path="industrial-automation-vfd-chennai" element={<BrandLandingPage pageKey="automation" />} />
          <Route path="tools" element={<EngineeringTools />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="sda-frontend" element={<Home />} />
          <Route path="SDA-FrontEnd" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <ChatBot />
      <Analytics />
    </Router>
  );
}

export default App;

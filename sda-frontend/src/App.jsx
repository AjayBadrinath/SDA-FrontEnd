import { useEffect } from 'react';
import Home from './Home';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import VFD from './VFD';
import AutoCntl from './AutoCntl';
import Panel from './Panel';
import NavBar from './NavBar';
import CompanyProfile from './CompanyProfile';
import ControlPanel from './ControlPanel';
import DrivePanel from './DrivePanel';
import LVPanel from './LVPanel';
import ContactUs from './ContactUs';
import Submitted from './Submitted';
import ChatBot from './ChatBot';
import Blogs from './Blogs';
import BlogPost from './BlogPost';
import BlogAdmin from './BlogAdmin';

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
        <Route path="sda-frontend" element={<Home />} />
        <Route path="SDA-FrontEnd" element={<Home />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}

export default App;

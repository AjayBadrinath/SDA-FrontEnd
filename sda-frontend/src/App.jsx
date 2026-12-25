
import Home from './Home'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import VFD from './VFD'
import AutoCntl from './AutoCntl'
import Panel from './Panel'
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

function App() {


  return (
      <Router>
        <NavBar />
        <Routes>

          <Route path="/" element={<Home />}></Route>
          <Route path="lvswitchgear" element={<VFD />}>

          </Route>
          <Route path="enclosures" element={<Panel />}>

          </Route>
          <Route path="Chat" element={<ChatBot />}>

          </Route>

          <Route path="automationcontrol" element={<AutoCntl />}>

          </Route>

          <Route path="companyprofile" element={<CompanyProfile />}>

          </Route>
          <Route path="controlpanel" element={<ControlPanel />}>

          </Route>
          <Route path="drivepanel" element={<DrivePanel />}>

          </Route>
          <Route path="lvpanel" element={<LVPanel />}>

          </Route>
          <Route path="contact-us" element={<ContactUs />}>

          </Route>
          <Route path="submitted" element={<Submitted />}>

          </Route>
          <Route path="blogs" element={<Blogs />} />
          <Route path="blogs/:slug" element={<BlogPost />} />
          <Route path="blog-admin" element={<BlogAdmin />} />
          <Route path="sda-frontend" element={<Home />} />
          <Route path="SDA-FrontEnd" element={<Home />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Router>
      )
 /*
  return(
   <>

        <CompanyProfile />

      </>

      )
      */

  
  
}

      export default App

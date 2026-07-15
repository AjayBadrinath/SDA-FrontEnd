import React, {  useState } from 'react'
import 'tailwindcss/tailwind.css'
import sdaLogo  from './assets/sdalogo.svg'
import {useMediaQuery} from 'react-responsive'
import {FaBars} from 'react-icons/fa'

import { Dropdown } from 'flowbite-react';
import { Link } from 'react-router-dom';

export default function NavBar() {
  const [Open,setOpen]=useState(false)
  
  
  const small=useMediaQuery(
    {
      query:'(max-width:800px)'
    }
  )
  


  const menu=(
    <nav className={`site-nav ${small ? 'site-nav--mobile' : ''}`}>
    <button><Link to="/contact-us"> Contact Us</Link></button>
      <Dropdown label="About Us" class='bg-inherit z-10000' dismissOnClick={true}>
      <Link to="/companyprofile"> <Dropdown.Item>Company Profile</Dropdown.Item></Link>
      
      </Dropdown>
      <Link to="/blogs">Blogs</Link>
      <Dropdown label="Products" class='bg-inherit'  dismissOnClick={true}>
        
        
        <Dropdown.Item>
        <Link to="/lvswitchgear">LV SwitchGear</Link>
          </Dropdown.Item>
        <Dropdown.Item>
        <Link to="/enclosures">Enclosures</Link>
        </Dropdown.Item>
        <Dropdown.Item>
        <Link to="/automationcontrol">Automation&Control</Link>
          </Dropdown.Item>
        
        
      </Dropdown>
      <Dropdown label="Solutions" class='bg-inherit'  dismissOnClick={false}>
      <Link to="/controlpanel"> <Dropdown.Item >Control Panels</Dropdown.Item></Link>
      <Link to="/lvpanel">  <Dropdown.Item>LV Panels</Dropdown.Item></Link>
      <Link to="/drivepanel"> <Dropdown.Item>Drive Panels</Dropdown.Item></Link>
      </Dropdown>
    </nav>
  )
  return (
    
      
    <header className="site-header">
   
<div className="site-brand">
<Link to="/"><img src={sdaLogo}
            className="site-logo"
            
            alt="Smart Drives Automation"
            /></Link>
</div>
<div className="site-title">
        
        <div className="font-mono uppercase text-white">
        <Link to="/"> <h3>
            Smart Drives Automation
            </h3></Link>
        </div>
       

   </div>
   <>
    {small &&(
      <button onClick={()=>setOpen(!Open)} className="site-menu-button" aria-label="Toggle navigation" aria-expanded={Open}>
      <FaBars/>
    </button>
    )}
    {
      (!small || Open)&& menu
    }
      </>
</header>


  )
}

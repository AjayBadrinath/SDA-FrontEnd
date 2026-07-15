import React from 'react'
import Marquee from "react-fast-marquee";

import { motion } from "framer-motion";
import se from './assets/se.png';
import abb from './assets/abb.png';
import siemens from './assets/siemens.png';
import rockwell from './assets/rockwell.png'
export default function AutomationMarquee() {
  return (
    <div className="brand-marquee text-white text-center font-extrabold">
   <h2 className='mt-5 text-align: center'>Integrators For Major Brands </h2>
   
   <Marquee >
   <a href="https://www.se.com/ww/en/"><motion.img src={se} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
   <a href="https://www.rockwellautomation.com/"><motion.img src={rockwell} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
   <a href="https://www.siemens.com/global/en.html"><motion.img src={siemens} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
   <a href="https://global.abb/group/en"><motion.img src={abb} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
   </Marquee>

</div>
  )
}

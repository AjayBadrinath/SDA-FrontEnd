import React from 'react'
import Marquee from "react-fast-marquee";

import { motion } from "framer-motion";
import nvent from './assets/nvent.png';

export default function NventMarquee() {
  return (
    <div className="brand-marquee text-white text-center font-extrabold">
   <h2 className='mt-5 text-align: center'>Authorized Channel Partner  </h2>
   
   <Marquee play={false}>
   <a href="https://www.se.com/ww/en/"><motion.img src={nvent} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
      <h3 className='mt-5 text-align: center'>We Connect and Protect</h3>

   </Marquee>

</div>
  )
}

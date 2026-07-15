import React from 'react'
import Marquee from "react-fast-marquee";
import nVent  from './assets/nvent.png';
import BB  from './assets/bb.png';
import { motion } from "framer-motion";
export default function MainMarquee() {
  return (
    <div className="brand-marquee text-white text-center font-extrabold">
   <h2 className='mt-5 text-align: center'>Authorised channel Partners For </h2>
   
   <Marquee>
   <a href="https://hoffman.nvent.com/en-us/"><motion.img src={nVent} className='h-20 m-10 w-30'
   whileHover={{ scale: 1.5}}
   onHoverStart={e => {}}
   onHoverEnd={e => {}}
   /></a>
   
   </Marquee>

</div>
  )
}

import React from 'react'
import { Footer } from './Footer';
import {motion} from 'framer-motion'
import dp from './assets/dp.jpg'
 function DrivePanel() {

  return (
    <>
        <div 
        
        className='product-detail-page flex flex-col z-0 justify-center text-xl sm:text-3xl text-white text-center font-extrabold'
        
        transition={{ duration: 1 }}>
        <h2 className='mt-5 text-align: center'>Drive Panels</h2>
       <div className='mt-10'></div>
       
        <div className="product-detail-card shadow-[0_0_30px_aqua] z-0 m-auto mt-10 flex items-center">
        <img src={dp} className="product-detail-image" alt="Drive panel" />
        

        

</div>
<div className='mt-10'></div>

 </div>
 <hr></hr>

<Footer/>
</>
  )
}
export default DrivePanel;

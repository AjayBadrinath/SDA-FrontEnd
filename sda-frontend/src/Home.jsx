import { useRef } from 'react'

import './App.css'

import Hero1 from './Hero1'
import { Footer } from './Footer'

import MainMarquee from './MainMarquee'
import { SectionContext } from './SectionContext'

import ChatBot from './ChatBot'

export default function Home() {
    const se2=useRef(null);
  return (
    //<Hero logo={sdaLogo}/>
  
  <div className ='d1 z-100'>
  < div className='  flex  flex-col  w-full z-1000 '  >
   
   
  
  

    
    <MainMarquee/>
 
    <SectionContext.Provider value={se2}>
      <Hero1/>
    </SectionContext.Provider>
    <ChatBot/>
    <div className='values-section'>
       
    <section ref={se2} className="values-content z-0 flex justify-center bg-black" >
       
       <div className="values-grid p-0 bg-green-300">
 <div className="value-card shadow-[0_0_50px_red] rounded-3xl flex items-center">
    
 
 <div className="text-center text-black z-0 p-5">
 
 <h1 className="text-xl text-center font-extrabold z-0">
         Our Goal
     </h1>
     <p className="value-text font-mono mt-5">
  SDA’s goal is to provide customers with timely and quality sales and service support 
 with the latest technological innovations and competitive pricing to give customers the 
 most complete solution to their utmost satisfaction. 
     </p>
 
 
 </div>
 </div>
 <div className="value-card shadow-[0_0_50px_green] rounded-3xl flex items-center">
 
 <div className="text-center text-black z-0 p-5">
 
 <h1 className="text-xl text-center font-extrabold z-0">
         Our Values
     </h1>
     <p className="value-text font-mono mt-5">
     SDA will maintain its professional ethics and moral values and will leave no stone 
 unturned to assure complete client satisfaction. We believe in the power of team spirit 
 and team work.We will ensure an environment of mutual respect and professionalism 
 throughout. 
     </p>
 
 
 </div>
 </div>
 <div className="value-card shadow-[0_0_50px_blue] rounded-3xl flex items-center">
 
 <div className="text-center text-black z-auto p-5">
 
 <h1 className="text-xl text-center font-extrabold z-auto">
         Why SDA?
     </h1>
     <p className="value-text font-mono mt-5">
     At SDA, we believe in a unique philosophy toward providing industrial automation 
 services to our clients, backed by an unflinching dedication to its practice. The 
 essence of this is the following:
     </p>
     <ul className="font-mono text-sm mt-5">
       <li>
       Commitment to deliver
       </li>
       <li>
        Enter into hassle-free, trust-based and result-oriented relationships with stakeholders
 
       </li>
       <li>
       Be driven by customer requirements.
       </li>
     </ul>
     
 
 
 </div>
 </div>
 </div>
 
 </section>
 
 </div>
 <div>
    <br></br>
    <Footer></Footer>
 </div>
  
 
    </div>
    
     </div>
 
     
    
    
   )
  
}

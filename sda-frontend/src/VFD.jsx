import ProductCatalog from './ProductCatalog';
import siemenlvs from './assets/lvs/siemenlvs.jpg';
import lvs from './assets/lvs/lvschneider.jpg'
import abblvs from './assets/lvs/abblvs.jpg'
import se from './assets/se.png';
import siemens from './assets/siemens.png';
import abb from './assets/abb.png';
import { Footer } from './Footer';


 function VFD() {
  const products = [
    { image: siemenlvs, name: 'LV Switchgear & Control', description: 'Reliable protection, control and distribution solutions for industrial applications.' },
    { image: lvs, name: 'Schneider Electric Switchgear', description: 'Low-voltage switching and protection products for efficient operations.' },
    { image: abblvs, name: 'ABB Switchgear', description: 'Dependable low-voltage components designed for modern electrical systems.' },
  ];
  const brands = [
    { logo: se, name: 'Schneider Electric', detail: 'Authorised dealer for LV switchgear solutions' },
    { logo: siemens, name: 'Siemens', detail: 'Industrial low-voltage product support' },
    { logo: abb, name: 'ABB', detail: 'Low-voltage switchgear and control solutions' },
  ];
  return (
    <>
      <ProductCatalog category="lvswitchgear" title="LV Switchgear" description="Explore our low-voltage protection, switching and control product range." products={products} brands={brands} />
      <Footer />
    </>
  )
}
export default VFD;

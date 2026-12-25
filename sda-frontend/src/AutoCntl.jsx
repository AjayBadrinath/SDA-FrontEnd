import ProductCatalog from './ProductCatalog';
import siemenad from './assets/aandd/siemensad.jpg';
import schad from './assets/aandd/schad.jpg';
import rockwellad from './assets/aandd/rockwellad.jpg'
import abbad from './assets/aandd/abbad.jpg'
import { Footer } from './Footer';
import se from './assets/se.png';
import rockwell from './assets/rockwell.png';
import siemens from './assets/siemens.png';
import abb from './assets/abb.png';
 function AutoCntl() {
  const products = [
    { image: siemenad, name: 'Siemens Automation', description: 'Integrated automation products for precise and connected operations.' },
    { image: schad, name: 'Schneider Automation', description: 'Control and automation technology for efficient industrial systems.' },
    { image: rockwellad, name: 'Rockwell Automation', description: 'Smart manufacturing and industrial control components.' },
    { image: abbad, name: 'ABB Automation', description: 'Automation and control products for high-performance applications.' },
  ];
  const brands = [
    { logo: se, name: 'Schneider Electric', detail: 'Automation and control solutions' },
    { logo: rockwell, name: 'Rockwell Automation', detail: 'Industrial automation product support' },
    { logo: siemens, name: 'Siemens', detail: 'Factory automation and control solutions' },
    { logo: abb, name: 'ABB', detail: 'Industrial automation solutions' },
  ];
  return (
    <>
      <ProductCatalog category="automationcontrol" title="Automation & Control" description="Integrated industrial automation products for reliable, connected operations." products={products} brands={brands} />
      <Footer />
    </>
  )
}
export default AutoCntl;

import ProductCatalog from './ProductCatalog';
import nvent1 from './assets/enclosure/nvent1.jpg';
import nvent2 from './assets/enclosure/nvent2.jpg';
import nvent3 from './assets/enclosure/nvent3.jpg'
import nvent4 from './assets/enclosure/nvent4.jpg'
import { Footer } from './Footer';
import nvent from './assets/nvent.png';
import PartnerCertificateSection from './PartnerCertificateSection';
 function Panel() {
  const products = [
    { image: nvent1, name: 'Wall-Mount Enclosures', description: 'Protective industrial enclosures for dependable installations.' },
    { image: nvent2, name: 'Floor-Standing Enclosures', description: 'Flexible cabinet solutions for control and distribution applications.' },
    { image: nvent3, name: 'Modular Enclosure Systems', description: 'Scalable enclosure systems for demanding industrial environments.' },
    { image: nvent4, name: 'Industrial Cabinets', description: 'Robust protection for automation and electrical equipment.' },
  ];
  const brands = [
    { logo: nvent, name: 'nVent HOFFMAN', detail: 'Authorised channel partner for enclosures and protection' },
  ];
  return (
    <>
      <ProductCatalog category="enclosures" title="Enclosures" description="Industrial enclosure systems built to protect your equipment and operations." products={products} brands={brands} />
      <PartnerCertificateSection />
      <Footer />
    </>
  )
}
export default Panel;

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sanityCli from 'sanity/cli';

const { getCliClient } = sanityCli;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '../sda-frontend/src/assets');
const client = getCliClient({ apiVersion: '2024-07-01' });

const uploadedAssets = new Map();

async function uploadImage(relativePath) {
  if (uploadedAssets.has(relativePath)) {
    return uploadedAssets.get(relativePath);
  }
  const fullPath = path.join(assetsDir, relativePath);
  const filename = path.basename(fullPath);
  const asset = await client.assets.upload('image', fs.createReadStream(fullPath), { filename });
  const ref = {
    _type: 'image',
    asset: { _type: 'reference', _ref: asset._id },
  };
  uploadedAssets.set(relativePath, ref);
  console.log(`Uploaded image: ${relativePath}`);
  return ref;
}

const PRODUCTS = [
  // LV Switchgear
  {
    _id: 'product-siemens-lvs',
    name: 'LV Switchgear & Control',
    category: 'lvswitchgear',
    description: 'Reliable protection, control and distribution solutions for industrial applications.',
    imagePath: 'lvs/siemenlvs.jpg',
    order: 1,
  },
  {
    _id: 'product-schneider-lvs',
    name: 'Schneider Electric Switchgear',
    category: 'lvswitchgear',
    description: 'Low-voltage switching and protection products for efficient operations.',
    imagePath: 'lvs/lvschneider.jpg',
    order: 2,
  },
  {
    _id: 'product-abb-lvs',
    name: 'ABB Switchgear',
    category: 'lvswitchgear',
    description: 'Dependable low-voltage components designed for modern electrical systems.',
    imagePath: 'lvs/abblvs.jpg',
    order: 3,
  },
  // Enclosures
  {
    _id: 'product-nvent-wallmount',
    name: 'Wall-Mount Enclosures',
    category: 'enclosures',
    description: 'Protective industrial enclosures for dependable installations.',
    imagePath: 'enclosure/nvent1.jpg',
    order: 1,
  },
  {
    _id: 'product-nvent-floorstanding',
    name: 'Floor-Standing Enclosures',
    category: 'enclosures',
    description: 'Flexible cabinet solutions for control and distribution applications.',
    imagePath: 'enclosure/nvent2.jpg',
    order: 2,
  },
  {
    _id: 'product-nvent-modular',
    name: 'Modular Enclosure Systems',
    category: 'enclosures',
    description: 'Scalable enclosure systems for demanding industrial environments.',
    imagePath: 'enclosure/nvent3.jpg',
    order: 3,
  },
  {
    _id: 'product-nvent-cabinets',
    name: 'Industrial Cabinets',
    category: 'enclosures',
    description: 'Robust protection for automation and electrical equipment.',
    imagePath: 'enclosure/nvent4.jpg',
    order: 4,
  },
  // Automation & Control
  {
    _id: 'product-siemens-auto',
    name: 'Siemens Automation',
    category: 'automationcontrol',
    description: 'Integrated automation products for precise and connected operations.',
    imagePath: 'aandd/siemensad.jpg',
    order: 1,
  },
  {
    _id: 'product-schneider-auto',
    name: 'Schneider Automation',
    category: 'automationcontrol',
    description: 'Control and automation technology for efficient industrial systems.',
    imagePath: 'aandd/schad.jpg',
    order: 2,
  },
  {
    _id: 'product-rockwell-auto',
    name: 'Rockwell Automation',
    category: 'automationcontrol',
    description: 'Smart manufacturing and industrial control components.',
    imagePath: 'aandd/rockwellad.jpg',
    order: 3,
  },
  {
    _id: 'product-abb-auto',
    name: 'ABB Automation',
    category: 'automationcontrol',
    description: 'Automation and control products for high-performance applications.',
    imagePath: 'aandd/abbad.jpg',
    order: 4,
  },
];

const BRANDS = [
  {
    _id: 'brand-schneider',
    name: 'Schneider Electric',
    categories: ['lvswitchgear', 'automationcontrol'],
    detail: 'Authorised dealer for LV switchgear and automation solutions',
    logoPath: 'se.png',
    order: 1,
  },
  {
    _id: 'brand-siemens',
    name: 'Siemens',
    categories: ['lvswitchgear', 'automationcontrol'],
    detail: 'Industrial low-voltage and factory automation product support',
    logoPath: 'siemens.png',
    order: 2,
  },
  {
    _id: 'brand-abb',
    name: 'ABB',
    categories: ['lvswitchgear', 'automationcontrol'],
    detail: 'Low-voltage switchgear, control and automation solutions',
    logoPath: 'abb.png',
    order: 3,
  },
  {
    _id: 'brand-rockwell',
    name: 'Rockwell Automation',
    categories: ['automationcontrol'],
    detail: 'Industrial automation product support',
    logoPath: 'rockwell.png',
    order: 4,
  },
  {
    _id: 'brand-nvent',
    name: 'nVent HOFFMAN',
    categories: ['enclosures'],
    detail: 'Authorised channel partner for enclosures and protection',
    logoPath: 'nvent.png',
    order: 1,
  },
];

const SOLUTION_PANELS = [
  {
    _id: 'panel-control',
    panelType: 'controlpanel',
    title: 'Control Panels',
    description: '',
    imagePath: 'cp.jpg',
  },
  {
    _id: 'panel-drive',
    panelType: 'drivepanel',
    title: 'Drive Panels',
    description: '',
    imagePath: 'dp.jpg',
  },
  {
    _id: 'panel-lv',
    panelType: 'lvpanel',
    title: 'LV Panels',
    description: '',
    imagePath: 'mcc.jpg',
  },
];

const HERO_SLIDES = [
  {
    _id: 'hero-slide-1',
    heading: 'Auto Mobile OEM & EU',
    caption: 'Key Focus in Industrial Automation.',
    imagePath: 'automation.png',
    order: 1,
  },
  {
    _id: 'hero-slide-2',
    heading: 'SS Enclosures',
    caption: '',
    imagePath: 'F&b.png',
    order: 2,
  },
  {
    _id: 'hero-slide-3',
    heading: 'Electrical Automation Products',
    caption: 'LV Switchgear and Factory Automation Products with Protection Cabinet',
    imagePath: 'Process.png',
    order: 3,
  },
  {
    _id: 'hero-slide-4',
    heading: 'Electrical Automation Products',
    caption: 'Electrical Cabinets And Motors',
    imagePath: 'material.png',
    order: 4,
  },
];

async function run() {
  console.log('Importing existing Products, Brands, Solution Panels, and Hero Slides into Sanity...');

  for (const item of PRODUCTS) {
    const image = await uploadImage(item.imagePath);
    await client.createIfNotExists({
      _id: item._id,
      _type: 'product',
      name: item.name,
      category: item.category,
      description: item.description,
      image,
      order: item.order,
    });
  }

  for (const item of BRANDS) {
    const logo = await uploadImage(item.logoPath);
    await client.createIfNotExists({
      _id: item._id,
      _type: 'brand',
      name: item.name,
      categories: item.categories,
      detail: item.detail,
      logo,
      order: item.order,
    });
  }

  for (const item of SOLUTION_PANELS) {
    const image = await uploadImage(item.imagePath);
    await client.createIfNotExists({
      _id: item._id,
      _type: 'solutionPanel',
      panelType: item.panelType,
      title: item.title,
      description: item.description,
      image,
    });
  }

  for (const item of HERO_SLIDES) {
    const image = await uploadImage(item.imagePath);
    await client.createIfNotExists({
      _id: item._id,
      _type: 'heroSlide',
      heading: item.heading,
      caption: item.caption,
      image,
      order: item.order,
    });
  }

  console.log('Done! Refresh https://sdrives.sanity.studio to see all imported items.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { useEffect, useState } from 'react';
import { fetchCatalogByCategory, urlFor } from './sanityClient';

export default function ProductCatalog({ category, title, description, products, brands }) {
  const [activeTab, setActiveTab] = useState('products');
  const [cmsProducts, setCmsProducts] = useState([]);
  const [cmsBrands, setCmsBrands] = useState([]);

  useEffect(() => {
    if (!category) return;
    let active = true;
    fetchCatalogByCategory(category)
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          setCmsProducts(
            data.products.map((item) => ({
              name: item.name,
              description: item.description,
              image: item.image ? urlFor(item.image).width(800).auto('format').url() : '',
            }))
          );
        }
        if (Array.isArray(data.brands) && data.brands.length > 0) {
          setCmsBrands(
            data.brands.map((item) => ({
              name: item.name,
              detail: item.detail,
              logo: item.logo ? urlFor(item.logo).width(400).auto('format').url() : '',
            }))
          );
        }
      })
      .catch(() => {
        // Keep static fallback items if Sanity is unreachable
      });
    return () => {
      active = false;
    };
  }, [category]);

  const displayedProducts = cmsProducts.length > 0 ? cmsProducts : products;
  const displayedBrands = cmsBrands.length > 0 ? cmsBrands : brands;

  return (
    <main className="catalog-page">
      <section className="catalog-shell" aria-labelledby="catalog-title">
        <header className="catalog-header">
          <p className="catalog-eyebrow">SDA PRODUCT CATALOGUE</p>
          <h1 id="catalog-title">{title}</h1>
          <p>{description}</p>
        </header>

        <div className="catalog-tabs" role="tablist" aria-label={`${title} catalogue`}>
          <button
            className={activeTab === 'products' ? 'is-active' : ''}
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button
            className={activeTab === 'brands' ? 'is-active' : ''}
            type="button"
            role="tab"
            aria-selected={activeTab === 'brands'}
            onClick={() => setActiveTab('brands')}
          >
            Brands
          </button>
        </div>

        {activeTab === 'products' ? (
          <div className="catalog-grid" role="tabpanel">
            {displayedProducts.map((product) => (
              <article className="catalog-card" key={product.name}>
                <div className="catalog-image-wrap">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="catalog-card-copy">
                  <h2>{product.name}</h2>
                  <p>{product.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="brand-grid" role="tabpanel">
            {displayedBrands.map((brand) => (
              <article className="brand-card" key={brand.name}>
                <img src={brand.logo} alt={`${brand.name} logo`} />
                <div>
                  <h2>{brand.name}</h2>
                  <p>{brand.detail || 'Authorised product and solution support'}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

import { useState } from 'react';

export default function ProductCatalog({ title, description, products, brands }) {
  const [activeTab, setActiveTab] = useState('products');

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
            {products.map((product) => (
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
            {brands.map((brand) => (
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

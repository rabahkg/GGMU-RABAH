import React, { useState, useEffect } from 'react';
import { FaShoppingCart, FaCoffee, FaGift, FaWineBottle, FaTshirt } from 'react-icons/fa';
import './Store.css';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const url = category === 'All' ? '/api/store/products' : `/api/store/products?category=${category}`;
    fetch(url)
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Error fetching products:', err));
  }, [category]);

  const handleAddToCart = (product) => {
    setToast(<><FaShoppingCart /> {product.name} added to your cart!</>);
    setTimeout(() => setToast(null), 3000);
  }

  const categories = ['All', 'Jersey', 'Mug', 'Waterbottle', 'Accessories', 'Clothing', 'Training'];

  return (
    <div className="store-page">
      {toast && <div className="toast">{toast}</div>}

      <div className="page-hero store-hero">
        <div className="page-hero-content container">
          <span className="label">Official Merchandise</span>
          <h1>THE <span>MEGASHORE</span></h1>
          <p>Get the latest kits, collectibles, and fan gear. Wear the badge with pride.</p>
        </div>
        <div className="page-hero-decor">STORE</div>
      </div>

      <section className="section-sm store-filters-section">
        <div className="container">
          <div className="filters-bar">
            <span className="filter-label">Categories:</span>
            <div className="category-scroll">
              {categories.map(cat => (
                <button 
                  key={cat} 
                  className={`filter-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section store-grid-section">
        <div className="container">
          <div className="products-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-img-wrapper" style={{ '--accent': product.color }}>
                  <div className="product-badge">{product.badge}</div>
                  <div className="product-placeholder-img">
                    <span className="product-icon">
                      {product.category === 'Jersey' ? <FaTshirt /> : 
                       product.category === 'Mug' ? <FaCoffee /> : 
                       product.category === 'Waterbottle' ? <FaWineBottle /> : <FaGift />}
                    </span>
                  </div>
                </div>
                <div className="product-info">
                  <div className="product-meta">
                    <span className="p-cat">{product.category}</span>
                    <span className="p-price">£{product.price}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p className="p-desc">{product.description}</p>
                  <div className="p-sizes">
                    {product.sizes.map(size => (
                      <span key={size} className="size-chip">{size}</span>
                    ))}
                  </div>
                  <button 
                    className="btn btn-classic-modern btn-red product-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm store-banner">
        <div className="container">
          <div className="banner-card">
            <div className="banner-text">
              <h3>JOIN UNITED DIRECT</h3>
              <p>Sign up now for 10% off your first order plus exclusive member-only product drops.</p>
            </div>
            <div className="banner-form">
              <input type="email" placeholder="Your email address" />
              <button className="btn btn-classic-modern btn-gold">Join Now</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Store;

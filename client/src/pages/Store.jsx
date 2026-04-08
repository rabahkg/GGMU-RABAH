import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaCoffee, FaGift, FaWineBottle, FaTshirt, FaSearch, FaFilter, FaSortAmountDown } from 'react-icons/fa';
import './Store.css';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('Newest');
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const url = category === 'All' ? '/api/store/products' : `/api/store/products?category=${category}`;
    fetch(url)
      .then(res => res.json())
      .then(data => {
        let filtered = data;
        if (searchTerm) {
          filtered = data.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        
        if (sortOrder === 'Price: Low to High') {
          filtered.sort((a,b) => a.price - b.price);
        } else if (sortOrder === 'Price: High to Low') {
          filtered.sort((a,b) => b.price - a.price);
        }
        
        setProducts(filtered);
      })
      .catch(err => console.error('Error fetching products:', err));
  }, [category, searchTerm, sortOrder]);

  const handleAddToCart = (product, selectedSize) => {
    if (!user) {
      setToast('Please login to add items to your cart!');
      setTimeout(() => navigate('/login', { state: { from: location.pathname } }), 1500);
      return;
    }
    if ((product.category === 'Jersey' || product.category === 'Clothing') && !selectedSize) {
      setToast('Please select a size first!');
      setTimeout(() => setToast(null), 3000);
      return;
    }
    addToCart({ ...product, type: 'product', size: selectedSize });
    setToast(<><FaShoppingCart /> {product.name} {selectedSize ? `(${selectedSize})` : ''} added to your global cart!</>);
    setTimeout(() => setToast(null), 3000);
  }

  const handleBuyNow = (product, selectedSize) => {
    if (!user) {
      setToast('Please login to purchase products!');
      setTimeout(() => navigate('/login', { state: { from: location.pathname } }), 1500);
      return;
    }
    if ((product.category === 'Jersey' || product.category === 'Clothing') && !selectedSize) {
      setToast('Please select a size first!');
      setTimeout(() => setToast(null), 3000);
      return;
    }
    addToCart({ ...product, type: 'product', size: selectedSize });
    setToast('Redirecting to Payment Portal...');
    setTimeout(() => {
      setToast(null);
      navigate('/checkout');
    }, 1500);
  }

  const categories = ['All', 'Jersey', 'Mug', 'Waterbottle', 'Accessories', 'Clothing', 'Training'];

  return (
    <div className="store-page">
      {toast && <div className="global-toast">{toast}</div>}

      <div className="page-hero store-hero">
        <div className="page-hero-content container">
          <span className="label">Official Merchandise</span>
          <h1>THE <span>MEGASTORE</span></h1>
          <p>Get the latest kits, collectibles, and fan gear. Wear the badge with pride.</p>
        </div>
        <div className="page-hero-decor">STORE</div>
      </div>

      <section className="section-sm store-filters-section">
        <div className="container">
          <div className="store-controls">
            <div className="search-box">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="sort-box">
              <FaSortAmountDown />
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="filters-bar">
            <span className="filter-label"><FaFilter /> Categories:</span>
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
              <ProductItem 
                key={product.id} 
                product={product} 
                onAddToCart={handleAddToCart} 
                onBuyNow={handleBuyNow} 
                onClick={() => navigate(`/product/${product.id}`)} 
              />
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

const ProductItem = ({ product, onAddToCart, onBuyNow, onClick }) => {
  const [selectedSize, setSelectedSize] = useState('');

  return (
    <div className="product-card">
      <div className="product-img-wrapper" style={{ '--accent': product.color }} onClick={onClick}>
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
        <h3 onClick={onClick} style={{cursor: 'pointer'}}>{product.name}</h3>
        <p className="p-desc">{product.description}</p>
        
        {product.sizes && product.sizes.length > 0 && product.sizes[0] !== 'One Size' && (
          <div className="p-sizes">
            {product.sizes.map(size => (
              <button 
                key={size} 
                className={`size-chip-btn ${selectedSize === size ? 'selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        <div className="product-card-actions">
          <button 
            className="btn btn-outline product-btn-icon"
            onClick={(e) => { e.stopPropagation(); onAddToCart(product, selectedSize); }}
            title="Add to Cart"
          >
            <FaShoppingCart />
          </button>
          <button 
            className="btn btn-classic-modern btn-red product-btn-main"
            onClick={(e) => { e.stopPropagation(); onBuyNow(product, selectedSize); }}
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default Store;

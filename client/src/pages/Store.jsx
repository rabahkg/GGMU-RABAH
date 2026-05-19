import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaCoffee, FaGift, FaWineBottle, FaTshirt, FaSearch, FaFilter, FaSortAmountDown, FaArrowRight, FaChevronRight } from 'react-icons/fa';
import './Store.css';

const Store = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('Newest');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const url = category === 'All' 
      ? `/api/store/products` 
      : `/api/store/products?category=${category}`;
    
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Store fetch failed');
        return res.json();
      })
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
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setProducts([]);
        setLoading(false);
      });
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
    setToast(
      <div className="toast-with-action">
        <span><FaShoppingCart /> {product.name} {selectedSize ? `(${selectedSize})` : ''} added!</span>
        <button className="toast-action-btn" onClick={() => navigate('/checkout')}>GO TO BAG</button>
      </div>
    );
    setTimeout(() => setToast(null), 5000);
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  if (loading) return (
    <div className="store-loading-screen">
      <div className="crest-spinner"></div>
      <p>FETCHING OFFICIAL MERCHANDISE...</p>
    </div>
  );

  return (
    <div className="store-page">
      <AnimatePresence>
        {toast && (
          <motion.div 
            className="global-toast"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="page-hero store-hero">
        <div className="page-hero-overlay"></div>
        <div className="page-hero-content container">
          <motion.span 
            className="label"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            OFFICIAL MERCHANDISE
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            THE <span>MEGASTORE</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Experience the prestige. Wear the legacy of the Red Devils.
          </motion.p>
        </div>
      </div>

      <section className="store-controls-section">
        <div className="container">
          {cartItems.length > 0 && (
            <motion.div 
              className="store-cart-alert"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>You have {cartItems.length} item(s) in your bag.</p>
              <button className="btn-premium btn-sm" onClick={() => navigate('/checkout')}>GO TO CHECKOUT</button>
            </motion.div>
          )}
          <div className="store-controls-grid">
            <div className="search-wrapper">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Find your favorite gear..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="filter-wrapper">
              <div className="category-list">
                {categories.map(cat => (
                  <button 
                    key={cat} 
                    className={`cat-btn ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="sort-wrapper">
              <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                <option>Newest Arrivals</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="section products-section">
        <div className="container">
          <motion.div 
            className="products-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode='popLayout'>
              {products.map(product => (
                <ProductItem 
                  key={product.id} 
                  product={product} 
                  onAddToCart={handleAddToCart} 
                  onBuyNow={handleBuyNow} 
                  onClick={() => navigate(`/product/${product.id}`)} 
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <section className="section-sm store-newsletter">
        <div className="container">
          <div className="newsletter-card">
            <div className="nl-content">
              <h3>JOIN UNITED DIRECT</h3>
              <p>Sign up now for 10% off your first order plus exclusive member-only product drops.</p>
              <div className="nl-form">
                <input type="email" placeholder="Email address" />
                <button className="btn-premium">
                  <span>JOIN NOW</span>
                  <FaChevronRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const ProductItem = React.forwardRef(({ product, onAddToCart, onBuyNow, onClick }, ref) => {
  const [selectedSize, setSelectedSize] = useState('');

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      ref={ref}
      className="product-card"
      variants={itemVariants}
      layout
    >
      <div className="product-img-box" onClick={onClick}>
        {product.badge && <div className="product-badge">{product.badge}</div>}
        <div className="product-visual">
          <span className="p-icon">
            {product.category === 'Jersey' ? <FaTshirt /> : 
             product.category === 'Mug' ? <FaCoffee /> : 
             product.category === 'Waterbottle' ? <FaWineBottle /> : <FaGift />}
          </span>
        </div>
        <div className="product-overlay-actions">
           <button 
            className="action-btn"
            onClick={(e) => { e.stopPropagation(); onAddToCart(product, selectedSize); }}
          >
            <FaShoppingCart />
          </button>
        </div>
      </div>

      <div className="product-details">
        <div className="p-meta">
          <span className="p-category">{product.category}</span>
          <span className="p-price">£{product.price}</span>
        </div>
        <h3 onClick={onClick}>{product.name}</h3>
        
        {product.sizes && product.sizes.length > 0 && product.sizes[0] !== 'One Size' && (
          <div className="p-sizes-box">
            {product.sizes.map(size => (
              <button 
                key={size} 
                className={`size-btn ${selectedSize === size ? 'active' : ''}`}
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

        <button 
          className="btn-premium btn-w-full"
          onClick={(e) => { e.stopPropagation(); onBuyNow(product, selectedSize); }}
        >
          <span>BUY NOW</span>
          <FaArrowRight />
        </button>
      </div>
    </motion.div>
  );
});

ProductItem.displayName = 'ProductItem';

export default Store;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaChevronLeft, FaShieldAlt, FaTruck, FaUndoAlt, FaInfoCircle, FaArrowRight, FaCheck } from 'react-icons/fa';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`/api/store/products/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Product fetch failed');
        return res.json();
      })
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("DETAIL_FETCH_ERROR:", err);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if ((product.category === 'Jersey' || product.category === 'Clothing') && !selectedSize) {
      alert('Please select a size first!');
      return;
    }
    addToCart({ ...product, type: 'product', size: selectedSize });
    navigate('/checkout');
  };

  if (loading) return (
    <div className="detail-loading-screen">
      <div className="crest-spinner"></div>
      <p>FETCHING PRODUCT DATA...</p>
    </div>
  );

  if (!product) return <div className="detail-error">Product not found</div>;

  return (
    <motion.div 
      className="product-detail-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="container">
        <motion.button 
          className="back-btn-p" 
          onClick={() => navigate('/store')}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <FaChevronLeft /> <span>RETURN TO STORE</span>
        </motion.button>

        <div className="detail-grid-p">
          {/* IMAGE SECTION */}
          <motion.div 
            className="image-section-p"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="main-image-box">
               <div className="p-visual-large">
                  {product.category === 'Jersey' ? '👕' : product.category === 'Mug' ? '☕' : '📦'}
               </div>
               <div className="p-accent-bg" style={{ background: product.color || 'var(--mufc-red)' }}></div>
            </div>
            
            {product.category === 'Jersey' && (
              <div className="specs-card-p">
                 <div className="specs-header">
                    <FaInfoCircle /> <span>PRODUCT SPECIFICATIONS</span>
                 </div>
                 <div className="specs-grid">
                    <div className="spec-row"><span>FABRIC</span> <span>AEROREADY 100% PES</span></div>
                    <div className="spec-row"><span>ORIGIN</span> <span>OFFICIAL MERCHANDISE</span></div>
                    <div className="spec-row"><span>FIT</span> <span>ATHLETIC PERFORMANCE</span></div>
                 </div>
              </div>
            )}
          </motion.div>

          {/* INFO SECTION */}
          <motion.div 
            className="info-section-p"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="p-label-badge">{product.category}</span>
            <h1 className="p-title-large">{product.name}</h1>
            <div className="p-price-large">£{product.price}</div>
            
            <div className="p-desc-p">
              <p>{product.description}</p>
              <p className="p-long-p">
                Embrace the legacy of Old Trafford with this authentic {product.name.toLowerCase()}. 
                Designed for performance and styled for the streets, this collection piece features 
                the iconic Manchester United crest and premium finishings. 
                Whether you're in the Stretford End or halfway across the globe, 
                this is how you show your colors.
              </p>
            </div>

            {product.sizes && product.sizes.length > 0 && product.sizes[0] !== 'One Size' && (
              <div className="p-sizes-section">
                <h3>SELECT YOUR SIZE</h3>
                <div className="p-size-grid">
                  {product.sizes.map(size => (
                    <button 
                      key={size} 
                      className={`p-size-box ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                      {selectedSize === size && <FaCheck className="size-check" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-actions-p">
              <button className="btn-premium btn-xl" onClick={handleAddToCart}>
                <span>BUY NOW & CHECKOUT</span>
                <FaArrowRight />
              </button>
            </div>

            <div className="p-trust-grid">
              <div className="trust-box">
                <FaShieldAlt />
                <div className="trust-t">
                  <h4>AUTHENTIC</h4>
                  <p>100% Genuine MUFC</p>
                </div>
              </div>
              <div className="trust-box">
                <FaTruck />
                <div className="trust-t">
                  <h4>EXPRESS</h4>
                  <p>Global Tracked Shipping</p>
                </div>
              </div>
              <div className="trust-box">
                <FaUndoAlt />
                <div className="trust-t">
                  <h4>RETURNS</h4>
                  <p>30-Day Policy</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetail;

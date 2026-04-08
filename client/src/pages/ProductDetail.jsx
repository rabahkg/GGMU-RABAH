import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaChevronLeft, FaShieldAlt, FaTruck, FaUndoAlt, FaInfoCircle } from 'react-icons/fa';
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
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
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
    navigate('/checkout'); // Go to checkout immediately on detail page "Buy"
  };

  if (loading) return <div className="detail-loading">Loading Product...</div>;
  if (!product) return <div className="detail-error">Product not found</div>;

  return (
    <div className="product-detail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/store')}>
          <FaChevronLeft /> Back to Store
        </button>

        <div className="detail-grid">
          <div className="detail-image-section">
            <div className="detail-img-box" style={{ '--accent': product.color }}>
              <div className="detail-placeholder-icon">
                {product.category === 'Jersey' ? '👕' : product.category === 'Mug' ? '☕' : '📦'}
              </div>
            </div>
            {product.category === 'Jersey' && (
              <div className="size-guide-card">
                <h3><FaInfoCircle /> Size Guide & Care</h3>
                <p>Official matchday fabric. Breathable 100% recycled polyester mesh. Machine wash cold.</p>
                <table className="size-table">
                  <thead>
                    <tr><th>Size</th><th>Chest (in)</th><th>Waist (in)</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>S</td><td>34-37</td><td>30-32</td></tr>
                    <tr><td>M</td><td>37-40</td><td>32-35</td></tr>
                    <tr><td>L</td><td>40-44</td><td>35-39</td></tr>
                    <tr><td>XL</td><td>44-48</td><td>39-43</td></tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="detail-info-section">
            <span className="detail-category">{product.category}</span>
            <h1 className="detail-title">{product.name}</h1>
            <div className="detail-price">£{product.price}</div>
            
            <p className="detail-description">{product.description}</p>
            <p className="detail-long-text">
              Embrace the legacy of Old Trafford with this authentic {product.name.toLowerCase()}. 
              Designed for performance and styled for the streets, this collection piece features 
              the iconic Manchester United crest and premium finishings. 
              Whether you're in the Stretford End or halfway across the globe, 
              this is how you show your colors.
            </p>

            {product.sizes && product.sizes.length > 0 && product.sizes[0] !== 'One Size' && (
              <div className="detail-sizes">
                <h3>Select Size</h3>
                <div className="size-options">
                  {product.sizes.map(size => (
                    <button 
                      key={size} 
                      className={`detail-size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-actions">
              <button className="btn btn-classic-modern btn-red buy-now-btn" onClick={handleAddToCart}>
                <FaShoppingCart /> Buy Now & Checkout
              </button>
            </div>

            <div className="detail-trust-badges">
              <div className="trust-item"><FaShieldAlt /> <span>Official Club Product</span></div>
              <div className="trust-item"><FaTruck /> <span>Global Delivery</span></div>
              <div className="trust-item"><FaUndoAlt /> <span>30-Day Returns</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

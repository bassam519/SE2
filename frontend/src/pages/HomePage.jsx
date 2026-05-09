import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { productAPI } from '../services/api'
import { ShoppingBag, Star, Zap, Shield, Truck } from 'lucide-react'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productAPI.getAll(0, 8).then(r => setProducts(r.data.data?.content || [])).finally(() => setLoading(false))
  }, [])

  const features = [
    { icon: <Zap size={24} />, title: 'Lightning Fast', desc: 'Orders processed in seconds with real-time updates' },
    { icon: <Shield size={24} />, title: 'Secure Payments', desc: 'Bank-grade encryption for all transactions' },
    { icon: <Truck size={24} />, title: 'Fast Delivery', desc: 'Track your orders every step of the way' },
    { icon: <Star size={24} />, title: 'Top Rated', desc: 'Verified reviews from real customers' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">✨ Premium E-Commerce Platform</div>
          <h1 className="hero-title">
            Shop Smarter,<br /><span>Live Better</span>
          </h1>
          <p className="hero-desc">
            Discover thousands of products from top brands. Secure payments,
            fast delivery, and a seamless shopping experience.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary">
              <ShoppingBag size={18} /> Browse Products
            </Link>
            <Link to="/register" className="btn btn-secondary">Get Started Free</Link>
          </div>
          <div className="hero-stats">
            <div><div className="hero-stat-value">10K+</div><div className="hero-stat-label">Products</div></div>
            <div><div className="hero-stat-value">50K+</div><div className="hero-stat-label">Customers</div></div>
            <div><div className="hero-stat-value">99%</div><div className="hero-stat-label">Satisfaction</div></div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <div key={i} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{ padding: 12, borderRadius: 12, background: 'rgba(99,102,241,0.1)', color: 'var(--accent-light)', flexShrink: 0 }}>{f.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured <span className="gradient-text">Products</span></h2>
              <p className="section-subtitle">Handpicked favorites just for you</p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm">View All →</Link>
          </div>
          {loading ? (
            <div className="loading"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function ProductCard({ product }) {
  const EMOJIS = ['📦', '🎮', '👗', '🏠', '⚡', '🎨', '📚', '🔧']
  const emoji = EMOJIS[product.id % EMOJIS.length]
  return (
    <div className="product-card card-hover">
      {product.imageUrl
        ? <img src={product.imageUrl} alt={product.name} className="product-img" />
        : <div className="product-img-placeholder">{emoji}</div>}
      <div className="product-info">
        <div className="product-category">{product.categoryName || 'General'}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>
        <div className="product-stock">
          {product.stock > 0
            ? <span style={{ color: 'var(--success)' }}>✓ In Stock ({product.stock})</span>
            : <span style={{ color: 'var(--danger)' }}>Out of Stock</span>}
        </div>
      </div>
      <div className="product-actions">
        <Link to={`/products/${product.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>View Details</Link>
      </div>
    </div>
  )
}

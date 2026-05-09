import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { productAPI, orderAPI } from '../services/api'
import { setCart } from '../store/cartSlice'
import toast from 'react-hot-toast'
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'

const EMOJIS = ['📦', '🎮', '👗', '🏠', '⚡', '🎨', '📚', '🔧']

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ name: '', category: '', minPrice: '', maxPrice: '' })
  const { token } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    productAPI.getCategories().then(r => setCategories(r.data.data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { page, size: 12, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) }
    const hasFilter = filters.name || filters.category || filters.minPrice || filters.maxPrice
    const req = hasFilter ? productAPI.search(params) : productAPI.getAll(page, 12)
    req.then(r => {
      const d = r.data.data
      setProducts(d?.content || [])
      setTotalPages(d?.totalPages || 1)
    }).finally(() => setLoading(false))
  }, [page, filters])

  const addToCart = async (productId) => {
    if (!token) { toast.error('Please login to add items to cart'); return }
    try {
      const res = await orderAPI.addToCart({ productId, quantity: 1 })
      dispatch(setCart(res.data.data))
      toast.success('Added to cart! 🛒')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add to cart') }
  }

  return (
    <div className="page">
      <div style={{ marginBottom: 32 }}>
        <h1 className="section-title">All <span className="gradient-text">Products</span></h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Discover our full collection</p>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 40, width: '100%' }} placeholder="Search products..." value={filters.name}
            onChange={e => { setFilters(f => ({ ...f, name: e.target.value })); setPage(0) }} />
        </div>
        <select className="form-input" style={{ minWidth: 160 }} value={filters.category}
          onChange={e => { setFilters(f => ({ ...f, category: e.target.value })); setPage(0) }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="form-input" style={{ width: 120 }} placeholder="Min $" type="number" value={filters.minPrice}
          onChange={e => { setFilters(f => ({ ...f, minPrice: e.target.value })); setPage(0) }} />
        <input className="form-input" style={{ width: 120 }} placeholder="Max $" type="number" value={filters.maxPrice}
          onChange={e => { setFilters(f => ({ ...f, maxPrice: e.target.value })); setPage(0) }} />
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <>
          <div className="products-grid">
            {products.length === 0
              ? <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                  <div className="empty-icon">🔍</div>
                  <div className="empty-title">No products found</div>
                  <div className="empty-desc">Try adjusting your search filters</div>
                </div>
              : products.map(p => (
                <div key={p.id} className="product-card card-hover">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="product-img" />
                    : <div className="product-img-placeholder">{EMOJIS[p.id % EMOJIS.length]}</div>}
                  <div className="product-info">
                    <div className="product-category">{p.categoryName || 'General'}</div>
                    <div className="product-name">{p.name}</div>
                    <div className="product-price">${parseFloat(p.price).toFixed(2)}</div>
                    <div className="product-stock">
                      {p.stock > 0
                        ? <span style={{ color: 'var(--success)' }}>✓ In Stock ({p.stock})</span>
                        : <span style={{ color: 'var(--danger)' }}>Out of Stock</span>}
                    </div>
                  </div>
                  <div className="product-actions">
                    <Link to={`/products/${p.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Details</Link>
                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }} disabled={p.stock === 0} onClick={() => addToCart(p.id)}>Add to Cart</button>
                  </div>
                </div>
              ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}><ChevronLeft size={16} /></button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} className={`page-btn ${i === page ? 'active' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
              <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}><ChevronRight size={16} /></button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

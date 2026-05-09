import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { productAPI, orderAPI } from '../services/api'
import { setCart } from '../store/cartSlice'
import toast from 'react-hot-toast'
import { ShoppingCart, Star, ArrowLeft } from 'lucide-react'

export default function ProductDetailPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const { token, user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([productAPI.getOne(id), productAPI.getReviews(id)])
      .then(([pr, rr]) => { setProduct(pr.data.data); setReviews(rr.data.data || []) })
      .finally(() => setLoading(false))
  }, [id])

  const addToCart = async () => {
    if (!token) { toast.error('Please login'); return }
    try {
      const res = await orderAPI.addToCart({ productId: parseInt(id), quantity: qty })
      dispatch(setCart(res.data.data))
      toast.success('Added to cart! 🛒')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const submitReview = async e => {
    e.preventDefault()
    if (!token) { toast.error('Please login'); return }
    setSubmitting(true)
    try {
      await productAPI.addReview(id, reviewForm)
      const rr = await productAPI.getReviews(id)
      setReviews(rr.data.data || [])
      setReviewForm({ rating: 5, comment: '' })
      toast.success('Review submitted!')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSubmitting(false) }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!product) return <div className="page"><div className="empty-state"><div className="empty-icon">😕</div><div className="empty-title">Product not found</div></div></div>

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null

  return (
    <div className="page">
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
        <ArrowLeft size={16} /> Back
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 48 }}>
        <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)' }}>
          {product.imageUrl
            ? <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: 400, objectFit: 'cover' }} />
            : <div style={{ height: 400, background: 'linear-gradient(135deg,#1e2a3d,#0d1929)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '6rem' }}>📦</div>}
        </div>
        <div>
          <div style={{ color: 'var(--accent-light)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: 8 }}>{product.categoryName}</div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: 12 }}>{product.name}</h1>
          {avgRating && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div className="stars">{Array.from({ length: 5 }, (_, i) => <span key={i} className={`star ${i < Math.round(avgRating) ? '' : 'empty'}`}>★</span>)}</div>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{avgRating} ({reviews.length} reviews)</span>
            </div>
          )}
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-light)', marginBottom: 16 }}>${parseFloat(product.price).toFixed(2)}</div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.8 }}>{product.description || 'No description available.'}</p>
          <div style={{ marginBottom: 24 }}>
            {product.stock > 0
              ? <span className="badge badge-success">✓ In Stock ({product.stock} available)</span>
              : <span className="badge badge-danger">Out of Stock</span>}
          </div>
          {product.stock > 0 && (
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 24 }}>
              <div className="cart-qty">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span style={{ fontWeight: 700, minWidth: 32, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className="btn btn-primary" onClick={addToCart} style={{ flex: 1 }}>
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 24 }}>Customer Reviews</h2>
        {reviews.length === 0
          ? <p style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first!</p>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {reviews.map(r => (
                <div key={r.id} style={{ padding: 16, background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    {Array.from({ length: 5 }, (_, i) => <span key={i} className={`star ${i < r.rating ? '' : 'empty'}`}>★</span>)}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{r.comment || 'No comment.'}</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>}
      </div>

      {token && (user?.role === 'CUSTOMER' || user?.role === 'ADMIN') && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Write a Review</h3>
          <form onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <select className="form-input" value={reviewForm.rating} onChange={e => setReviewForm(f => ({ ...f, rating: parseInt(e.target.value) }))}>
                {[5,4,3,2,1].map(v => <option key={v} value={v}>{'★'.repeat(v)} ({v}/5)</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Comment</label>
              <textarea className="form-input" rows={4} placeholder="Share your experience..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} style={{ resize: 'vertical' }} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

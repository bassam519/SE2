import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { orderAPI } from '../services/api'
import { setCart } from '../store/cartSlice'
import toast from 'react-hot-toast'
import { Trash2, ShoppingBag } from 'lucide-react'

export default function CartPage() {
  const [cart, setCartState] = useState(null)
  const [loading, setLoading] = useState(true)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const loadCart = async () => {
    try {
      const res = await orderAPI.getCart()
      setCartState(res.data.data)
      dispatch(setCart(res.data.data))
    } catch { toast.error('Failed to load cart') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadCart() }, [])

  const updateQty = async (itemId, qty) => {
    if (qty < 1) return
    try {
      const res = await orderAPI.updateCartItem(itemId, qty)
      setCartState(res.data.data); dispatch(setCart(res.data.data))
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update') }
  }

  const removeItem = async (itemId) => {
    try {
      const res = await orderAPI.removeCartItem(itemId)
      setCartState(res.data.data); dispatch(setCart(res.data.data))
      toast.success('Item removed')
    } catch { toast.error('Failed to remove') }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  const items = cart?.items || []

  return (
    <div className="page">
      <h1 className="section-title" style={{ marginBottom: 32 }}>Shopping <span className="gradient-text">Cart</span></h1>
      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🛒</div>
          <div className="empty-title">Your cart is empty</div>
          <div className="empty-desc">Add some products to get started</div>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {items.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-img">📦</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Product #{item.productId}</div>
                  <div style={{ color: 'var(--accent-light)', fontWeight: 600 }}>${parseFloat(item.price).toFixed(2)} each</div>
                </div>
                <div className="cart-qty">
                  <button onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                  <span style={{ fontWeight: 700, minWidth: 32, textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <div style={{ fontWeight: 800, minWidth: 80, textAlign: 'right' }}>${parseFloat(item.subtotal).toFixed(2)}</div>
                <button onClick={() => removeItem(item.id)} className="btn btn-danger btn-sm" style={{ padding: '8px 10px' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="card order-summary">
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal ({items.length} items)</span>
                <span>${parseFloat(cart?.total || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Shipping</span><span style={{ color: 'var(--success)' }}>Free</span>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--accent-light)' }}>${parseFloat(cart?.total || 0).toFixed(2)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn btn-primary btn-full">
              <ShoppingBag size={18} /> Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

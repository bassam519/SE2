import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderAPI } from '../services/api'
import { clearCart } from '../store/cartSlice'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { CheckCircle } from 'lucide-react'

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const placeOrder = async () => {
    setLoading(true)
    try {
      const res = await orderAPI.checkout()
      const order = res.data.data
      dispatch(clearCart())
      toast.success('Order placed successfully! 🎉')
      navigate(`/payment/${order.id}`)
    } catch (err) { toast.error(err.response?.data?.message || 'Checkout failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="page" style={{ maxWidth: 600, margin: '0 auto' }}>
      <h1 className="section-title" style={{ marginBottom: 32 }}>Checkout</h1>
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '16px 0' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>1</div>
          <div>
            <div style={{ fontWeight: 700 }}>Review Your Order</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Items in your cart will be placed as an order</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '16px 0', borderTop: '1px solid var(--border)' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>2</div>
          <div>
            <div style={{ fontWeight: 700 }}>Payment</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>You'll be redirected to payment after placing the order</div>
          </div>
        </div>
      </div>
      <div className="card" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <CheckCircle size={20} style={{ color: 'var(--success)' }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your order will be placed and confirmed immediately. Stock will be reserved.</span>
        </div>
      </div>
      <button className="btn btn-primary btn-full" onClick={placeOrder} disabled={loading} style={{ fontSize: '1rem', padding: '16px' }}>
        {loading ? 'Placing Order...' : 'Place Order →'}
      </button>
    </div>
  )
}

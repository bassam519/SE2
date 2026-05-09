import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { paymentAPI } from '../services/api'
import toast from 'react-hot-toast'
import { CreditCard } from 'lucide-react'

const PayPalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17.5c-.5 0-1-.5-1-1v-12c0-.5.5-1 1-1h6c2.5 0 4 1.5 4 4s-1.5 4-4 4h-3l-1 6z"/>
    <path d="M10.5 17.5c-.5 0-1-.5-1-1v-4c0-.5.5-1 1-1h4c2 0 3 1.5 3 3s-1.5 3-3 3h-2l-.5 3z"/>
  </svg>
)

const METHODS = [
  { id: 'CREDIT_CARD', label: 'Credit Card', icon: <CreditCard size={20} /> },
  { id: 'PAYPAL', label: 'PayPal', icon: <PayPalIcon /> }
]

export default function PaymentPage() {
  const { orderId } = useParams()
  const [method, setMethod] = useState('CREDIT_CARD')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const pay = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await paymentAPI.pay({ orderId: parseInt(orderId), method })
      toast.success('Payment successful! ✅')
      navigate('/orders')
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="page" style={{ maxWidth: 520, margin: '0 auto' }}>
      <h1 className="section-title" style={{ marginBottom: 8 }}>Secure Payment</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Order #{orderId} — Complete your purchase securely</p>

      <form onSubmit={pay}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {METHODS.map(m => (
            <label key={m.id} style={{ cursor: 'pointer' }}>
              <input type="radio" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} style={{ display: 'none' }} />
              <div className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', border: method === m.id ? '1px solid var(--accent)' : '1px solid var(--border)', background: method === m.id ? 'rgba(99,102,241,0.08)' : 'var(--bg-card)', transition: 'all 0.2s' }}>
                <div style={{ color: method === m.id ? 'var(--accent-light)' : 'var(--text-secondary)' }}>{m.icon}</div>
                <div style={{ fontWeight: 600 }}>{m.label}</div>
                {method === m.id && <div style={{ marginLeft: 'auto', color: 'var(--accent-light)' }}>✓</div>}
              </div>
            </label>
          ))}
        </div>

        {method === 'CREDIT_CARD' && (
          <div className="card" style={{ marginBottom: 24, animation: 'fadeIn 0.3s ease-out' }}>
            <h3 style={{ marginBottom: 16, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={18} /> Card Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input type="text" className="form-input" placeholder="Cardholder Name" autoComplete="cc-name" required />
              <input type="text" className="form-input" placeholder="Card Number (e.g. 4111 1111 1111 1111)" maxLength="19" autoComplete="cc-number" required />
              <div className="form-grid">
                <input type="text" className="form-input" placeholder="MM/YY" maxLength="5" autoComplete="cc-exp" required />
                <input type="password" className="form-input" placeholder="CVV" maxLength="4" autoComplete="new-password" required />
              </div>
            </div>
          </div>
        )}

        {method === 'PAYPAL' && (
          <div className="card" style={{ marginBottom: 24, animation: 'fadeIn 0.3s ease-out' }}>
            <h3 style={{ marginBottom: 16, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <PayPalIcon /> PayPal Account
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input type="email" className="form-input" placeholder="PayPal Email Address" required />
            </div>
            <p style={{ marginTop: 16, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              You will be securely processed through PayPal's servers.
            </p>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ fontSize: '1.05rem', padding: '16px', fontWeight: 700 }}>
          {loading ? 'Processing Securely...' : `Pay securely with ${METHODS.find(m => m.id === method)?.label}`}
        </button>
      </form>
    </div>
  )
}

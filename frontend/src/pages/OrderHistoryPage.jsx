import { useState, useEffect } from 'react'
import { orderAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const STATUS_COLORS = { PENDING: 'badge-warning', PROCESSING: 'badge-info', SHIPPED: 'badge-info', DELIVERED: 'badge-success', CANCELLED: 'badge-danger' }

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    orderAPI.getMyOrders().then(r => setOrders(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const cancel = async (id) => {
    setCancelling(id)
    try {
      await orderAPI.cancelOrder(id)
      setOrders(os => os.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o))
      toast.success('Order cancelled')
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel') }
    finally { setCancelling(null) }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <h1 className="section-title" style={{ marginBottom: 32 }}>Order <span className="gradient-text">History</span></h1>
      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-title">No orders yet</div>
          <div className="empty-desc">Start shopping to see your orders here</div>
          <button className="btn btn-primary" onClick={() => navigate('/products')}>Shop Now</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(o => (
            <div key={o.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>Order #{o.id}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{new Date(o.createdAt).toLocaleString()}</div>
                  <div style={{ marginTop: 8 }}>
                    {o.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} item(s)
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--accent-light)', marginBottom: 8 }}>${parseFloat(o.totalPrice).toFixed(2)}</div>
                  <span className={`badge ${STATUS_COLORS[o.status] || 'badge-default'}`}>{o.status}</span>
                </div>
              </div>
              {o.status === 'PENDING' && (
                <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16, display: 'flex', gap: 12 }}>
                  <button onClick={() => navigate(`/payment/${o.id}`)} className="btn btn-primary btn-sm">Pay Now</button>
                  <button onClick={() => cancel(o.id)} className="btn btn-danger btn-sm" disabled={cancelling === o.id}>
                    {cancelling === o.id ? 'Cancelling...' : 'Cancel Order'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

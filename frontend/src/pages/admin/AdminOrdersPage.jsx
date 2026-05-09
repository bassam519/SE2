import { useState, useEffect } from 'react'
import { orderAPI } from '../../services/api'
import toast from 'react-hot-toast'

const STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
const COLORS = { PENDING: 'badge-warning', PROCESSING: 'badge-info', SHIPPED: 'badge-info', DELIVERED: 'badge-success', CANCELLED: 'badge-danger' }

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  useEffect(() => { orderAPI.getAllOrders().then(r => setOrders(r.data.data || [])).finally(() => setLoading(false)) }, [])

  const updateStatus = async (id, status) => {
    setUpdating(id)
    try {
      await orderAPI.updateOrderStatus(id, status)
      setOrders(os => os.map(o => o.id === id ? { ...o, status } : o))
      toast.success('Status updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setUpdating(null) }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <h1 className="admin-title" style={{ marginBottom: 32 }}>Manage <span className="gradient-text">Orders</span></h1>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Order #</th><th>User</th><th>Total</th><th>Status</th><th>Date</th><th>Update Status</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td style={{ fontWeight: 700 }}>#{o.id}</td>
                <td style={{ color: 'var(--text-secondary)' }}>User #{o.userId}</td>
                <td style={{ fontWeight: 700, color: 'var(--accent-light)' }}>${parseFloat(o.totalPrice).toFixed(2)}</td>
                <td><span className={`badge ${COLORS[o.status] || 'badge-default'}`}>{o.status}</span></td>
                <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>
                  <select
                    className="form-input"
                    style={{ padding: '6px 10px', fontSize: '0.85rem', width: 'auto' }}
                    value={o.status}
                    disabled={updating === o.id}
                    onChange={e => updateStatus(o.id, e.target.value)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

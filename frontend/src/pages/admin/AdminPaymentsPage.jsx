import { useState, useEffect } from 'react'
import { paymentAPI } from '../../services/api'

const STATUS_COLORS = { COMPLETED: 'badge-success', PENDING: 'badge-warning', FAILED: 'badge-danger', REFUNDED: 'badge-info' }

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { paymentAPI.getAllPayments().then(r => setPayments(r.data.data || [])).finally(() => setLoading(false)) }, [])

  const total = payments.filter(p => p.status === 'COMPLETED').reduce((s, p) => s + parseFloat(p.amount), 0)

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <h1 className="admin-title" style={{ marginBottom: 24 }}>View <span className="gradient-text">Payments</span></h1>
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>${total.toFixed(2)}</div>
          <div className="stat-label">Total Revenue</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{payments.length}</div>
          <div className="stat-label">Total Payments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{payments.filter(p => p.status === 'COMPLETED').length}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Order</th><th>User</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id}>
                <td style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                <td style={{ fontWeight: 600 }}>#{p.orderId}</td>
                <td style={{ color: 'var(--text-secondary)' }}>User #{p.userId}</td>
                <td style={{ fontWeight: 700, color: 'var(--accent-light)' }}>${parseFloat(p.amount).toFixed(2)}</td>
                <td><span className="badge badge-default">{p.method}</span></td>
                <td><span className={`badge ${STATUS_COLORS[p.status] || 'badge-default'}`}>{p.status}</span></td>
                <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { notificationAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Bell, Check } from 'lucide-react'

const TYPE_COLORS = { ORDER_PLACED: '#6366f1', PAYMENT_COMPLETED: '#10b981', ORDER_SHIPPED: '#06b6d4', ORDER_CANCELLED: '#ef4444' }

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    notificationAPI.getMyNotifications().then(r => setNotifications(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const markRead = async (id) => {
    try {
      await notificationAPI.markRead(id)
      setNotifications(ns => ns.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch { toast.error('Failed to mark as read') }
  }

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead)
    await Promise.all(unread.map(n => notificationAPI.markRead(n.id)))
    setNotifications(ns => ns.map(n => ({ ...n, isRead: true })))
    toast.success('All marked as read')
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 className="section-title">Notifications</h1>
          {unreadCount > 0 && <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && <button className="btn btn-secondary btn-sm" onClick={markAllRead}><Check size={16} /> Mark all read</button>}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Bell size={48} style={{ opacity: 0.3 }} /></div>
          <div className="empty-title">No notifications yet</div>
          <div className="empty-desc">You'll be notified about orders and payments here</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.map(n => (
            <div key={n.id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
              <div className={`notif-dot ${n.isRead ? 'read' : ''}`} style={!n.isRead ? { background: TYPE_COLORS[n.type] || 'var(--accent)' } : {}} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: n.isRead ? 400 : 600, marginBottom: 4 }}>{n.message}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 100, background: 'rgba(99,102,241,0.1)', color: 'var(--accent-light)', marginRight: 8 }}>{n.type}</span>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
              {!n.isRead && (
                <button className="btn btn-sm" style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)' }} onClick={() => markRead(n.id)}>
                  <Check size={14} /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

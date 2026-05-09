import { useState, useEffect } from 'react'
import { userAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Ban, CheckCircle } from 'lucide-react'
import { useSelector } from 'react-redux'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(null)
  const currentUserId = useSelector(state => state.auth.user?.id)

  useEffect(() => { 
    userAPI.getAllUsers().then(r => {
      const allUsers = r.data.data || [];
      // Hide the currently logged-in admin — compare as strings to avoid type mismatch
      setUsers(allUsers.filter(u => String(u.id) !== String(currentUserId)));
    }).finally(() => setLoading(false)) 
  }, [currentUserId])

  const ban = async id => {
    setWorking(id)
    try {
      await userAPI.banUser(id)
      setUsers(us => us.map(u => u.id === id ? { ...u, isActive: false } : u))
      toast.success('User banned')
    } catch { toast.error('Failed') } finally { setWorking(null) }
  }

  const unban = async id => {
    setWorking(id)
    try {
      await userAPI.unbanUser(id)
      setUsers(us => us.map(u => u.id === id ? { ...u, isActive: true } : u))
      toast.success('User unbanned')
    } catch { toast.error('Failed') } finally { setWorking(null) }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page">
      <h1 className="admin-title" style={{ marginBottom: 32 }}>Manage <span className="gradient-text">Users</span></h1>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ color: 'var(--text-muted)' }}>#{u.id}</td>
                <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.phone || '—'}</td>
                <td>
                  <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {u.isActive ? 'Active' : 'Banned'}
                  </span>
                </td>
                <td>
                  {u.role === 'ADMIN'
                    ? <span className="badge badge-warning" title="Admin accounts cannot be banned">🛡️ Protected</span>
                    : u.isActive
                      ? <button className="btn btn-danger btn-sm" onClick={() => ban(u.id)} disabled={working === u.id}><Ban size={14} /> Ban</button>
                      : <button className="btn btn-success btn-sm" onClick={() => unban(u.id)} disabled={working === u.id}><CheckCircle size={14} /> Unban</button>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

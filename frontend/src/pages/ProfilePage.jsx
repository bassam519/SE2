import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { User, Save } from 'lucide-react'

export default function ProfilePage() {
  const { user } = useSelector(s => s.auth)
  const [form, setForm] = useState({ fullName: '', phone: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    userAPI.getMe().then(r => {
      const d = r.data.data
      if (d) setForm({ fullName: d.fullName || '', phone: d.phone || '' })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await userAPI.updateMe(form)
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page" style={{ maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 32 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <User size={28} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>My Profile</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email} · <span className="badge badge-info">{user?.role}</span></p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 555 0100" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

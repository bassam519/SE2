import { useState, useEffect } from 'react'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, MapPin } from 'lucide-react'

export default function AddressPage() {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ city: '', street: '', building: '', zipCode: '', isDefault: false })

  const load = () => userAPI.getAddresses().then(r => setAddresses(r.data.data || [])).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const add = async e => {
    e.preventDefault()
    try {
      await userAPI.addAddress(form)
      toast.success('Address added!')
      setShowForm(false)
      setForm({ city: '', street: '', building: '', zipCode: '', isDefault: false })
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const remove = async id => {
    try { await userAPI.deleteAddress(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 className="section-title">My <span className="gradient-text">Addresses</span></h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(v => !v)}><Plus size={16} /> Add Address</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>New Address</h3>
          <form onSubmit={add} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">City</label><input className="form-input" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Zip Code</label><input className="form-input" value={form.zipCode} onChange={e => setForm(f => ({ ...f, zipCode: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Street</label><input className="form-input" value={form.street} onChange={e => setForm(f => ({ ...f, street: e.target.value }))} required /></div>
            <div className="form-group"><label className="form-label">Building</label><input className="form-input" value={form.building} onChange={e => setForm(f => ({ ...f, building: e.target.value }))} /></div>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Set as default address</span>
            </label>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary">Save Address</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><MapPin size={40} style={{ opacity: 0.3 }} /></div>
          <div className="empty-title">No addresses saved</div>
          <div className="empty-desc">Add a delivery address to speed up checkout</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {addresses.map(a => (
            <div key={a.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <MapPin size={20} style={{ color: 'var(--accent-light)', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600 }}>{a.street}{a.building ? `, ${a.building}` : ''}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{a.city}{a.zipCode ? ` ${a.zipCode}` : ''}</div>
                  {a.isDefault && <span className="badge badge-success" style={{ marginTop: 6 }}>Default</span>}
                </div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(a.id)}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

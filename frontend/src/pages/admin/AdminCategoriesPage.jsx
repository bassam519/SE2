import { useState, useEffect } from 'react'
import { productAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })

  const load = () => productAPI.getCategories().then(r => setCats(r.data.data || []))
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '' }); setModal(true) }
  const openEdit = c => { setEditing(c.id); setForm({ name: c.name, description: c.description || '' }); setModal(true) }

  const submit = async e => {
    e.preventDefault()
    try {
      if (editing) { await productAPI.updateCategory(editing, form); toast.success('Updated!') }
      else { await productAPI.createCategory(form); toast.success('Created!') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const del = async id => {
    if (!confirm('Delete category?')) return
    try { await productAPI.deleteCategory(id); toast.success('Deleted'); load() }
    catch { toast.error('Cannot delete') }
  }

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 className="admin-title">Manage <span className="gradient-text">Categories</span></h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Category</button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>#</th><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>
            {cats.map(c => (
              <tr key={c.id}>
                <td style={{ color: 'var(--text-muted)' }}>#{c.id}</td>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{c.description || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}><Pencil size={14} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => del(c.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

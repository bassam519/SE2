import { useState, useEffect } from 'react'
import { productAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

const EMPTY = { name: '', description: '', price: '', stock: '', categoryId: '', imageUrl: '' }

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [uploading, setUploading] = useState(false)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const handleUpload = async e => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await productAPI.uploadImage(file)
      setForm(f => ({ ...f, imageUrl: res.data.data }))
      toast.success('Image uploaded!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const load = async () => {
    setLoading(true)
    try {
      const [pr, cr] = await Promise.all([productAPI.getAll(page, 10), productAPI.getCategories()])
      setProducts(pr.data.data?.content || [])
      setTotalPages(pr.data.data?.totalPages || 1)
      setCategories(cr.data.data || [])
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [page])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = p => { setEditing(p.id); setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, categoryId: p.categoryId || '', imageUrl: p.imageUrl || '' }); setModal(true) }

  const submit = async e => {
    e.preventDefault()
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock), categoryId: parseInt(form.categoryId) }
      if (editing) { await productAPI.updateProduct(editing, payload); toast.success('Product updated!') }
      else { await productAPI.createProduct(payload); toast.success('Product created!') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const del = async id => {
    if (!confirm('Delete this product?')) return
    try { await productAPI.deleteProduct(id); toast.success('Deleted'); load() }
    catch { toast.error('Cannot delete') }
  }

  return (
    <div className="page">
      <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><h1 className="admin-title">Manage <span className="gradient-text">Products</span></h1></div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Product</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td><span className="badge badge-info">{p.categoryName || '—'}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--accent-light)' }}>${parseFloat(p.price).toFixed(2)}</td>
                  <td><span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}`}>{p.stock}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}><Pencil size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} className={`page-btn ${i === page ? 'active' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Price ($)</label><input type="number" step="0.01" className="form-input" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required /></div>
                <div className="form-group"><label className="form-label">Stock</label><input type="number" className="form-input" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required /></div>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Product Image</span>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="button" onClick={() => document.getElementById('fileInput').click()} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.8rem' }} disabled={uploading}>
                      {uploading ? 'Uploading...' : 'Upload from PC'}
                    </button>
                    <button type="button" onClick={() => setForm(f => ({ ...f, imageUrl: `https://picsum.photos/seed/${Math.random()}/600/400` }))} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.8rem' }}>
                      Generate Random
                    </button>
                  </div>
                </label>
                <input id="fileInput" type="file" style={{ display: 'none' }} onChange={handleUpload} accept="image/*" />
                <input className="form-input" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="Image URL or Base64 data..." />
                {form.imageUrl && (
                  <div style={{ marginTop: 12, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', height: 100, width: 150 }}>
                    <img src={form.imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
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

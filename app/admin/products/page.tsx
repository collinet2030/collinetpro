'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'

type Product = {
  id: number
  name: string
  brand: string
  price: number
  description: string
  imageUrl: string
  stock: number
  sizes: string
  category: string
  featured: boolean
}

const EMPTY_FORM = {
  name: '',
  brand: 'Nike',
  price: '',
  description: '',
  imageUrl: '',
  stock: '',
  sizes: '[7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]',
  category: 'Lifestyle',
  featured: false,
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/products')
    const data = await res.json()
    setProducts(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setShowModal(true)
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({
      name: p.name,
      brand: p.brand,
      price: String(p.price),
      description: p.description,
      imageUrl: p.imageUrl,
      stock: String(p.stock),
      sizes: p.sizes,
      category: p.category,
      featured: p.featured,
    })
    setShowModal(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const url = editing ? `/api/products/${editing.id}` : '/api/products'
    const method = editing ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setSaving(false)

    if (res.ok) {
      setShowModal(false)
      fetchProducts()
      showToast(editing ? 'Product updated!' : 'Product created!')
    } else {
      showToast('Failed to save product.', 'error')
    }
  }

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (res.ok) {
      fetchProducts()
      showToast('Product deleted.')
    } else {
      showToast('Failed to delete.', 'error')
    }
    setConfirmDelete(null)
  }

  const handleAIDescription = async () => {
    if (!form.name || !form.brand) {
      showToast('Enter product name and brand first.', 'error')
      return
    }
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          brand: form.brand,
          category: form.category,
          price: form.price,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setForm((prev) => ({ ...prev, description: data.description }))
        showToast('AI description generated! ✨')
      } else {
        showToast(data.error || 'AI generation failed.', 'error')
      }
    } catch {
      showToast('Network error.', 'error')
    }
    setAiLoading(false)
  }

  const stockStatus = (stock: number) => {
    if (stock === 0) return { cls: 'stock-out', label: 'Out' }
    if (stock <= 5) return { cls: 'stock-low', label: String(stock) }
    return { cls: 'stock-ok', label: String(stock) }
  }

  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Products</h1>
        <button className="btn-add" onClick={openCreate} id="btn-add-product">
          + Add Product
        </button>
      </div>

      <div className="admin-content">
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 64, borderRadius: 8 }} />
            ))}
          </div>
        ) : (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <table className="data-table" id="products-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const { cls, label } = stockStatus(p.stock)
                  return (
                    <tr key={p.id} id={`product-row-${p.id}`}>
                      <td>
                        <div className="table-product-thumb">
                          <Image src={p.imageUrl} alt={p.name} width={48} height={48} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
                        </div>
                      </td>
                      <td>
                        <div className="table-product-name">{p.name}</div>
                        <div className="table-product-brand">{p.brand}</div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{p.category}</td>
                      <td style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', color: 'var(--gold)' }}>${p.price}</td>
                      <td>
                        <div className="stock-indicator">
                          <div className={`stock-dot ${cls}`} />
                          <span style={{ fontSize: '0.875rem' }}>{label}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.875rem', color: p.featured ? '#4ade80' : 'var(--text-muted)' }}>
                          {p.featured ? '★ Yes' : '—'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="btn-edit" onClick={() => openEdit(p)} id={`edit-product-${p.id}`}>Edit</button>
                          {confirmDelete === p.id ? (
                            <button className="btn-delete" onClick={() => handleDelete(p.id)} id={`confirm-delete-${p.id}`}>Confirm</button>
                          ) : (
                            <button className="btn-delete" onClick={() => setConfirmDelete(p.id)} id={`delete-product-${p.id}`}>Delete</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)} id="product-modal-overlay">
          <div className="modal" onClick={(e) => e.stopPropagation()} id="product-modal">
            <div className="modal-header">
              <div className="modal-title">{editing ? 'Edit Product' : 'Add New Product'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSave} className="modal-form" id="product-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Air Max Pulse"
                    required
                    id="form-product-name"
                  />
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                    id="form-brand"
                  >
                    {['Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Yeezy', 'Other'].map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="189"
                    required
                    id="form-price"
                  />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    placeholder="25"
                    required
                    id="form-stock"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    id="form-category"
                  >
                    {['Lifestyle', 'Running', 'Basketball', 'Tennis', 'Training'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="/sneakers/sneaker_01.png"
                    required
                    id="form-imageUrl"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Write a product description..."
                  rows={3}
                  required
                  id="form-description"
                  style={{
                    padding: '12px 16px',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    resize: 'vertical',
                  }}
                />
              </div>

              <button
                type="button"
                className="ai-btn"
                onClick={handleAIDescription}
                disabled={aiLoading}
                id="ai-description-btn"
              >
                {aiLoading ? '⏳ Generating...' : '✨ Write Description with AI'}
              </button>

              <div className="form-group">
                <label>Sizes (JSON array)</label>
                <input
                  value={form.sizes}
                  onChange={(e) => setForm((p) => ({ ...p, sizes: e.target.value }))}
                  placeholder='[7, 8, 9, 10, 11]'
                  required
                  id="form-sizes"
                />
              </div>

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  id="form-featured"
                  style={{ width: 16, height: 16, accentColor: 'var(--gold)', cursor: 'pointer' }}
                />
                <label htmlFor="form-featured" style={{ textTransform: 'none', cursor: 'pointer', letterSpacing: 0 }}>
                  Mark as Featured (shown in hero)
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-save" disabled={saving} id="save-product-btn">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type}`} id="admin-toast">
          {toast.type === 'success' ? '✓' : '⚠️'} {toast.msg}
        </div>
      )}
    </>
  )
}

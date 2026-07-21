'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/lib/cart-context'
import Image from 'next/image'
import Link from 'next/link'

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'United States',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            price: i.price,
          })),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        setLoading(false)
        return
      }

      clearCart()
      router.push(`/order-success?orderId=${data.id}`)
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Checkout</h1>
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Your cart is empty.
          </p>
          <Link href="/" className="btn-primary" style={{ display: 'inline-flex' }}>
            Browse Collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        {/* FORM */}
        <form onSubmit={handleSubmit} className="checkout-form" id="checkout-form">
          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="John Doe"
                required
                id="field-name"
              />
            </div>
            <div className="form-row" style={{ marginTop: 16 }}>
              <div className="form-group">
                <label>Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  required
                  id="field-email"
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1 555 000 0000"
                  required
                  id="field-phone"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Shipping Address</h3>
            <div className="form-group">
              <label>Street Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="123 Main Street, Apt 4B"
                required
                id="field-address"
              />
            </div>
            <div className="form-row" style={{ marginTop: 16 }}>
              <div className="form-group">
                <label>City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="New York"
                  required
                  id="field-city"
                />
              </div>
              <div className="form-group">
                <label>Country</label>
                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  id="field-country"
                >
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>Canada</option>
                  <option>Nigeria</option>
                  <option>France</option>
                  <option>Germany</option>
                  <option>Australia</option>
                  <option>Japan</option>
                  <option>UAE</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Payment</h3>
            <div style={{
              padding: '16px',
              background: 'rgba(201, 168, 76, 0.05)',
              border: '1px dashed rgba(201, 168, 76, 0.3)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              textAlign: 'center',
            }}>
              🔒 Demo Mode — No payment required.<br />
              Your order will be saved and processed.
            </div>
          </div>

          {error && (
            <div style={{
              padding: '12px 16px',
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.3)',
              borderRadius: 'var(--radius-sm)',
              color: '#f87171',
              fontSize: '0.875rem',
            }}>
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading}
            id="place-order-btn"
          >
            {loading ? 'Placing Order...' : `Place Order — $${(total * 1.08).toFixed(2)}`}
          </button>
        </form>

        {/* ORDER REVIEW */}
        <div className="cart-summary" id="checkout-summary">
          <h3>Order Review ({items.length} items)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}`}
                style={{ display: 'flex', gap: 12, alignItems: 'center' }}
                id={`checkout-item-${idx}`}
              >
                <div style={{ width: 48, height: 48, borderRadius: 8, overflow: 'hidden', background: '#0d0d0d', flexShrink: 0 }}>
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={48}
                    height={48}
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Size {item.size} × {item.quantity}
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--gold)', flexShrink: 0 }}>
                  ${(item.price * item.quantity).toFixed(0)}
                </div>
              </div>
            ))}
          </div>
          <div className="summary-row">
            <span className="label">Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span className="label">Shipping</span>
            <span style={{ color: '#4ade80' }}>Free</span>
          </div>
          <div className="summary-row">
            <span className="label">Tax (8%)</span>
            <span>${(total * 0.08).toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span className="summary-total-price">${(total * 1.08).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

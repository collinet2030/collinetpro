'use client'

import { useEffect, useState, useCallback } from 'react'

type OrderItem = {
  id: number
  quantity: number
  size: string
  price: number
  product: { name: string; brand: string; imageUrl: string }
}

type Order = {
  id: number
  customerName: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  total: number
  status: string
  createdAt: string
  items: OrderItem[]
}

const STATUSES = ['ALL', 'PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/orders')
    const data = await res.json()
    setOrders(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      )
      showToast(`Order #${String(id).padStart(6, '0')} → ${status}`)
    }
  }

  const filtered = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter)

  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Orders</h1>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {filtered.length} order{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="admin-content">
        {/* Status Filter */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }} id="status-filters">
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`chip ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
              id={`filter-${s.toLowerCase()}`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 80, borderRadius: 8 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            No orders in this status.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} id="orders-list">
            {filtered.map((order) => (
              <div
                key={order.id}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s',
                }}
                id={`order-row-${order.id}`}
              >
                {/* Order Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '16px 20px',
                    cursor: 'pointer',
                  }}
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                >
                  <div style={{ minWidth: 90 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gold)', fontFamily: 'monospace', fontWeight: 700 }}>
                      #{String(order.id).padStart(6, '0')}
                    </div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{order.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.email}</div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {order.city}, {order.country}
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>

                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: 'var(--gold)', minWidth: 80, textAlign: 'right' }}>
                    ${order.total.toFixed(2)}
                  </div>

                  <div onClick={(e) => e.stopPropagation()}>
                    <select
                      className="status-select"
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      id={`status-select-${order.id}`}
                    >
                      {STATUSES.filter((s) => s !== 'ALL').map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <span className={`status-badge status-${order.status}`}>{order.status}</span>

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{
                      transform: expandedId === order.id ? 'rotate(180deg)' : 'none',
                      transition: '0.2s',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>

                {/* Expanded Order Items */}
                {expandedId === order.id && (
                  <div style={{
                    borderTop: '1px solid var(--border)',
                    padding: '20px',
                    background: 'var(--bg-elevated)',
                  }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                      Order Items
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          style={{ display: 'flex', gap: 12, alignItems: 'center' }}
                        >
                          <div style={{ fontSize: '0.875rem', flex: 1 }}>
                            <span style={{ fontWeight: 600 }}>{item.product.name}</span>
                            <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
                              Size {item.size} × {item.quantity}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--gold)', fontWeight: 700 }}>
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTop: '1px solid var(--border)',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                    }}>
                      📍 {order.address}, {order.city}, {order.country} · 📞 {order.phone}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className="toast info" id="orders-toast">
          ✓ {toast}
        </div>
      )}
    </>
  )
}

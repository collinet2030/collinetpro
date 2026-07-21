'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

type RevenueData = {
  totalRevenue: number
  ordersToday: number
  totalProducts: number
  lowStockCount: number
  lowStockProducts: { id: number; name: string; stock: number }[]
  dailyRevenue: { date: string; revenue: number }[]
}

type Order = {
  id: number
  customerName: string
  email: string
  total: number
  status: string
  createdAt: string
  items: { quantity: number; product: { name: string } }[]
}

export default function AdminDashboard() {
  const [revenue, setRevenue] = useState<RevenueData | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [newOrderIds, setNewOrderIds] = useState<Set<number>>(new Set())
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  const fetchData = useCallback(async () => {
    const [revRes, ordRes] = await Promise.all([
      fetch('/api/revenue'),
      fetch('/api/orders'),
    ])
    const revData = await revRes.json()
    const ordData = await ordRes.json()
    setRevenue(revData)
    setRecentOrders(ordData.slice(0, 8))
    return revData
  }, [])

  // Draw revenue chart
  const drawChart = useCallback((data: RevenueData) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const W = rect.width
    const H = rect.height
    const padding = { top: 20, right: 20, bottom: 40, left: 60 }
    const chartW = W - padding.left - padding.right
    const chartH = H - padding.top - padding.bottom

    const values = data.dailyRevenue.map((d) => d.revenue)
    const maxVal = Math.max(...values, 1)
    const labels = data.dailyRevenue.map((d) =>
      new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    )

    ctx.clearRect(0, 0, W, H)

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH)
    gradient.addColorStop(0, 'rgba(201, 168, 76, 0.3)')
    gradient.addColorStop(1, 'rgba(201, 168, 76, 0)')

    // Draw grid lines
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.08)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH * i) / 4
      ctx.beginPath()
      ctx.moveTo(padding.left, y)
      ctx.lineTo(padding.left + chartW, y)
      ctx.stroke()

      // Y-axis labels
      ctx.fillStyle = 'rgba(160, 160, 160, 0.7)'
      ctx.font = '10px Outfit, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(
        '$' + ((maxVal * (4 - i)) / 4).toFixed(0),
        padding.left - 8,
        y + 4
      )
    }

    const stepX = chartW / (values.length - 1 || 1)

    // Fill area
    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top + chartH)
    values.forEach((v, i) => {
      const x = padding.left + i * stepX
      const y = padding.top + chartH - (v / maxVal) * chartH
      if (i === 0) ctx.lineTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.lineTo(padding.left + (values.length - 1) * stepX, padding.top + chartH)
    ctx.closePath()
    ctx.fillStyle = gradient
    ctx.fill()

    // Line
    ctx.beginPath()
    ctx.strokeStyle = '#c9a84c'
    ctx.lineWidth = 2.5
    ctx.lineJoin = 'round'
    values.forEach((v, i) => {
      const x = padding.left + i * stepX
      const y = padding.top + chartH - (v / maxVal) * chartH
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Dots & x-axis labels
    values.forEach((v, i) => {
      const x = padding.left + i * stepX
      const y = padding.top + chartH - (v / maxVal) * chartH

      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#c9a84c'
      ctx.fill()
      ctx.strokeStyle = '#080808'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = 'rgba(160, 160, 160, 0.7)'
      ctx.font = '10px Outfit, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(labels[i], x, H - 8)
    })
  }, [])

  useEffect(() => {
    fetchData().then(drawChart)
  }, [fetchData, drawChart])

  // SSE for live orders
  useEffect(() => {
    const es = new EventSource('/api/events')
    eventSourceRef.current = es

    es.onmessage = (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'NEW_ORDER') {
        const order = data.order as Order
        setRecentOrders((prev) => [order, ...prev].slice(0, 8))
        setNewOrderIds((prev) => new Set([...prev, order.id]))
        setRevenue((prev) =>
          prev
            ? { ...prev, totalRevenue: prev.totalRevenue + order.total, ordersToday: prev.ordersToday + 1 }
            : prev
        )
        // Remove "new" highlight after 5s
        setTimeout(() => {
          setNewOrderIds((prev) => {
            const next = new Set(prev)
            next.delete(order.id)
            return next
          })
        }, 5000)
      }
    }

    return () => es.close()
  }, [])

  // Redraw chart on resize
  useEffect(() => {
    if (!revenue) return
    const ro = new ResizeObserver(() => drawChart(revenue))
    if (canvasRef.current?.parentElement) ro.observe(canvasRef.current.parentElement)
    return () => ro.disconnect()
  }, [revenue, drawChart])

  return (
    <>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Dashboard</h1>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      <div className="admin-content">
        {/* KPIs */}
        <div className="kpi-grid" id="kpi-grid">
          <div className="kpi-card" id="kpi-revenue">
            <div className="kpi-icon">💰</div>
            <div className="kpi-label">Total Revenue</div>
            <div className="kpi-value gold">
              ${revenue ? revenue.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
            </div>
            <div className="kpi-sub">All time</div>
          </div>

          <div className="kpi-card" id="kpi-orders">
            <div className="kpi-icon">📦</div>
            <div className="kpi-label">Orders Today</div>
            <div className="kpi-value">{revenue?.ordersToday ?? '—'}</div>
            <div className="kpi-sub">Since midnight</div>
          </div>

          <div className="kpi-card" id="kpi-products">
            <div className="kpi-icon">👟</div>
            <div className="kpi-label">Total Products</div>
            <div className="kpi-value">{revenue?.totalProducts ?? '—'}</div>
            <div className="kpi-sub">In catalog</div>
          </div>

          <div className="kpi-card" id="kpi-lowstock">
            <div className="kpi-icon">⚠️</div>
            <div className="kpi-label">Low Stock</div>
            <div className="kpi-value" style={{ color: revenue?.lowStockCount ? '#fbbf24' : '#4ade80' }}>
              {revenue?.lowStockCount ?? '—'}
            </div>
            <div className="kpi-sub">
              {revenue?.lowStockProducts?.map((p) => p.name).join(', ') || 'All good!'}
            </div>
          </div>
        </div>

        <div className="admin-panels">
          {/* REVENUE CHART */}
          <div className="admin-panel">
            <div className="admin-panel-header">
              <div className="admin-panel-title">Revenue — Last 7 Days</div>
            </div>
            <div className="admin-panel-body">
              <div className="chart-container">
                <canvas ref={canvasRef} id="revenueChart" style={{ width: '100%', height: '100%' }} />
              </div>
            </div>
          </div>

          {/* LIVE ORDERS */}
          <div className="admin-panel">
            <div className="admin-panel-header">
              <div className="admin-panel-title">Live Orders</div>
              <div className="live-badge">
                <div className="live-dot" />
                LIVE
              </div>
            </div>
            <div className="admin-panel-body">
              {recentOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  No orders yet. Waiting for new orders...
                </div>
              ) : (
                <div className="live-orders-feed" id="live-orders-feed">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className={`live-order-item ${newOrderIds.has(order.id) ? 'new' : ''}`}
                      id={`live-order-${order.id}`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="live-order-id">#{String(order.id).padStart(6, '0')}</div>
                        <span className={`status-badge status-${order.status}`}>{order.status}</span>
                      </div>
                      <div className="live-order-name">{order.customerName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {order.items?.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </div>
                      <div className="live-order-meta">
                        <div className="live-order-total">${order.total.toFixed(2)}</div>
                        <div className="live-order-time">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

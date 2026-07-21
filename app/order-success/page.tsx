'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function OrderSuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  return (
    <div className="success-page">
      <div className="success-card" id="success-card">
        <div className="success-icon">✓</div>
        <h1>Order Placed!</h1>
        <p>Thank you for shopping with colli_Luxury.</p>
        <p style={{ fontSize: '0.875rem' }}>
          Your sneakers are being prepared with care.
        </p>

        {orderId && (
          <div className="order-id" id="order-id">
            Order #{String(orderId).padStart(6, '0')}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 32 }}>
          <Link href="/" className="btn-primary" style={{ justifyContent: 'center', display: 'flex' }} id="continue-shopping-btn">
            Continue Shopping
          </Link>
          <Link
            href="/admin/orders"
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              textAlign: 'center',
              display: 'block',
              marginTop: 8,
            }}
          >
            View in Admin Dashboard →
          </Link>
        </div>

        <div style={{
          marginTop: 32,
          padding: '16px',
          background: 'rgba(74, 222, 128, 0.05)',
          border: '1px solid rgba(74, 222, 128, 0.2)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
        }}>
          📦 Estimated delivery: 3-5 business days
        </div>
      </div>
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="success-page"><div className="success-card">Loading...</div></div>}>
      <OrderSuccessContent />
    </Suspense>
  )
}

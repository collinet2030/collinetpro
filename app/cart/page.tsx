'use client'

import { useCart } from '@/lib/cart-context'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCart()
  const router = useRouter()

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <h1>Your Cart</h1>
        <div className="empty-cart">
          <div className="empty-cart-icon">👟</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven&apos;t added any sneakers yet.</p>
          <Link href="/" className="btn-primary" style={{ display: 'inline-flex' }}>
            Browse Collection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <h1>Your Cart <span style={{ color: 'var(--gold)' }}>({items.length})</span></h1>

      <div className="cart-layout">
        {/* ITEMS */}
        <div className="cart-items" id="cart-items">
          {items.map((item, idx) => (
            <div key={`${item.productId}-${item.size}`} className="cart-item" id={`cart-item-${idx}`}>
              <div className="cart-item-img">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  width={100}
                  height={100}
                  style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                />
              </div>
              <div className="cart-item-info">
                <div className="cart-item-brand">{item.brand}</div>
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-size">Size US {item.size}</div>
                <div className="cart-item-actions">
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                    id={`qty-minus-${idx}`}
                  >
                    −
                  </button>
                  <span className="qty-display">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                    id={`qty-plus-${idx}`}
                  >
                    +
                  </button>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.productId, item.size)}
                    id={`remove-item-${idx}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="cart-item-price">
                ${(item.price * item.quantity).toFixed(0)}
              </div>
            </div>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="cart-summary" id="cart-summary">
          <h3>Order Summary</h3>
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
          <button
            className="checkout-btn"
            onClick={() => router.push('/checkout')}
            id="proceed-checkout-btn"
          >
            Proceed to Checkout →
          </button>
          <Link
            href="/"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 16,
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

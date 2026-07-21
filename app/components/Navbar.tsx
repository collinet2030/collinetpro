'use client'

import Link from 'next/link'
import { useCart } from '@/lib/cart-context'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const { count } = useCart()
  const pathname = usePathname()

  // Don't show store navbar on admin pages
  if (pathname.startsWith('/admin')) return null

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-logo">
        colli<span>_</span>Luxury
      </Link>

      <div className="navbar-links">
        <Link href="/">Home</Link>
        <Link href="/#catalog">Catalog</Link>
        <Link href="/#brands">Brands</Link>
        <Link href="/cart">Cart</Link>
      </div>

      <div className="navbar-actions">
        <Link href="/cart" className="cart-btn" id="navbar-cart-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          Cart
          {count > 0 && <span className="cart-badge">{count}</span>}
        </Link>
      </div>
    </nav>
  )
}

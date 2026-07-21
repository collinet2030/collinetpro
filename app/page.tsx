'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/lib/cart-context'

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

const CATEGORIES = ['All', 'Lifestyle', 'Running', 'Basketball', 'Tennis']
const BRANDS = ['All', 'Nike', 'Adidas', 'Jordan', 'New Balance', 'Puma', 'Yeezy']

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [featured, setFeatured] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [brand, setBrand] = useState('All')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const { addItem } = useCart()

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== 'All') params.set('category', category)
    if (brand !== 'All') params.set('brand', brand)
    if (search) params.set('search', search)
    const res = await fetch(`/api/products?${params}`)
    const data = await res.json()
    setProducts(data)
    setLoading(false)
  }, [category, brand, search])

  useEffect(() => {
    // Fetch a featured product for hero
    fetch('/api/products?featured=true')
      .then((r) => r.json())
      .then((data) => {
        if (data.length > 0) setFeatured(data[Math.floor(Math.random() * data.length)])
      })
  }, [])

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300)
    return () => clearTimeout(timer)
  }, [fetchProducts])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault()
    e.stopPropagation()
    const sizes = JSON.parse(product.sizes)
    addItem({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl,
      size: String(sizes[Math.floor(sizes.length / 2)]),
      quantity: 1,
    })
    showToast(`${product.name} added to cart!`)
  }

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-tag">
              <span>★</span> Premium Collection 2025
            </div>
            <h1 className="hero-title">
              STEP INTO<br />
              <span className="gold">LUXURY</span>
            </h1>
            <p className="hero-subtitle">
              Curated sneakers for those who refuse to compromise. Exclusive drops, 
              timeless silhouettes, and the stories behind every pair.
            </p>
            <div className="hero-actions">
              <a href="#catalog" className="btn-primary">
                Shop Collection
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a href="#brands" className="btn-outline">Browse Brands</a>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-num">12+</span>
                <span className="hero-stat-label">Exclusive Models</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-num">6</span>
                <span className="hero-stat-label">Top Brands</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-num">100%</span>
                <span className="hero-stat-label">Authentic</span>
              </div>
            </div>
          </div>

          {featured && (
            <div className="hero-visual">
              <div className="hero-sneaker-card">
                <Image
                  src={featured.imageUrl}
                  alt={featured.name}
                  fill
                  style={{ objectFit: 'cover' }}
                  priority
                />
                <div className="hero-sneaker-badge">
                  <div>
                    <div className="hero-badge-name">{featured.name}</div>
                    <div className="hero-badge-brand">{featured.brand}</div>
                  </div>
                  <div className="hero-badge-price">${featured.price}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CATALOG */}
      <section id="catalog" className="catalog-section">
        <div className="section-header">
          <div className="section-tag">The Collection</div>
          <h2 className="section-title">
            OUR <span className="gold">DROPS</span>
          </h2>
          <p className="section-subtitle">
            Each pair is hand-selected for quality, style, and cultural significance.
          </p>
        </div>

        <div className="filters-bar">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search sneakers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="search-input"
            />
          </div>

          <div className="filter-chips" id="category-filters">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={`chip ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-chips" style={{ marginBottom: '32px' }} id="brand-filters">
          {BRANDS.map((b) => (
            <button
              key={b}
              className={`chip ${brand === b ? 'active' : ''}`}
              onClick={() => setBrand(b)}
            >
              {b}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">👟</div>
            <h3>No sneakers found</h3>
            <p style={{ marginTop: 8, fontSize: '0.875rem' }}>Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="product-grid" id="product-grid">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="product-card"
                id={`product-card-${product.id}`}
              >
                <div className="product-card-image">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                  {product.featured && (
                    <span className="product-card-badge badge-featured">Featured</span>
                  )}
                  {product.stock <= 5 && product.stock > 0 && (
                    <span className="product-card-badge badge-low-stock" style={{ top: product.featured ? 44 : 12 }}>
                      Low Stock
                    </span>
                  )}
                  <button
                    className="product-card-quick"
                    onClick={(e) => handleQuickAdd(e, product)}
                    id={`quick-add-${product.id}`}
                  >
                    + Quick Add to Cart
                  </button>
                </div>
                <div className="product-card-info">
                  <div className="product-brand">{product.brand}</div>
                  <div className="product-name">{product.name}</div>
                  <div className="product-footer">
                    <div className="product-price">${product.price}</div>
                    <div className={`product-stock ${product.stock <= 5 ? 'low' : ''}`}>
                      {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* BRANDS SECTION */}
      <section id="brands" style={{ padding: '60px 40px', maxWidth: 1300, margin: '0 auto' }}>
        <div className="section-header">
          <div className="section-tag">Partners</div>
          <h2 className="section-title">TOP <span className="gold">BRANDS</span></h2>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          {BRANDS.filter(b => b !== 'All').map((b) => (
            <button
              key={b}
              onClick={() => { setBrand(b); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }) }}
              style={{
                padding: '16px 32px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--text-secondary)',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'var(--font)',
              }}
              onMouseEnter={e => {
                (e.target as HTMLElement).style.borderColor = 'var(--gold)'
                ;(e.target as HTMLElement).style.color = 'var(--gold)'
              }}
              onMouseLeave={e => {
                (e.target as HTMLElement).style.borderColor = 'var(--border)'
                ;(e.target as HTMLElement).style.color = 'var(--text-secondary)'
              }}
            >
              {b}
            </button>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">colli_Luxury</div>
            <p className="footer-tagline">
              Premium sneakers for those who appreciate the art of footwear. 
              Authentic, exclusive, and always on point.
            </p>
          </div>
          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><a href="#catalog">All Sneakers</a></li>
              <li><a href="#brands">Browse Brands</a></li>
              <li><Link href="/cart">Shopping Cart</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Brands</h4>
            <ul>
              {['Nike', 'Adidas', 'Jordan', 'Yeezy'].map(b => (
                <li key={b}><a href="#catalog" onClick={() => setBrand(b)}>{b}</a></li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Info</h4>
            <ul>
              <li><a href="#">Authenticity Guarantee</a></li>
              <li><a href="#">Shipping Policy</a></li>
              <li><a href="#">Returns</a></li>
              <li><Link href="/admin">Admin</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2025 colli_Luxury. All rights reserved.</span>
          <span>Premium Sneaker Boutique</span>
        </div>
      </footer>

      {toast && (
        <div className="toast success" id="cart-toast">
          <span>✓</span> {toast}
        </div>
      )}
    </>
  )
}

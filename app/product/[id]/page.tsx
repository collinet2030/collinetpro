'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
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

export default function ProductPage() {
  const { id } = useParams()
  const router = useRouter()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [added, setAdded] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => {
        if (!r.ok) router.push('/')
        return r.json()
      })
      .then((data) => {
        setProduct(data)
        setLoading(false)
      })
      .catch(() => router.push('/'))
  }, [id, router])

  const handleAddToCart = () => {
    if (!product || !selectedSize) return
    addItem({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl,
      size: selectedSize,
      quantity: 1,
    })
    setAdded(true)
    setToast(`${product.name} (Size ${selectedSize}) added!`)
    setTimeout(() => { setAdded(false); setToast(null) }, 3000)
  }

  if (loading) {
    return (
      <div className="product-detail">
        <div className="skeleton" style={{ height: 500, borderRadius: 20 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 40, borderRadius: 8 }} />
          ))}
        </div>
      </div>
    )
  }

  if (!product) return null

  const sizes: number[] = JSON.parse(product.sizes)

  return (
    <>
      <div className="product-detail">
        {/* IMAGE */}
        <div className="product-detail-image">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            style={{ objectFit: 'cover' }}
            priority
          />
        </div>

        {/* INFO */}
        <div className="product-detail-info">
          <Link
            href="/"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to catalog
          </Link>

          <div>
            <div className="product-detail-brand">{product.brand}</div>
            <h1 className="product-detail-name">{product.name}</h1>
          </div>

          <div className="product-detail-price">${product.price}</div>

          <p className="product-detail-desc">{product.description}</p>

          {/* SIZE SELECTOR */}
          <div>
            <div className="size-label">
              Select Size (US) {selectedSize && <span style={{ color: 'var(--gold)' }}>— {selectedSize}</span>}
            </div>
            <div className="size-grid" id="size-grid">
              {sizes.map((size) => (
                <button
                  key={size}
                  className={`size-btn ${selectedSize === String(size) ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(String(size))}
                  id={`size-btn-${size}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            className="add-to-cart-btn"
            onClick={handleAddToCart}
            disabled={!selectedSize || product.stock === 0}
            id="add-to-cart-btn"
          >
            {product.stock === 0
              ? 'Out of Stock'
              : !selectedSize
              ? 'Select a Size'
              : added
              ? '✓ Added to Cart!'
              : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  Add to Cart
                </>
              )}
          </button>

          <div className="product-meta">
            <div className="product-meta-row">
              <span className="label">Category</span>
              <span className="value">{product.category}</span>
            </div>
            <div className="product-meta-row">
              <span className="label">Brand</span>
              <span className="value">{product.brand}</span>
            </div>
            <div className="product-meta-row">
              <span className="label">Stock</span>
              <span className="value" style={{ color: product.stock <= 5 ? '#fbbf24' : '#4ade80' }}>
                {product.stock === 0 ? 'Out of stock' : `${product.stock} pairs available`}
              </span>
            </div>
            <div className="product-meta-row">
              <span className="label">Authenticity</span>
              <span className="value" style={{ color: '#4ade80' }}>✓ 100% Verified</span>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast success" id="product-toast">
          <span>✓</span> {toast}
        </div>
      )}
    </>
  )
}

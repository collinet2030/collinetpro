import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/cart-context'
import Navbar from './components/Navbar'

export const metadata: Metadata = {
  title: 'colli_Luxury | Premium Sneaker Boutique',
  description:
    'Discover the most exclusive sneakers in the world. colli_Luxury curates the finest kicks — Jordan, Yeezy, Nike, Adidas and more.',
  keywords: 'luxury sneakers, limited edition shoes, Jordan, Yeezy, Nike, Adidas',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <CartProvider>
          <Navbar />
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  )
}

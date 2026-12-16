import { Suspense } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import CartSidebar from '@/components/cart/CartSidebar'
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="announcement-bar">
        🇵🇰 Nationwide COD Available
      </div>
      <Navbar />
      <CartSidebar />
      <main>{children}</main>
      <Footer />
    </>
  )
}

'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Package, Tag, ShoppingBag, Menu, X, LogOut, ExternalLink } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { markAdminStoreViewOpened } from '@/lib/admin-store-view'

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Package, label: 'Products', href: '/admin/products' },
  { icon: Tag, label: 'Categories', href: '/admin/categories' },
  { icon: ShoppingBag, label: 'Orders', href: '/admin/orders' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    // Rely on Supabase's built-in autoRefreshToken.
    // Removed manual refresh interval to prevent token reuse errors and session drops.
  }, [])

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    const supabase = createClient()
    
    // 1. Clear localStorage instantly
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('sb-')) {
        localStorage.removeItem(key)
      }
    }
    localStorage.removeItem('Garrison Store-cart')

    // 2. Clear cookies instantly
    const cookies = document.cookie.split(';')
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf('=')
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim()
      if (name.startsWith('sb-')) {
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'
      }
    }

    // 3. Invalidate session in background (no await, won't hang)
    supabase.auth.signOut().catch(() => {})

    // 4. Force hard reload to fresh guest state
    window.location.href = '/'
  }

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-sm text-text-primary"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:translate-x-0 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-gray-100 flex-shrink-0">
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-heading font-bold text-text-primary">Garrison</span>
            <span className="text-2xl font-heading font-bold text-brand-orange"> Store</span>
          </Link>
          <p className="text-text-muted text-xs mt-1 font-medium tracking-wide">ADMINISTRATION</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const active = item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${active
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-text-secondary hover:bg-brand-green/10 hover:text-brand-green'
                  }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 flex-shrink-0 space-y-2">
          <button
            type="button"
            onClick={() => {
              markAdminStoreViewOpened()
              window.open('/?admin_view=1', '_blank')
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-brand-green hover:bg-brand-green/5 transition-all w-full text-sm font-medium"
          >
            <ExternalLink className="w-5 h-5" />
            View Store
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:text-red-600 hover:bg-red-50 transition-all w-full text-sm font-medium disabled:opacity-50"
          >
            <LogOut className="w-5 h-5" />
            {signingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </aside >
    </>
  )
}

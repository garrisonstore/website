'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Suspense, useState, useEffect, useRef } from 'react'
import { Search, ShoppingCart, User, Menu, ChevronDown, X, Heart, Loader2 } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'
import { useWishlist } from '@/components/providers/WishlistProvider'
import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import MobileMenu from './MobileMenu'

/* ─── Navigation structure ───────────────────────────────────── */
const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Best Sellers', href: '/shop?filter=bestseller' },
  { label: 'Plants', href: '/shop/plants' },
  { label: 'Planters', href: '/shop/planters' },
  {
    label: 'Decor',
    href: '/shop/decor',
    dropdown: [
      { label: 'Clocks', href: '/shop/clocks' },
      { label: 'Lamps', href: '/shop/lamps' },
      { label: 'Mirrors', href: '/shop/mirrors' },
      { label: 'Wall Art', href: '/shop/wall-art' },
    ],
  },
  { label: 'Contact', href: '/contact' },
]



function NavbarInner() {
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  const navRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const { toggleCart } = useCartStore()
  const count = useCartStore(state => state.itemCount())
  const { wishlistCount } = useWishlist()
  
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const supabase = createClient()

  // Detect if we're on an admin_view storefront page
  const isAdminViewPage = searchParams.get('admin_view') === '1'

  // Gate persisted-store badges behind mount to prevent hydration mismatch.
  // The cart store uses zustand/persist (localStorage) so count differs between
  // server (0) and client (possibly >0). Rendering badges only after mount ensures
  // server and client produce identical HTML during hydration.
  const [loginReturnTo, setLoginReturnTo] = useState('/')

  useEffect(() => {
    setIsMounted(true)
    // We keep the exact currentUrl, including admin_view=1 if present.
    // This allows resolveLoginRedirect to know if this login originated from the View Store tab.
    setLoginReturnTo(window.location.pathname + window.location.search)
  }, [pathname])

  // Force session refresh when admin opens storefront via View Store
  // This ensures the auth state is synced from cookies in the new tab
  useEffect(() => {
    if (!isMounted) return
    if (isAdminViewPage && !user && !authLoading) {
      // Session may exist in cookies but client hasn't picked it up yet
      // Force a session refresh from cookies
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          // Session found — trigger a re-render by refreshing the router
          router.refresh()
        }
      })
    }
  }, [isMounted, isAdminViewPage, user, authLoading])

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    setAccountDropdownOpen(false)
    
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

  /* Scroll shadow */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Auto-focus search */
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  /* Close dropdowns on outside click */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
        setAccountDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  /* Close dropdowns on Escape */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { 
        setOpenDropdown(null)
        setSearchOpen(false)
        setAccountDropdownOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const toggleDropdown = (label: string) =>
    setOpenDropdown((prev) => (prev === label ? null : label))

  return (
    <>
      <nav
        id="main-navbar"
        ref={navRef}
        className={`navbar transition-all duration-300 ${scrolled ? 'shadow-md' : ''}`}
      >
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 md:h-[72px]">

            {/* ── Mobile Hamburger ─────────────────────────── */}
            <button
              id="mobile-menu-btn"
              className="lg:hidden p-2 text-text-secondary hover:text-brand-green transition-colors rounded-lg hover:bg-bg-secondary"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* ── Logo ──────────────────────────────────────── */}
            <Link href="/" id="navbar-logo" className="flex items-center h-16 md:h-[72px] shrink-0 group">
              <Image
                src="/logo.png"
                alt="Garrison Store — Home Decor"
                width={255}
                height={215}
                className="h-full w-auto object-contain group-hover:opacity-85 transition-opacity duration-200"
                priority
              />
            </Link>

            {/* ── Desktop Nav links ─────────────────────────── */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) =>
                link.dropdown ? (
                  /* Dropdown item */
                  <div key={link.label} className="relative">
                    <button
                      id={`nav-${link.label.toLowerCase()}`}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                        ${openDropdown === link.label
                          ? 'text-brand-green bg-bg-secondary'
                          : 'text-text-secondary hover:text-brand-green hover:bg-bg-secondary'
                        }`}
                      onClick={() => toggleDropdown(link.label)}
                      aria-expanded={openDropdown === link.label}
                    >
                      {link.label}
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === link.label ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {/* Dropdown panel */}
                    {openDropdown === link.label && (
                      <div
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-52
                          bg-bg-primary rounded-2xl shadow-2xl border border-brand-gold/20
                          py-2 animate-fade-in z-50 overflow-hidden"
                      >
                        {/* Pill header */}
                        <div className="px-4 pt-1 pb-2 border-b border-brand-gold/10">
                          <Link
                            href={link.href}
                            className="text-xs font-semibold text-brand-olive uppercase tracking-widest hover:text-brand-green transition-colors"
                            onClick={() => setOpenDropdown(null)}
                          >
                            All {link.label}
                          </Link>
                        </div>

                        {link.dropdown.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                              hover:text-brand-green hover:bg-bg-secondary transition-all duration-150 group/item"
                            onClick={() => setOpenDropdown(null)}
                          >
                            <span className="font-medium">{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Regular link */
                  <Link
                    key={link.href}
                    href={link.href}
                    id={`nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                    className="relative px-3 py-2 rounded-lg text-sm font-medium text-text-secondary
                      hover:text-brand-green hover:bg-bg-secondary transition-all duration-200 group"
                  >
                    {link.label}
                    <span className="absolute bottom-1 left-3 right-3 h-px bg-brand-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full" />
                  </Link>
                )
              )}
            </div>

            {/* ── Right icon group ──────────────────────────── */}
            <div className="flex items-center gap-0.5 md:gap-1">

              {/* Search */}
              {searchOpen ? (
                <div className="flex items-center gap-2 bg-bg-secondary rounded-full px-4 py-2 animate-fade-in border border-brand-gold/30">
                  <Search className="w-4 h-4 text-text-muted shrink-0" />
                  <input
                    ref={searchRef}
                    id="navbar-search-input"
                    type="text"
                    placeholder="Search products…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
                      }
                      if (e.key === 'Escape') setSearchOpen(false)
                    }}
                    className="bg-transparent outline-none text-sm w-32 md:w-52 text-text-primary placeholder:text-text-muted"
                  />
                  <button
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="text-text-muted hover:text-text-primary transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  id="navbar-search-btn"
                  onClick={() => setSearchOpen(true)}
                  className="p-2 text-text-secondary hover:text-brand-green hover:bg-bg-secondary rounded-lg transition-all duration-200"
                  aria-label="Search"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}

              {/* Wishlist */}
              <Link
                href="/wishlist"
                id="navbar-wishlist-btn"
                className="relative p-2 text-text-secondary hover:text-brand-orange hover:bg-bg-secondary rounded-lg transition-all duration-200 hidden sm:flex items-center"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart className="w-5 h-5" />
                {isMounted && wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Account */}
              <div className="relative">
                <button
                  onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                  id="navbar-account-btn"
                  className="p-2 text-text-secondary hover:text-brand-green hover:bg-bg-secondary rounded-lg transition-all duration-200 flex items-center"
                  aria-label="Account"
                  aria-expanded={accountDropdownOpen}
                >
                  <User className="w-5 h-5" />
                </button>
                {accountDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-bg-primary rounded-2xl shadow-2xl border border-brand-gold/20 py-2 animate-fade-in z-50 overflow-hidden">
                    {authLoading ? (
                      /* Show loading spinner while auth state is initializing */
                      <div className="px-4 py-3 flex items-center gap-2 text-text-muted text-sm">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Checking session...</span>
                      </div>
                    ) : user ? (
                      <>
                        <div className="px-4 py-2 border-b border-brand-gold/10">
                          <p className="text-xs text-text-muted">Hello 👋</p>
                          <p className="text-sm font-semibold text-text-primary truncate mt-0.5 font-heading">
                            {user.user_metadata?.full_name || user.email?.split('@')[0]}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          className="block px-4 py-2 text-sm text-text-secondary hover:text-brand-green hover:bg-bg-secondary transition-all font-medium"
                          onClick={() => setTimeout(() => setAccountDropdownOpen(false), 150)}
                        >
                          My Account
                        </Link>
                        <Link
                          href="/orders"
                          className="block px-4 py-2 text-sm text-text-secondary hover:text-brand-green hover:bg-bg-secondary transition-all font-medium"
                          onClick={() => setTimeout(() => setAccountDropdownOpen(false), 150)}
                        >
                          My Orders
                        </Link>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          disabled={signingOut}
                          className="w-full text-left px-4 py-2 text-sm text-brand-orange hover:bg-brand-orange/10 transition-all font-semibold border-t border-brand-gold/10 mt-1 disabled:opacity-50"
                        >
                          {signingOut ? 'Signing out...' : 'Sign Out'}
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href={
                            pathname === '/login'
                              ? '/login'
                              : `/login?returnTo=${encodeURIComponent(loginReturnTo)}`
                          }
                          className="block px-4 py-2.5 text-sm text-text-secondary hover:text-brand-green hover:bg-bg-secondary transition-all font-semibold"
                          onClick={() => setTimeout(() => setAccountDropdownOpen(false), 150)}
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/signup"
                          className="block px-4 py-2.5 text-sm text-text-secondary hover:text-brand-green hover:bg-bg-secondary transition-all font-semibold"
                          onClick={() => setTimeout(() => setAccountDropdownOpen(false), 150)}
                        >
                          Create Account
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Cart */}
              <button
                id="navbar-cart-btn"
                onClick={toggleCart}
                className="relative p-2 text-text-secondary hover:text-brand-green hover:bg-bg-secondary rounded-lg transition-all duration-200"
                aria-label={`Cart (${count} items)`}
              >
                <ShoppingCart className="w-5 h-5" />
                {isMounted && count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  )
}

export default function Navbar() {
  return (
    <Suspense fallback={<div className="h-16 md:h-[72px] bg-bg-primary" />}>
      <NavbarInner />
    </Suspense>
  )
}

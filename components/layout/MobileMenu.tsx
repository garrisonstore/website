'use client'

import { X, ChevronRight, Heart, TrendingUp, Sparkles, Gift, Leaf, Flower2, Clock, Lamp, Maximize2, Image as ImageIcon, LayoutDashboard, Package, Mail } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect } from 'react'

const MENU_SECTIONS = [
  {
    title: 'Discover',
    links: [
      { label: 'Best Sellers', href: '/shop?filter=bestseller', icon: TrendingUp },
      { label: 'New Arrivals',  href: '/shop?filter=new',   icon: Sparkles },
      { label: 'Combo Deals',   href: '/shop?filter=combo', icon: Gift },
    ],
  },
  {
    title: 'Shop By Category',
    links: [
      { label: 'Plants',   href: '/shop/plants',    icon: Leaf },
      { label: 'Planters', href: '/shop/planters',  icon: Flower2 },
      { label: 'Clocks',   href: '/shop/clocks',    icon: Clock },
      { label: 'Lamps',    href: '/shop/lamps',     icon: Lamp },
      { label: 'Mirrors',  href: '/shop/mirrors',   icon: Maximize2 },
      { label: 'Wall Art', href: '/shop/wall-art',  icon: ImageIcon },
    ],
  },
  {
    title: 'My Account',
    links: [
      { label: 'Dashboard',  href: '/dashboard', icon: LayoutDashboard },
      { label: 'My Orders',  href: '/orders',    icon: Package },
      { label: 'Wishlist',   href: '/wishlist',   icon: Heart },
      { label: 'Contact Us', href: '/contact',    icon: Mail },
    ],
  },
]

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function MobileMenu({ isOpen, onClose }: Props) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="mobile-menu" id="mobile-menu">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="mobile-menu-drawer flex flex-col" style={{ background: 'var(--bg-primary)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-gold/20">
          <Link href="/" onClick={onClose} className="flex items-center">
            <Image
              src="/logo.png"
              alt="Garrison Store — Home Decor"
              width={110}
              height={55}
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            onClick={onClose}
            className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
            id="mobile-menu-close"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wishlist quick-access strip */}
        <Link
          href="/wishlist"
          onClick={onClose}
          className="flex items-center gap-3 mx-4 my-3 px-4 py-3 rounded-xl bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20 transition-colors"
          id="mobile-wishlist-btn"
        >
          <Heart className="w-4 h-4" />
          <span className="text-sm font-semibold">My Wishlist</span>
        </Link>

        {/* Links */}
        <div className="flex-1 overflow-y-auto py-2">
          {MENU_SECTIONS.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="px-5 text-[10px] font-bold text-brand-olive uppercase tracking-[0.15em] mb-1">
                {section.title}
              </p>
              {section.links.map((link) => {
                const Icon = link.icon
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center justify-between px-5 py-3 text-text-primary hover:bg-bg-secondary hover:text-brand-green transition-colors group"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-text-muted group-hover:text-brand-green transition-colors shrink-0" />
                      <span className="font-medium text-sm">{link.label}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand-green transition-colors" />
                  </Link>
                )
              })}
            </div>
          ))}
        </div>

        {/* Bottom strip */}
        <div className="px-5 py-4 border-t border-brand-gold/20" style={{ background: 'var(--bg-secondary)' }}>
          <p className="text-xs text-text-muted text-center leading-relaxed">
            Nationwide COD &nbsp;·&nbsp;
          </p>
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { Facebook, Instagram, MessageCircle, Mail, Phone, Truck, ShieldCheck, RefreshCw } from 'lucide-react'

const CATEGORIES = [
  { label: 'Plants', href: '/shop/plants' },
  { label: 'Planters', href: '/shop/planters' },
  { label: 'Clocks', href: '/shop/clocks' },
  { label: 'Lamps', href: '/shop/lamps' },
  { label: 'Mirrors', href: '/shop/mirrors' },
  { label: 'Wall Art', href: '/shop/wall-art' },
]

const QUICK_LINKS = [
  { label: 'Shop All', href: '/shop' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Returns Policy', href: '/returns' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand-green text-white" id="site-footer">
      {/* Main Footer */}
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center mb-4">
              <Image
                src="/logo-cropped.png"
                alt="Garrison Store — Home Decor"
                width={255}
                height={215}
                className="h-16 md:h-20 w-auto object-contain brightness-0 invert"
              />
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              Premium home décor curated for Pakistani homes. Bringing elegance and warmth to every space — delivered to your door with COD.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://www.facebook.com/garrisonstore"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-gold transition-colors"
                aria-label="Facebook"
                id="footer-facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/garrison_ecommerce"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-gold transition-colors"
                aria-label="Instagram"
                id="footer-instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP || '923365592277'}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-500 transition-colors"
                aria-label="WhatsApp"
                id="footer-whatsapp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-5 text-brand-gold">
              Categories
            </h3>
            <ul className="space-y-3">
              {CATEGORIES.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="text-white/70 hover:text-white hover:text-brand-gold transition-colors text-sm"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-5 text-brand-gold">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-white transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-5 text-brand-gold">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-brand-gold shrink-0" />
                <a
                  href="mailto:hello@garrisonstore.pk"
                  className="text-white/70 hover:text-white transition-colors text-sm"
                >
                  hello@garrisonstore.pk
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-brand-gold shrink-0" />
                <a
                  href="tel:+923365592277"
                  className="text-white/70 hover:text-white transition-colors text-sm"
                >
                    +92 336 5592277
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 mt-0.5 text-green-400 shrink-0" />
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP || '923365592277'}?text=Hi! I have a question about my order`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-white transition-colors text-sm"
                >
                  WhatsApp Support
                </a>
              </li>
            </ul>

            {/* Payment */}
            <div className="mt-6">
              <p className="text-xs text-white/50 mb-2">Payment Method</p>
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                <span className="text-xs font-semibold text-brand-gold">COD</span>
                <span className="text-xs text-white/70">Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Bar */}
      <div className="border-t border-white/10">
        <div className="container-custom py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/60">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5" /> Nationwide Delivery</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Premium Quality</span>
              <span className="flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" /> Damage Replacement</span>
            </div>
            <p>© {year} Garrison Store. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

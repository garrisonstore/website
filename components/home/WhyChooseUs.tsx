'use client'

import { Truck, Gem, RefreshCw, Package } from 'lucide-react'
import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const FEATURES = [
  {
    icon: Truck,
    title: 'Nationwide Delivery',
    description: 'Cash on Delivery available across all major cities in Pakistan — from Karachi to Gilgit.',
  },
  {
    icon: Gem,
    title: 'Premium Quality',
    description: 'Every piece is carefully hand-picked for quality, craftsmanship, and aesthetic appeal.',
  },
  {
    icon: RefreshCw,
    title: 'Damage Replacement',
    description: 'If your order arrives damaged, we replace it — no questions asked. Your satisfaction is our priority.',
  },
  {
    icon: Package,
    title: 'Secure Packaging',
    description: 'Each item is packed with care using protective materials to ensure safe delivery.',
  },
]

export default function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(() => {
    const loadScrollTrigger = async () => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      gsap.registerPlugin(ScrollTrigger)
      
      // Section title wipe
      ScrollTrigger.create({
        trigger: '.section-title-center',
        start: 'top 85%',
        onEnter: () => {
          document.querySelector('.section-title-center')?.classList.add('is-visible')
        },
        once: true,
      })

      // Cards stagger and scale
      gsap.fromTo('.trust-card',
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.trust-cards-container',
          start: 'top 80%',
        }
      }
    )

    gsap.fromTo('.trust-icon',
      { scale: 0.85 },
      {
        scale: 1,
        duration: 0.5,
        stagger: 0.12,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: '.trust-cards-container',
          start: 'top 80%',
        }
      }
    )
    }
    loadScrollTrigger()
  }, { scope: sectionRef })

  return (
    <section ref={sectionRef} id="why-choose-us" className="py-20 bg-bg-primary">
      <div className="container-custom">
        <div className="text-center mb-14">
          <h2 className="section-title section-title-center inline-block">
            Why Choose Us?
          </h2>
          <p className="text-text-secondary mt-6 max-w-lg mx-auto">
            We&apos;re more than just a decor shop — we&apos;re your partner in creating beautiful spaces
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 trust-cards-container">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="trust-card opacity-0 translate-y-6">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-green/10 mb-5 mx-auto trust-icon">
                  <Icon className="w-7 h-7 text-brand-green" strokeWidth={1.5} />
                </div>
                <h3 className="font-heading font-semibold text-lg text-text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

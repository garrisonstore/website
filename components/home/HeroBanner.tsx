'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, RotateCcw, Truck } from 'lucide-react'
import { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const TRUST_BADGES = [
  { icon: Truck,       label: 'Nationwide COD' },
  { icon: ShieldCheck, label: 'Premium Quality' },
  { icon: RotateCcw,   label: 'Free Replacement if Damaged' },
]

export default function HeroBanner() {
  const containerRef = useRef<HTMLElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const videoRef1 = useRef<HTMLVideoElement>(null)
  const videoRef2 = useRef<HTMLVideoElement>(null)
  const [videoError, setVideoError] = useState(false)

  useEffect(() => {
    const v1 = videoRef1.current
    const v2 = videoRef2.current
    if (!v1 || !v2) return

    let active = 1
    let isFading = false

    const onTimeUpdate = (vCurrent: HTMLVideoElement, vNext: HTMLVideoElement, currentId: number, nextId: number) => {
      if (isFading || active !== currentId) return

      // Start fade 1.5s before end
      if (vCurrent.duration > 0 && vCurrent.duration - vCurrent.currentTime <= 1.5) {
        isFading = true
        active = nextId

        vNext.currentTime = 0
        vNext.play().catch(() => {})

        vCurrent.style.opacity = '0'
        vNext.style.opacity = '1'

        // Reset fading flag after fade completes
        setTimeout(() => {
          isFading = false
          vCurrent.pause()
        }, 1500)
      }
    }

    const t1 = () => onTimeUpdate(v1, v2, 1, 2)
    const t2 = () => onTimeUpdate(v2, v1, 2, 1)

    v1.addEventListener('timeupdate', t1)
    v2.addEventListener('timeupdate', t2)

    return () => {
      v1.removeEventListener('timeupdate', t1)
      v2.removeEventListener('timeupdate', t2)
    }
  }, [])

  useGSAP(() => {
    // Word stagger
    gsap.from('.hero-word', {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.06,
    })

    // Parallax scroll
    const handleScroll = () => {
      if (bgRef.current) {
        bgRef.current.style.transform = `translateY(${window.scrollY * 0.4}px)`
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, { scope: containerRef })

  return (
    <section
      ref={containerRef}
      id="hero-banner"
      className="relative min-h-[85vh] md:min-h-[90vh] flex items-center overflow-hidden"
    >
      {/* Background Video (place `public/hero.mp4`) */}
      <div ref={bgRef} className="absolute inset-0 origin-top">
        <video
          ref={videoRef1}
          src="/garrison-hero-section.mp4"
          aria-hidden
          autoPlay
          muted
          playsInline
          onError={() => setVideoError(true)}
          className={`${videoError ? 'hidden' : 'absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1500ms] ease-in-out'}`}
          style={{ opacity: 1 }}
        />
        <video
          ref={videoRef2}
          src="/garrison-hero-section.mp4"
          aria-hidden
          muted
          playsInline
          className={`${videoError ? 'hidden' : 'absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1500ms] ease-in-out'}`}
          style={{ opacity: 0 }}
        />
        {/* Fallback background image if video not available */}
        <div className={`${videoError ? '' : 'hidden'} w-full h-full` }>
          <Image
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85"
            alt="Beautiful home decor interior"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
        </div>
        {/* Gradient overlay */}
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />
      </div>

      {/* Content */}
      <div className="relative w-full px-6 md:px-16 lg:px-24 py-20">
        <div className="max-w-2xl animate-fade-in-up text-left">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-brand-gold/20 backdrop-blur-sm border border-brand-gold/40 text-brand-gold px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <span>New Collection — Spring 2026</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight mb-6 flex flex-wrap justify-start gap-x-3 gap-y-2">
            <span className="hero-word">Elevate</span>
            <span className="hero-word">Your</span>
            <span className="hero-word">Home</span>
            <span className="hero-word">with</span>
            <span className="text-brand-gold hero-word">Premium</span>
            <span className="text-brand-gold hero-word">Decor</span>
          </h1>

          {/* Subtext */}
          <p className="text-lg md:text-xl text-white/85 mb-10 leading-relaxed max-w-xl">
            Discover carefully selected décor — from tabletop plants to handcrafted vases and wall accents. Delivered to your door across Pakistan.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row justify-start gap-4 mb-12">
            <Link
              href="/shop"
              id="hero-shop-now-btn"
              className="btn-primary text-center inline-flex items-center justify-center gap-2 text-base px-8 py-4"
            >
              Shop Now
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/shop?filter=new"
              id="hero-new-arrivals-btn"
              className="inline-flex items-center justify-center gap-2 text-base px-8 py-4 rounded-md font-semibold text-white border-2 border-white/60 hover:border-white hover:bg-white/10 transition-all duration-200"
            >
              View New Arrivals
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-start gap-4">
            {TRUST_BADGES.map((badge) => {
              const Icon = badge.icon
              return (
                <div
                  key={badge.label}
                  className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full"
                >
                  <Icon className="w-4 h-4 text-white/80" />
                  <span className="text-sm text-white/90 font-medium">{badge.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-px h-12 bg-white/40" />
        <div className="w-2 h-2 rounded-full bg-white/60" />
      </div>
    </section>
  )
}

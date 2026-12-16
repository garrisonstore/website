import Image from 'next/image'
import { Instagram } from 'lucide-react'

const INSTAGRAM_IMAGES = [
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80',
  'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&q=80',
  'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=400&q=80',
  'https://images.unsplash.com/photo-1560448205-4d9b3e6bb6db?w=400&q=80',
  'https://images.unsplash.com/photo-1567016432779-094069958ea5?w=400&q=80',
]

const HANDLE = 'garrison_ecommerce'

export default function InstagramFeed() {
  return (
    <section id="instagram-feed" className="py-20 bg-bg-secondary">
      <div className="container-custom">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Instagram className="w-6 h-6 text-brand-orange" />
            <h2 className="section-title section-title-center inline-block">
              @{HANDLE}
            </h2>
          </div>
          <p className="text-text-secondary">
            Follow us for daily décor inspiration and behind-the-scenes
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3 mb-8">
          {INSTAGRAM_IMAGES.map((src, i) => (
            <a
              key={i}
              href={`https://www.instagram.com/${HANDLE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="aspect-square relative overflow-hidden rounded-lg group"
              id={`instagram-post-${i + 1}`}
            >
              <Image
                src={src}
                alt={`Garrison Store Instagram post ${i + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 640px) 33vw, 16vw"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-brand-green/0 group-hover:bg-brand-green/40 transition-colors duration-300 flex items-center justify-center">
                <Instagram className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <a
            href={`https://www.instagram.com/${HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            id="instagram-follow-btn"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white font-semibold px-8 py-3 rounded-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
          >
            <Instagram className="w-5 h-5" />
            Follow Us on Instagram
          </a>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useState, useEffect, useRef } from 'react'
import { useCartStore } from '@/lib/store/cart'
import { formatPrice, calculateDeliveryFee, generateOrderNumber } from '@/lib/utils'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Package, CreditCard, ChevronDown, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Address } from '@/types'

// Pakistan provinces and cities (simplified without the npm package for SSR compat)
const PROVINCES: Record<string, string[]> = {
  Punjab: [
    'Lahore',
    'Faisalabad',
    'Rawalpindi',
    'Gujranwala',
    'Multan',
    'Sialkot',
    'Bahawalpur',
    'Sargodha',
    'Sheikhupura',
    'Jhang',
    'Gujrat',
    'Rahim Yar Khan',
    'Sahiwal',
    'Okara',
    'Wah Cantonment',
    'Dera Ghazi Khan',
    'Kasur',
    'Mianwali',
    'Attock',
    'Chakwal',
    'Jhelum',
    'Murree',
    'Taxila',
    'Hafizabad',
    'Khanewal',
    'Muzaffargarh',
    'Vehari',
    'Lodhran',
    'Pakpattan',
    'Narowal',
    'Mandi Bahauddin',
    'Toba Tek Singh',
    'Bhakkar',
    'Khushab',
    'Layyah',
    'Nankana Sahib',
    'Chiniot',
    'Wazirabad',
    'Kamoke',
    'Gujranwala Cantonment',
    'Jaranwala',
    'Samundri',
    'Daska',
    'Pasrur',
    'Shorkot',
    'Hasilpur',
    'Liaquatpur',
    'Sadiqabad',
    'Kot Addu',
    'Burewala',
    'Arifwala',
    'Depalpur',
    'Renala Khurd',
    'Pattoki',
    'Chichawatni',
    'Mailsi',
    'Kahror Pakka',
    'Dunyapur',
    'Kabirwala',
    'Mian Channu',
    'Shujaabad',
    'Jalalpur Pirwala',
    'Lodhran',
    'Alipur',
    'Jatoi',
    'Taunsa',
    'Kot Mithan',
    'Rajanpur',
    'Fazilpur',
    'Lalian',
    'Bhawana',
    'Shahkot',
    'Sangla Hill',
    'Safdarabad',
    'Kallar Syedan',
    'Gujar Khan',
    'Kahuta',
    'Khewra',
    'Pind Dadan Khan',
    'Dina',
    'Sohawa',
    'Fateh Jang',
    'Hasan Abdal',
    'Hazro',
    'Pindi Gheb',
    'Talagang',
    'Kallar Kahar',
    'Choa Saidan Shah',
    'Bhalwal',
    'Kot Momin',
    'Shahpur',
    'Silianwali',
    'Kalabagh',
    'Isakhel',
    'Kundian',
    'Darya Khan',
    'Kallur Kot',
    'Mankera'
  ],

  Sindh: [
    'Karachi',
    'Hyderabad',
    'Sukkur',
    'Larkana',
    'Nawabshah',
    'Mirpur Khas',
    'Thatta',
    'Jacobabad',
    'Shikarpur',
    'Khairpur',
    'Dadu',
    'Badin',
    'Tando Adam',
    'Tando Allahyar',
    'Matiari',
    'Sanghar',
    'Ghotki',
    'Kashmore',
    'Naushahro Feroze',
    'Umerkot',
    'Jamshoro',
    'Kotri',
    'Tando Muhammad Khan',
    'Shahdadkot',
    'Qambar',
    'Ratodero',
    'Dokri',
    'Kandhkot',
    'Kandhra',
    'Rohri',
    'Pano Aqil',
    'Daharki',
    'Mirpur Mathelo',
    'Gambat',
    'Sobhodero',
    'Nawabshah',
    'Moro',
    'Kandiaro',
    'Mehrabpur',
    'Sakrand',
    'Shahdadpur',
    'Tando Jam',
    'Hala',
    'Moro',
    'Sehwan',
    'Mehar',
    'K.N. Shah',
    'Johi',
    'Thari Mirwah',
    'Pir Jo Goth',
    'Ranipur',
    'Kot Diji',
    'Nara',
    'Mithi',
    'Nagarparkar',
    'Islamkot',
    'Diplo',
    'Samaro',
    'Kunri',
    'Pithoro',
    'Digri',
    'Kot Ghulam Muhammad',
    'Jhuddo',
    'Tando Bago',
    'Matli',
    'Golarchi',
    'Sujawal',
    'Mirpur Bathoro',
    'Daro',
    'Thatta',
    'Makli',
    'Jati',
    'Keti Bandar',
    'Ghorabari'
  ],

  'Khyber Pakhtunkhwa': [
    'Peshawar',
    'Abbottabad',
    'Mardan',
    'Mingora',
    'Kohat',
    'Dera Ismail Khan',
    'Bannu',
    'Nowshera',
    'Mansehra',
    'Charsadda',
    'Swabi',
    'Haripur',
    'Karak',
    'Hangu',
    'Chitral',
    'Dir',
    'Timergara',
    'Batkhela',
    'Tank',
    'Lakki Marwat',
    'Parachinar',
    'Daggar',
    'Topi',
    'Marghuz',
    'Risalpur',
    'Jehangira',
    'Akora Khattak',
    'Amangarh',
    'Kabal',
    'Barikot',
    'Matta',
    'Khwazakhela',
    'Saidu Sharif',
    'Mingora',
    'Kanju',
    'Bahrain',
    'Kalam',
    'Besham',
    'Alpuri',
    'Battagram',
    'Oghi',
    'Balakot',
    'Shinkiari',
    'Havelian',
    'Lora',
    'Sherwan',
    'Dargai',
    'Takht-i-Bahi',
    'Katlang',
    'Rustam',
    'Toru',
    'Risalpur',
    'Pabbi',
    'Kheshgi',
    'Landi Arbab',
    'Jamrud',
    'Landi Kotal',
    'Bara',
    'Khyber',
    'Kohat',
    'Lachi',
    'Dara Adam Khel',
    'Doaba',
    'Thall',
    'Mir Ali',
    'Miranshah',
    'Bannu',
    'Domel',
    'Serai Naurang',
    'Kulachi',
    'Daraban',
    'Paharpur',
    'Wana',
    'Ladha',
    'Razmak'
  ],

  Balochistan: [
    'Quetta',
    'Turbat',
    'Khuzdar',
    'Chaman',
    'Gwadar',
    'Hub',
    'Sibi',
    'Zhob',
    'Loralai',
    'Pishin',
    'Kalat',
    'Mastung',
    'Kharan',
    'Nushki',
    'Dalbandin',
    'Dera Murad Jamali',
    'Dera Allah Yar',
    'Usta Muhammad',
    'Chagai',
    'Awaran',
    'Barkhan',
    'Duki',
    'Harnai',
    'Jhal Magsi',
    'Jiwani',
    'Kech',
    'Killa Abdullah',
    'Killa Saifullah',
    'Kohlu',
    'Lasbela',
    'Lehri',
    'Musakhel',
    'Nasirabad',
    'Panjgur',
    'Sherani',
    'Sohbatpur',
    'Washuk',
    'Ziarat',
    'Ormara',
    'Pasni',
    'Buleda',
    'Mand',
    'Panjgur',
    'Kalat',
    'Surab',
    'Mangochar',
    'Nalak',
    'Wadh',
    'Bela',
    'Uthal',
    'Hub',
    'Dureji',
    'Gaddani'
  ],

  'Gilgit-Baltistan': [
    'Gilgit',
    'Skardu',
    'Hunza',
    'Ghanche',
    'Ghizer',
    'Astore',
    'Diamer',
    'Nagar',
    'Shigar',
    'Kharmang',
    'Danyor',
    'Juglot',
    'Gahkuch',
    'Chilas',
    'Bunji',
    'Jaglot',
    'Phander',
    'Yasin',
    'Ishkoman',
    'Gupis',
    'Puniyal',
    'Sost',
    'Aliabad',
    'Karimabad',
    'Gulmit',
    'Passu',
    'Khaplu',
    'Machulu',
    'Shigar',
    'Askole',
    'Minapin',
    'Naltar'
  ],

  'Azad Kashmir': [
    'Muzaffarabad',
    'Mirpur',
    'Rawalakot',
    'Kotli',
    'Bagh',
    'Sudhnoti',
    'Haveli',
    'Poonch',
    'Bhimber',
    'Neelum',
    'Athmuqam',
    'Keran',
    'Sharda',
    'Kel',
    'Dudhnial',
    'Chakothi',
    'Hattian Bala',
    'Chinari',
    'Chikar',
    'Dhirkot',
    'Arja',
    'Rawalakot',
    'Hajira',
    'Thorar',
    'Pallandri',
    'Mong',
    'Kotli',
    'Sehnsa',
    'Charhoi',
    'Khuiratta',
    'Dadyal',
    'Islamgarh',
    'Chakswari',
    'Bhimber',
    'Samahni',
    'Barnala'
  ],

  'Islamabad Capital Territory': [
    'Islamabad'
  ]
}


interface Props {
  defaultAddress?: Address | null
}

export default function CheckoutClient({ defaultAddress }: Props) {
  const { items, total, clearCart } = useCartStore()
  const router = useRouter()
  const subtotal = total()
  const deliveryFee = calculateDeliveryFee(subtotal)
  const grandTotal = subtotal + deliveryFee
  

  const [form, setForm] = useState({
    full_name: defaultAddress?.full_name || '',
    phone: defaultAddress?.phone || '',
    province: defaultAddress?.province || '',
    city: defaultAddress?.city || '',
    building: defaultAddress?.building || '',
    area: defaultAddress?.area || '',
    colony: defaultAddress?.colony || '',
    full_address: defaultAddress?.full_address || '',
    delivery_label: (defaultAddress?.label as 'HOME' | 'OFFICE') || 'HOME',
    promo_code: '',
    notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [cities, setCities] = useState<string[]>(
    defaultAddress?.province ? PROVINCES[defaultAddress.province] || [] : []
  )
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddress?.id || '')
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null)
  const applyingAddress = useRef(false)

  // Fetch saved addresses on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('addresses')
        .select('id, full_name, phone, province, city, area, building, colony, full_address, label, is_default')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })

      if (data && data.length > 0) {
        setSavedAddresses(data as Address[])
        if (!selectedAddressId && defaultAddress) {
          setSelectedAddressId(defaultAddress.id)
        }
      }
    }
    fetchAddresses()
  }, [defaultAddress, selectedAddressId])

  const applyAddress = (addr: Address) => {
    applyingAddress.current = true
    setCities(PROVINCES[addr.province] || [])
    setForm(f => ({
      ...f,
      full_name:      addr.full_name,
      phone:          addr.phone,
      province:       addr.province,
      city:           addr.city,
      building:       addr.building   ?? '',
      area:           addr.area       ?? '',
      colony:         addr.colony     ?? '',
      full_address:   addr.full_address ?? '',
      delivery_label: addr.label ?? 'HOME',
    }))
    // Allow province effect to run but prevent city reset
    setTimeout(() => { applyingAddress.current = false }, 0)
  }

  useEffect(() => {
    if (form.province) {
      const provinceCities = PROVINCES[form.province] || []
      setCities(provinceCities)
      // Don't reset city if we're programmatically applying a saved address
      // or if the current city is valid for this province
      if (!applyingAddress.current && !provinceCities.includes(form.city)) {
        setForm(f => ({ ...f, city: '' }))
      }
    }
  }, [form.province]) // eslint-disable-line react-hooks/exhaustive-deps

  if (placedOrderNumber) {
    return (
      <div className="container-custom py-16 text-center animate-fade-in" id="order-confirmation-inline">
        <div className="max-w-lg mx-auto">
          {/* Success Icon */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
            <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-3">
            Order Placed Successfully! 🎉
          </h1>
          <p className="text-text-secondary mb-6">
            Thank you for your order. Our team will call you shortly to confirm delivery.
          </p>

          {/* Order Number */}
          <div className="bg-brand-green/5 border border-brand-green/20 rounded-2xl p-5 mb-8">
            <p className="text-sm text-text-muted mb-1">Your Order Number</p>
            <p className="text-2xl font-heading font-bold text-brand-green tracking-wider">
              {placedOrderNumber}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/shop" className="btn-primary">
              Continue Shopping
            </a>
            <a
              href={`https://wa.me/923365592277?text=Hi! I placed an order ${placedOrderNumber} and want to track it`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-md transition-colors"
            >
              Track on WhatsApp
            </a>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="text-2xl font-heading font-bold mb-4">Your cart is empty</h1>
        <a href="/shop" className="btn-primary">Shop Now</a>
      </div>
    )
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.full_name.trim()) errs.full_name = 'Full name is required'
    if (!form.phone.trim() || !/^03\d{9}$/.test(form.phone)) errs.phone = 'Enter a valid Pakistani phone (03XXXXXXXXX)'
    if (!form.province) errs.province = 'Please select a province'
    if (!form.city) errs.city = 'Please select a city'
    if (!form.building.trim()) errs.building = 'Building/house number is required'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items,
          delivery: {
            full_name: form.full_name,
            phone: form.phone,
            province: form.province,
            city: form.city,
            building: form.building,
            area: form.area,
            colony: form.colony,
            full_address: form.full_address,
            delivery_label: form.delivery_label,
          },
          subtotal,
          delivery_fee: deliveryFee,
          total: grandTotal,
          notes: form.notes,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit order. Please try again.')
      }

      setPlacedOrderNumber(data.order_number || 'ORD-SUCCESS')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      await clearCart()
    } catch (err: any) {
      setErrors({ form: err.message || 'An error occurred while creating your order.' })
      setLoading(false)
    }
  }

  const update = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  return (
    <div className="container-custom py-10" id="checkout-page">
      <h1 className="text-3xl font-heading font-bold text-text-primary mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Delivery Form */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-heading font-semibold text-lg mb-5 flex items-center gap-2">
                <span className="w-7 h-7 bg-brand-green text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
                Delivery Information
              </h2>

              {errors.form && (
                <div className="mb-5 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 font-semibold animate-fade-in">
                  {errors.form}
                </div>
              )}

              {/* ── Saved address picker ── */}
              {savedAddresses.length > 0 && (
                <div className="mb-5 p-4 bg-brand-green/5 border border-brand-green/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-brand-green" />
                    <p className="text-sm font-semibold text-brand-green">Use a saved address</p>
                  </div>
                  <div className="relative">
                    <select
                      id="saved-address-select"
                      className="form-input appearance-none pr-10 text-sm"
                      value={selectedAddressId}
                      onChange={(e) => {
                        const addr = savedAddresses.find((a) => a.id === e.target.value)
                        if (addr) {
                          setSelectedAddressId(addr.id)
                          applyAddress(addr)
                        }
                      }}
                    >
                      {savedAddresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.label === 'OFFICE' ? '🏢' : '🏠'} {addr.full_name} — {addr.city}, {addr.province}
                          {addr.is_default ? ' (Default)' : ''}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="form-label" htmlFor="full_name">Full Name *</label>
                  <input id="full_name" className="form-input" placeholder="e.g. Ahmed Ali" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
                  {errors.full_name && <p className="form-error">{errors.full_name}</p>}
                </div>

                {/* Phone */}
                <div className="sm:col-span-2">
                  <label className="form-label" htmlFor="phone">Phone Number *</label>
                  <input id="phone" className="form-input" placeholder="03XXXXXXXXX" value={form.phone} onChange={(e) => update('phone', e.target.value)} maxLength={11} />
                  {errors.phone && <p className="form-error">{errors.phone}</p>}
                </div>

                {/* Province */}
                <div>
                  <label className="form-label" htmlFor="province">Province *</label>
                  <div className="relative">
                    <select id="province" className="form-input appearance-none pr-10" value={form.province} onChange={(e) => update('province', e.target.value)}>
                      <option value="">Select Province</option>
                      {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  </div>
                  {errors.province && <p className="form-error">{errors.province}</p>}
                </div>

                {/* City */}
                <div>
                  <label className="form-label" htmlFor="city">City *</label>
                  <div className="relative">
                    <select id="city" className="form-input appearance-none pr-10" value={form.city} onChange={(e) => update('city', e.target.value)} disabled={!form.province}>
                      <option value="">Select City</option>
                      {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  </div>
                  {errors.city && <p className="form-error">{errors.city}</p>}
                </div>

                {/* Building */}
                <div className="sm:col-span-2">
                  <label className="form-label" htmlFor="building">Building / House No / Street *</label>
                  <input id="building" className="form-input" placeholder="e.g. House 12, Street 4, Block A" value={form.building} onChange={(e) => update('building', e.target.value)} />
                  {errors.building && <p className="form-error">{errors.building}</p>}
                </div>

                {/* Area */}
                <div>
                  <label className="form-label" htmlFor="area">Area</label>
                  <input id="area" className="form-input" placeholder="e.g. DHA Phase 5" value={form.area} onChange={(e) => update('area', e.target.value)} />
                </div>

                {/* Colony */}
                <div>
                  <label className="form-label" htmlFor="colony">Colony / Landmark</label>
                  <input id="colony" className="form-input" placeholder="Nearby landmark" value={form.colony} onChange={(e) => update('colony', e.target.value)} />
                </div>

                {/* Full Address */}
                <div className="sm:col-span-2">
                  <label className="form-label" htmlFor="full_address">Full Address</label>
                  <input id="full_address" className="form-input" placeholder="Complete address for delivery" value={form.full_address} onChange={(e) => update('full_address', e.target.value)} />
                </div>

                {/* Delivery Label */}
                <div className="sm:col-span-2">
                  <label className="form-label">Address Type</label>
                  <div className="flex gap-3">
                    {(['HOME', 'OFFICE'] as const).map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => update('delivery_label', label)}
                        id={`label-${label.toLowerCase()}`}
                        className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                          form.delivery_label === label
                            ? 'border-brand-green bg-brand-green/5 text-brand-green'
                            : 'border-gray-200 text-text-secondary hover:border-brand-gold'
                        }`}
                      >
                        {label === 'HOME' ? '🏠' : '🏢'} {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="form-label" htmlFor="notes">Order Notes (optional)</label>
                  <textarea id="notes" rows={2} className="form-input resize-none" placeholder="Any special instructions..." value={form.notes} onChange={(e) => update('notes', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Package Summary */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-heading font-semibold text-lg mb-5 flex items-center gap-2">
                <Package className="w-5 h-5 text-brand-green" />
                Package Summary
              </h2>
              <div className="text-sm text-text-muted mb-4">
                Package 1 of 1 — Shipped by Garrison Store
              </div>
              <div className="bg-bg-secondary rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-green-600 font-semibold">🚚 Standard Delivery Rs. 300</span>
           
                </div>
              </div>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-bg-secondary shrink-0">
                      {item.product.images[0] && (
                        <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="48px" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product.name}</p>
                      <p className="text-xs text-text-muted">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-brand-orange">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-28">
              <h2 className="font-heading font-semibold text-lg mb-5 flex items-center gap-2">
                <span className="w-7 h-7 bg-brand-green text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
                Order Summary
              </h2>

              {/* Promo Code */}
              <div className="flex gap-2 mb-5">
                <input
                  id="promo-code"
                  className="form-input text-sm"
                  placeholder="Promo code"
                  value={form.promo_code}
                  onChange={(e) => update('promo_code', e.target.value)}
                />
                <button type="button" className="btn-secondary text-sm px-4 whitespace-nowrap">
                  APPLY
                </button>
              </div>

              {/* Totals */}
              <div className="space-y-3 text-sm border-t border-gray-100 pt-5">
                <div className="flex justify-between text-text-secondary">
                  <span>Items Total ({items.length} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-brand-orange text-xl">{formatPrice(grandTotal)}</span>
                </div>
                <p className="text-xs text-text-muted">VAT included, where applicable</p>
              </div>

              {/* COD */}
              <div className="mt-5 bg-bg-secondary rounded-xl p-4 flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-brand-green shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-text-primary">Cash on Delivery (COD)</p>
                  <p className="text-xs text-text-muted">Pay when you receive your order</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-6 py-4 text-base flex items-center justify-center gap-2 disabled:opacity-70"
                id="place-order-btn"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Placing Order...
                  </>
                ) : (
                  'Place Order — COD'
                )}
              </button>
              <p className="text-xs text-center text-text-muted mt-3">
                Our team will call you to confirm your order
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

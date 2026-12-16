'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ChevronDown, X, Loader2 } from 'lucide-react'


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
  totalAddresses: number
  onClose?: () => void
  /** If provided, we're editing an existing address */
  editAddress?: {
    id: string
    full_name: string
    phone: string
    province: string
    city: string
    area?: string
    building?: string
    colony?: string
    full_address?: string
    label: 'HOME' | 'OFFICE'
    is_default: boolean
  }
}

export default function AddAddressForm({ totalAddresses, onClose, editAddress }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cities, setCities] = useState<string[]>([])

  const [form, setForm] = useState({
    full_name:    editAddress?.full_name    ?? '',
    phone:        editAddress?.phone        ?? '',
    province:     editAddress?.province     ?? '',
    city:         editAddress?.city         ?? '',
    building:     editAddress?.building     ?? '',
    area:         editAddress?.area         ?? '',
    colony:       editAddress?.colony       ?? '',
    full_address: editAddress?.full_address ?? '',
    label:        (editAddress?.label ?? 'HOME') as 'HOME' | 'OFFICE',
    is_default:   editAddress?.is_default   ?? totalAddresses === 0,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const isDirty = !editAddress ||
    form.full_name !== editAddress.full_name ||
    form.phone !== editAddress.phone ||
    form.province !== editAddress.province ||
    form.city !== editAddress.city ||
    form.building !== editAddress.building ||
    form.area !== (editAddress.area ?? '') ||
    form.colony !== (editAddress.colony ?? '') ||
    form.full_address !== (editAddress.full_address ?? '') ||
    form.label !== editAddress.label ||
    form.is_default !== editAddress.is_default

  useEffect(() => {
    if (form.province) {
      setCities(PROVINCES[form.province] || [])
      if (!editAddress || form.province !== editAddress.province) {
        setForm((f) => ({ ...f, city: '' }))
      }
    }
  }, [form.province]) // eslint-disable-line react-hooks/exhaustive-deps

  // Populate cities for edit mode on mount
  useEffect(() => {
    if (editAddress?.province) {
      setCities(PROVINCES[editAddress.province] || [])
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const update = (field: string, value: string | boolean) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }))
    if (error) setError('')
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.full_name.trim()) errs.full_name = 'Full name is required'
    if (!form.phone.trim() || !/^03\d{9}$/.test(form.phone))
      errs.phone = 'Enter a valid Pakistani phone (03XXXXXXXXX)'
    if (!form.province) errs.province = 'Please select a province'
    if (!form.city) errs.city = 'Please select a city'
    if (!form.building.trim()) errs.building = 'Building / house number is required'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setError('')

    const supabase = createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()
    const user = session?.user

    if (!user) {
      setError('You must be logged in to save an address.')
      setLoading(false)
      return
    }

    try {
      // Only clear existing defaults if we are setting a NEW default
      const isSettingNewDefault = form.is_default && (!editAddress || !editAddress.is_default)
      
      if (isSettingNewDefault) {
        const { error: defErr } = await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', user.id)
        if (defErr) throw defErr
      }

      const payload = {
        full_name:    form.full_name.trim(),
        phone:        form.phone.trim(),
        province:     form.province,
        city:         form.city,
        building:     form.building.trim(),
        area:         form.area?.trim() || null,
        colony:       form.colony?.trim() || null,
        full_address: form.full_address?.trim() || null,
        label:        form.label,
        is_default:   form.is_default,
      }

      if (editAddress) {
        const { error: err } = await supabase
          .from('addresses')
          .update(payload)
          .eq('id', editAddress.id)
          .select()
        if (err) throw err
      } else {
        const { error: err } = await supabase
          .from('addresses')
          .insert([{ ...payload, user_id: user.id }])
          .select()
        if (err) throw err
      }

      // Update UI instantly
      onClose?.()
      setLoading(false)

      // Defer the Next.js refresh and scroll so it doesn't block the UI unmount transition
      setTimeout(() => {
        window.scrollTo(0, 0)
        router.refresh()
      }, 10)
    } catch (err: any) {
      console.error('Address save error:', err)
      setError(err.message || 'Failed to save address. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h3 className="font-heading font-semibold text-text-primary">
          {editAddress ? 'Edit Address' : 'Add New Address'}
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-secondary transition-all"
            aria-label="Close form"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label className="form-label" htmlFor="addr-full-name">
              Full Name *
            </label>
            <input
              id="addr-full-name"
              className="form-input"
              placeholder="e.g. Ahmed Ali"
              value={form.full_name}
              onChange={(e) => update('full_name', e.target.value)}
            />
            {errors.full_name && <p className="form-error">{errors.full_name}</p>}
          </div>

          {/* Phone */}
          <div className="sm:col-span-2">
            <label className="form-label" htmlFor="addr-phone">
              Phone Number *
            </label>
            <input
              id="addr-phone"
              className="form-input"
              placeholder="03XXXXXXXXX"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              maxLength={11}
            />
            {errors.phone && <p className="form-error">{errors.phone}</p>}
          </div>

          {/* Province */}
          <div>
            <label className="form-label" htmlFor="addr-province">
              Province *
            </label>
            <div className="relative">
              <select
                id="addr-province"
                className="form-input appearance-none pr-10"
                value={form.province}
                onChange={(e) => update('province', e.target.value)}
              >
                <option value="">Select Province</option>
                {Object.keys(PROVINCES).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            </div>
            {errors.province && <p className="form-error">{errors.province}</p>}
          </div>

          {/* City */}
          <div>
            <label className="form-label" htmlFor="addr-city">
              City *
            </label>
            <div className="relative">
              <select
                id="addr-city"
                className="form-input appearance-none pr-10"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                disabled={!form.province}
              >
                <option value="">Select City</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            </div>
            {errors.city && <p className="form-error">{errors.city}</p>}
          </div>

          {/* Building */}
          <div className="sm:col-span-2">
            <label className="form-label" htmlFor="addr-building">
              Building / House No / Street *
            </label>
            <input
              id="addr-building"
              className="form-input"
              placeholder="e.g. House 12, Street 4, Block A"
              value={form.building}
              onChange={(e) => update('building', e.target.value)}
            />
            {errors.building && <p className="form-error">{errors.building}</p>}
          </div>

          {/* Area */}
          <div>
            <label className="form-label" htmlFor="addr-area">
              Area
            </label>
            <input
              id="addr-area"
              className="form-input"
              placeholder="e.g. DHA Phase 5"
              value={form.area}
              onChange={(e) => update('area', e.target.value)}
            />
          </div>

          {/* Colony */}
          <div>
            <label className="form-label" htmlFor="addr-colony">
              Colony / Landmark
            </label>
            <input
              id="addr-colony"
              className="form-input"
              placeholder="Nearby landmark"
              value={form.colony}
              onChange={(e) => update('colony', e.target.value)}
            />
          </div>

          {/* Full Address */}
          <div className="sm:col-span-2">
            <label className="form-label" htmlFor="addr-full-address">
              Full Address
            </label>
            <input
              id="addr-full-address"
              className="form-input"
              placeholder="Complete address for delivery"
              value={form.full_address}
              onChange={(e) => update('full_address', e.target.value)}
            />
          </div>

          {/* Label toggle */}
          <div className="sm:col-span-2">
            <label className="form-label">Address Type</label>
            <div className="flex gap-3">
              {(['HOME', 'OFFICE'] as const).map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => update('label', lbl)}
                  id={`addr-label-${lbl.toLowerCase()}`}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                    form.label === lbl
                      ? 'border-brand-green bg-brand-green/5 text-brand-green'
                      : 'border-gray-200 text-text-secondary hover:border-brand-gold'
                  }`}
                >
                  {lbl === 'HOME' ? '🏠' : '🏢'} {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Set as default */}
          <div className="sm:col-span-2">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={form.is_default}
                  onChange={(e) => update('is_default', e.target.checked)}
                  id="addr-is-default"
                />
                <div
                  className={`w-5 h-5 rounded border-2 transition-colors ${
                    form.is_default
                      ? 'bg-brand-green border-brand-green'
                      : 'border-gray-300 group-hover:border-brand-green'
                  } flex items-center justify-center`}
                >
                  {form.is_default && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
              <span className="text-sm text-text-secondary">Set as default address</span>
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 py-3"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading || (!!editAddress && !isDirty)}
            className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            id="save-address-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : editAddress ? (
              'Update Address'
            ) : (
              'Save Address'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

import { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { SlidersHorizontal, Search as SearchIcon, X } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { HOTELS, AMENITIES } from '../data/mockData'
import type { Hotel, SearchFilters } from '../types'
import HotelCard from '../components/hotel/HotelCard'
import { trackSearchSubmitted, trackSearchFilterApplied } from '../amplitude/events'

const SORT_OPTIONS = [
  { value: 'recommended', label: '추천순' },
  { value: 'price_asc', label: '가격 낮은순' },
  { value: 'price_desc', label: '가격 높은순' },
  { value: 'rating', label: '평점순' },
  { value: 'review', label: '리뷰 많은순' },
]

const CATEGORY_MAP: Record<string, Hotel['category']> = {
  호텔: 'hotel', 모텔: 'motel', 펜션: 'pension', 리조트: 'resort', 게스트하우스: 'guesthouse',
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [keyword, setKeyword] = useState(searchParams.get('keyword') ?? '')
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') ?? format(addDays(new Date(), 1), 'yyyy-MM-dd'))
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') ?? format(addDays(new Date(), 2), 'yyyy-MM-dd'))
  const [guests, setGuests] = useState(Number(searchParams.get('guests') ?? 2))
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    category: searchParams.get('category') ?? undefined,
    priceMin: undefined,
    priceMax: undefined,
    rating: undefined,
    amenities: [],
    sortBy: (searchParams.get('sortBy') as SearchFilters['sortBy']) ?? 'recommended',
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    trackSearchSubmitted({ keyword, checkIn, checkOut, guests })
    const params = new URLSearchParams({ keyword, checkIn, checkOut, guests: String(guests) })
    setSearchParams(params)
  }

  const handleFilterChange = (patch: Partial<SearchFilters>) => {
    const next = { ...filters, ...patch }
    setFilters(next)
    trackSearchFilterApplied({
      category: next.category,
      priceMin: next.priceMin,
      priceMax: next.priceMax,
      rating: next.rating,
      amenities: next.amenities,
      sortBy: next.sortBy,
    })
  }

  const toggleAmenity = (a: string) => {
    const next = filters.amenities.includes(a)
      ? filters.amenities.filter((x) => x !== a)
      : [...filters.amenities, a]
    handleFilterChange({ amenities: next })
  }

  const results = useMemo(() => {
    let list = [...HOTELS]
    const kw = (searchParams.get('keyword') ?? keyword).toLowerCase()

    if (kw) {
      list = list.filter(
        (h) => h.name.toLowerCase().includes(kw) || h.region.toLowerCase().includes(kw) || h.address.toLowerCase().includes(kw)
      )
    }
    if (filters.category && filters.category !== '전체') {
      const catKey = CATEGORY_MAP[filters.category] ?? filters.category
      list = list.filter((h) => h.category === catKey)
    }
    if (filters.priceMin !== undefined) list = list.filter((h) => h.priceFrom >= filters.priceMin!)
    if (filters.priceMax !== undefined) list = list.filter((h) => h.priceFrom <= filters.priceMax!)
    if (filters.rating !== undefined) list = list.filter((h) => h.rating >= filters.rating!)
    if (filters.amenities.length > 0) {
      list = list.filter((h) => filters.amenities.every((a) => h.amenities.includes(a)))
    }
    if (guests > 1) {
      list = list.filter((h) => h.rooms.some((r) => r.maxGuests >= guests))
    }

    switch (filters.sortBy) {
      case 'price_asc': return list.sort((a, b) => a.priceFrom - b.priceFrom)
      case 'price_desc': return list.sort((a, b) => b.priceFrom - a.priceFrom)
      case 'rating': return list.sort((a, b) => b.rating - a.rating)
      case 'review': return list.sort((a, b) => b.reviewCount - a.reviewCount)
      default: return list.sort((a, b) => b.rating - a.rating)
    }
  }, [searchParams, keyword, filters, guests])

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
            <SearchIcon size={16} className="text-primary shrink-0" />
            <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)}
              placeholder="지역, 숙소명 검색"
              className="flex-1 text-sm outline-none" />
          </div>
          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
              className="text-sm outline-none w-full" />
          </div>
          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
              className="text-sm outline-none w-full" />
          </div>
          <button type="submit"
            className="bg-primary text-white font-bold py-2.5 rounded-xl hover:bg-primary-600 transition-colors">
            검색
          </button>
        </div>
      </form>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm sticky top-20">
            <h3 className="font-bold text-gray-800 mb-4">필터</h3>

            {/* Category */}
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase">숙소 유형</p>
              {['전체', '호텔', '모텔', '펜션', '리조트', '게스트하우스'].map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                  <input type="radio" name="category" value={c}
                    checked={(!filters.category && c === '전체') || filters.category === c}
                    onChange={() => handleFilterChange({ category: c === '전체' ? undefined : c })}
                    className="accent-primary" />
                  {c}
                </label>
              ))}
            </div>

            {/* Price */}
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase">1박 가격</p>
              {[
                [undefined, undefined, '전체'],
                [0, 100000, '10만원 이하'],
                [100000, 200000, '10~20만원'],
                [200000, 400000, '20~40만원'],
                [400000, undefined, '40만원 이상'],
              ].map(([min, max, label]) => (
                <label key={String(label)} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                  <input type="radio" name="price"
                    checked={filters.priceMin === min && filters.priceMax === max}
                    onChange={() => handleFilterChange({ priceMin: min as number | undefined, priceMax: max as number | undefined })}
                    className="accent-primary" />
                  {label}
                </label>
              ))}
            </div>

            {/* Rating */}
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase">평점</p>
              {[undefined, 4.5, 4.0, 3.5].map((r) => (
                <label key={String(r)} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                  <input type="radio" name="rating"
                    checked={filters.rating === r}
                    onChange={() => handleFilterChange({ rating: r })}
                    className="accent-primary" />
                  {r === undefined ? '전체' : `${r}점 이상`}
                </label>
              ))}
            </div>

            {/* Amenities */}
            <div>
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase">편의시설</p>
              {AMENITIES.map((a) => (
                <label key={a} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                  <input type="checkbox"
                    checked={filters.amenities.includes(a)}
                    onChange={() => toggleAmenity(a)}
                    className="accent-primary" />
                  {a}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <p className="text-sm text-gray-600">
              <span className="font-bold text-gray-900">{results.length}</span>개의 숙소
            </p>
            <div className="flex gap-2 items-center flex-wrap">
              <button onClick={() => setShowFilters(true)}
                className="md:hidden flex items-center gap-1 text-sm border border-gray-300 rounded-lg px-3 py-1.5 hover:border-primary">
                <SlidersHorizontal size={14} /> 필터
              </button>
              <div className="flex gap-1 flex-wrap">
                {SORT_OPTIONS.map((opt) => (
                  <button key={opt.value}
                    onClick={() => handleFilterChange({ sortBy: opt.value as SearchFilters['sortBy'] })}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filters.sortBy === opt.value ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <SearchIcon size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">검색 결과가 없습니다.</p>
              <p className="text-sm mt-1">다른 조건으로 검색해 보세요.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((hotel, idx) => (
                <HotelCard key={hotel.id} hotel={hotel} position={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">필터</h3>
              <button onClick={() => setShowFilters(false)}><X size={20} /></button>
            </div>
            <p className="text-sm text-gray-500">데스크탑 화면에서 사이드 필터를 이용해주세요.</p>
          </div>
        </div>
      )}
    </div>
  )
}

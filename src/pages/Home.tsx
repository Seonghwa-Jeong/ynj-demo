import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, Calendar, Users, ChevronRight } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { HOTELS, CAMPAIGNS } from '../data/mockData'
import HotelCard from '../components/hotel/HotelCard'
import { trackSearchSubmitted, trackEventBannerClicked } from '../amplitude/events'

export default function Home() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [checkIn, setCheckIn] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'))
  const [checkOut, setCheckOut] = useState(format(addDays(new Date(), 2), 'yyyy-MM-dd'))
  const [guests, setGuests] = useState(2)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    trackSearchSubmitted({ keyword, checkIn, checkOut, guests })
    navigate(`/search?keyword=${encodeURIComponent(keyword)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)
  }

  const bannerCampaigns = CAMPAIGNS.filter((c) => c.type === 'banner' || c.type === 'campaign').slice(0, 3)
  const featuredHotels = HOTELS.filter((h) => h.rating >= 4.6).slice(0, 4)
  const discountHotels = HOTELS.filter((h) => h.rooms.some((r) => r.discountRate > 0)).slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-rose-600 text-white py-14 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black mb-2">어디로 놀러 가세요?</h1>
          <p className="text-rose-100 mb-8 text-sm md:text-base">전국 최다 숙소, 최저가 보장</p>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-xl p-4 text-gray-800">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-4 flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
                <MapPin size={18} className="text-primary shrink-0" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="지역, 숙소명 검색"
                  className="flex-1 text-sm outline-none placeholder:text-gray-400"
                />
              </div>
              <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
                <Calendar size={16} className="text-primary shrink-0" />
                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
                  className="text-sm outline-none w-full" />
              </div>
              <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
                <Calendar size={16} className="text-primary shrink-0" />
                <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
                  className="text-sm outline-none w-full" />
              </div>
              <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5">
                <Users size={16} className="text-primary shrink-0" />
                <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}
                  className="text-sm outline-none w-full bg-transparent">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n}명</option>
                  ))}
                </select>
              </div>
              <button type="submit"
                className="bg-primary text-white font-bold py-2.5 rounded-xl hover:bg-primary-600 transition-colors flex items-center justify-center gap-1">
                <Search size={16} />
                검색
              </button>
            </div>
          </form>

          {/* Quick region links */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {['서울', '제주', '부산', '강원', '경주', '전주'].map((region) => (
              <button key={region}
                onClick={() => {
                  trackSearchSubmitted({ keyword: region, checkIn, checkOut, guests, region })
                  navigate(`/search?keyword=${region}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)
                }}
                className="bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-1.5 rounded-full transition-colors">
                {region}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Campaign Banners */}
      <section className="max-w-7xl mx-auto px-4 mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-gray-900">진행 중인 이벤트</h2>
          <button onClick={() => navigate('/events')} className="text-sm text-primary font-medium flex items-center gap-0.5 hover:underline">
            전체보기 <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bannerCampaigns.map((camp, idx) => (
            <button
              key={camp.id}
              onClick={() => {
                trackEventBannerClicked({ eventId: camp.id, eventName: camp.title, position: idx })
                navigate('/events')
              }}
              className="relative rounded-2xl overflow-hidden h-36 text-left group"
            >
              <img src={camp.imageUrl} alt={camp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/40 p-4 flex flex-col justify-end">
                {camp.badgeText && (
                  <span className="text-xs font-bold bg-primary text-white px-2 py-0.5 rounded w-fit mb-1">{camp.badgeText}</span>
                )}
                <p className="text-white font-black text-base leading-tight">{camp.title}</p>
                <p className="text-gray-200 text-xs mt-1 line-clamp-1">{camp.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-gray-900">평점 높은 숙소</h2>
          <button onClick={() => navigate('/search')} className="text-sm text-primary font-medium flex items-center gap-0.5 hover:underline">
            전체보기 <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featuredHotels.map((hotel, idx) => (
            <HotelCard key={hotel.id} hotel={hotel} position={idx} />
          ))}
        </div>
      </section>

      {/* Discount Hotels */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-gray-900">지금 할인 중!</h2>
          <button onClick={() => navigate('/search?sortBy=price_asc')} className="text-sm text-primary font-medium flex items-center gap-0.5 hover:underline">
            전체보기 <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {discountHotels.map((hotel, idx) => (
            <HotelCard key={hotel.id} hotel={hotel} position={idx} />
          ))}
        </div>
      </section>
    </div>
  )
}

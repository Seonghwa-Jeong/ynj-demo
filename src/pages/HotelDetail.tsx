import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { format, addDays, differenceInCalendarDays } from 'date-fns'
import { Heart, Star, MapPin, ChevronLeft, ShoppingCart, Zap, Users, Check } from 'lucide-react'
import { HOTELS } from '../data/mockData'
import type { Room } from '../types'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import { useFavoriteStore } from '../store/favoriteStore'
import {
  trackHotelDetailViewed, trackRoomSelected, trackRoomBookingStarted,
  trackCartItemAdded,
} from '../amplitude/events'

export default function HotelDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, openLoginModal } = useAuthStore()
  const { addItem } = useCartStore()
  const { toggle, isFavorite } = useFavoriteStore()

  const hotel = HOTELS.find((h) => h.id === id)
  const [activeImg, setActiveImg] = useState(0)
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') ?? format(addDays(new Date(), 1), 'yyyy-MM-dd'))
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') ?? format(addDays(new Date(), 2), 'yyyy-MM-dd'))
  const [guests, setGuests] = useState(Number(searchParams.get('guests') ?? 2))
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  const nights = Math.max(1, differenceInCalendarDays(new Date(checkOut), new Date(checkIn)))

  useEffect(() => {
    if (hotel) {
      trackHotelDetailViewed({
        hotelId: hotel.id,
        hotelName: hotel.name,
        category: hotel.category,
        region: hotel.region,
      })
    }
  }, [hotel?.id])

  if (!hotel) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">숙소를 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/search')} className="mt-4 text-primary hover:underline">검색으로 돌아가기</button>
      </div>
    )
  }

  const handleSelectRoom = (room: Room) => {
    setSelectedRoom(room)
    trackRoomSelected({ hotelId: hotel.id, hotelName: hotel.name, roomId: room.id, roomName: room.name, price: room.price })
  }

  const handleAddToCart = () => {
    if (!user) { openLoginModal(); return }
    if (!selectedRoom) return
    addItem(hotel, selectedRoom, checkIn, checkOut, guests)
    navigate('/cart')
  }

  const handleBookNow = () => {
    if (!user) { openLoginModal(); return }
    if (!selectedRoom) return
    trackRoomBookingStarted({
      hotelId: hotel.id,
      roomId: selectedRoom.id,
      checkIn,
      checkOut,
      nights,
      price: Math.round(selectedRoom.price * (1 - selectedRoom.discountRate / 100)) * nights,
    })
    addItem(hotel, selectedRoom, checkIn, checkOut, guests)
    navigate('/cart')
  }

  const fav = isFavorite(hotel.id)

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-4">
        <ChevronLeft size={16} /> 뒤로
      </button>

      {/* Images */}
      <div className="relative rounded-2xl overflow-hidden mb-6 bg-gray-100">
        <img src={hotel.images[activeImg]} alt={hotel.name} className="w-full h-64 md:h-96 object-cover" />
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {hotel.images.map((_, i) => (
            <button key={i} onClick={() => setActiveImg(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === activeImg ? 'bg-white' : 'bg-white/50'}`} />
          ))}
        </div>
        <button onClick={() => toggle(hotel.id, hotel.name)}
          className="absolute top-4 right-4 p-2 bg-white/80 rounded-full hover:bg-white transition-colors">
          <Heart size={18} className={fav ? 'fill-primary text-primary' : 'text-gray-500'} />
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Hotel Info */}
        <div className="md:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                {hotel.category === 'hotel' ? '호텔' : hotel.category === 'resort' ? '리조트' :
                 hotel.category === 'pension' ? '펜션' : hotel.category === 'motel' ? '모텔' : '게스트하우스'}
              </span>
              <h1 className="text-2xl font-black text-gray-900 mt-1">{hotel.name}</h1>
              <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                <MapPin size={13} />
                <span>{hotel.address}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-1 justify-end">
                <Star size={14} className="fill-yellow-400 text-yellow-400" />
                <span className="font-black text-gray-900">{hotel.rating}</span>
              </div>
              <span className="text-xs text-gray-400">리뷰 {hotel.reviewCount.toLocaleString()}개</span>
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-4 leading-relaxed">{hotel.description}</p>

          {/* Amenities */}
          <div className="mt-6">
            <h3 className="font-bold text-gray-800 mb-3">편의시설</h3>
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.map((a) => (
                <span key={a} className="flex items-center gap-1 text-xs bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full">
                  <Check size={11} className="text-primary" /> {a}
                </span>
              ))}
            </div>
          </div>

          {/* Rooms */}
          <div className="mt-8">
            <h3 className="font-bold text-gray-800 mb-3">객실 선택</h3>
            <div className="space-y-4">
              {hotel.rooms.map((room) => {
                const discountedPrice = Math.round(room.price * (1 - room.discountRate / 100))
                const totalPrice = discountedPrice * nights
                const isSelected = selectedRoom?.id === room.id

                return (
                  <div key={room.id}
                    onClick={() => handleSelectRoom(room)}
                    className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${isSelected ? 'border-primary bg-primary-50' : 'border-gray-100 hover:border-gray-300'}`}>
                    <div className="flex gap-3">
                      <img src={room.images[0]} alt={room.name}
                        className="w-24 h-20 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-gray-900">{room.name}</h4>
                            <p className="text-xs text-gray-500 mt-0.5">{room.size}㎡ · {room.bedType} · 최대 {room.maxGuests}명</p>
                          </div>
                          <div className="text-right shrink-0">
                            {room.discountRate > 0 && (
                              <p className="text-xs text-gray-400 line-through">{(room.price * nights).toLocaleString()}원</p>
                            )}
                            <p className="font-black text-primary">{totalPrice.toLocaleString()}원</p>
                            <p className="text-xs text-gray-400">{nights}박</p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-1">{room.description}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                          <span>체크인 {room.checkInTime}</span>
                          <span>체크아웃 {room.checkOutTime}</span>
                          <span className={`font-medium ${room.availableCount <= 2 ? 'text-red-500' : 'text-green-600'}`}>
                            {room.availableCount <= 2 ? `잔여 ${room.availableCount}실` : '예약 가능'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {room.amenities.slice(0, 3).map((a) => (
                            <span key={a} className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{a}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Booking Widget */}
        <div className="md:col-span-1">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 sticky top-20 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-4">예약 정보</h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs text-gray-500 block mb-1">체크인</label>
                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">체크아웃</label>
                <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">인원</label>
                <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                  <Users size={14} className="text-gray-400" />
                  <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}
                    className="flex-1 text-sm outline-none">
                    {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}명</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 text-sm">
              <p className="text-gray-500">{nights}박 · {selectedRoom?.name ?? '객실 선택 필요'}</p>
              {selectedRoom && (
                <p className="text-xl font-black text-gray-900 mt-1">
                  {(Math.round(selectedRoom.price * (1 - selectedRoom.discountRate / 100)) * nights).toLocaleString()}원
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <button onClick={handleBookNow} disabled={!selectedRoom}
                className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                <Zap size={16} /> 바로 예약
              </button>
              <button onClick={handleAddToCart} disabled={!selectedRoom}
                className="w-full bg-white text-primary font-bold py-3 rounded-xl border-2 border-primary hover:bg-primary-50 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                <ShoppingCart size={16} /> 장바구니 담기
              </button>
            </div>

            {!selectedRoom && (
              <p className="text-xs text-gray-400 text-center mt-2">위에서 객실을 먼저 선택해주세요</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

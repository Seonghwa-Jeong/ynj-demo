import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { User, Heart, ShoppingBag, Tag, ChevronRight, Star, X, RefreshCw } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useBookingStore } from '../store/bookingStore'
import { useCouponStore } from '../store/couponStore'
import { useFavoriteStore } from '../store/favoriteStore'
import { HOTELS } from '../data/mockData'
import HotelCard from '../components/hotel/HotelCard'
import { trackMyPageViewed, trackBookingHistoryViewed, trackFavoritesViewed, trackCouponPageViewed } from '../amplitude/events'

type Tab = 'profile' | 'bookings' | 'favorites' | 'coupons'

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: '내 정보', icon: User },
  { id: 'bookings', label: '예약 내역', icon: ShoppingBag },
  { id: 'favorites', label: '즐겨찾기', icon: Heart },
  { id: 'coupons', label: '쿠폰함', icon: Tag },
]

const GRADE_COLORS = {
  bronze: 'text-amber-700 bg-amber-50',
  silver: 'text-gray-500 bg-gray-50',
  gold: 'text-yellow-600 bg-yellow-50',
  vip: 'text-purple-600 bg-purple-50',
}

const GRADE_LABELS = { bronze: '브론즈', silver: '실버', gold: '골드', vip: 'VIP' }

export default function MyPage() {
  const { tab: paramTab } = useParams<{ tab?: string }>()
  const [activeTab, setActiveTab] = useState<Tab>((paramTab as Tab) ?? 'profile')
  const navigate = useNavigate()
  const { user, openLoginModal } = useAuthStore()
  const { bookings, cancelBooking } = useBookingStore()
  const { coupons } = useCouponStore()
  const { favoriteIds } = useFavoriteStore()

  useEffect(() => {
    if (!user) { openLoginModal(); return }
    trackMyPageViewed(activeTab)
    if (activeTab === 'bookings') trackBookingHistoryViewed()
    if (activeTab === 'favorites') trackFavoritesViewed()
    if (activeTab === 'coupons') trackCouponPageViewed()
  }, [activeTab, user])

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <User size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-600 font-medium mb-4">로그인이 필요합니다.</p>
        <button onClick={openLoginModal} className="bg-primary text-white font-bold px-8 py-3 rounded-xl hover:bg-primary-600 transition-colors">로그인</button>
      </div>
    )
  }

  const favoriteHotels = HOTELS.filter((h) => favoriteIds.includes(h.id))
  const issuedCoupons = coupons.filter((c) => c.isIssued)
  const unusedCoupons = issuedCoupons.filter((c) => !c.isUsed)

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab)
    navigate(`/mypage/${tab}`, { replace: true })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-primary to-rose-500 rounded-2xl p-5 text-white mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-2xl font-black">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-black">{user.name}님</h1>
            <p className="text-rose-100 text-sm">{user.email}</p>
            <span className={`text-xs font-bold px-2 py-0.5 rounded mt-1 inline-block ${GRADE_COLORS[user.grade]} !text-white !bg-white/20`}>
              {GRADE_LABELS[user.grade]}
            </span>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-rose-100">보유 포인트</p>
            <p className="text-xl font-black">{user.point.toLocaleString()}P</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => handleTabChange(id)}
            className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <h2 className="font-bold text-gray-800 mb-4">기본 정보</h2>
            <div className="space-y-3 text-sm">
              {[['이름', user.name], ['이메일', user.email], ['휴대폰', user.phone ?? '-'], ['등급', GRADE_LABELS[user.grade]], ['포인트', `${user.point.toLocaleString()}P`], ['가입일', user.createdAt.slice(0, 10)]].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-800">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
              <p>예약 내역이 없습니다.</p>
              <button onClick={() => navigate('/search')} className="mt-3 text-primary hover:underline text-sm">숙소 찾기</button>
            </div>
          ) : (
            bookings.map((booking) => (
              <div key={booking.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                <div className="flex gap-3">
                  <img src={booking.hotel.thumbnailUrl} alt={booking.hotel.name}
                    className="w-20 h-16 object-cover rounded-xl shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-gray-900">{booking.hotel.name}</p>
                        <p className="text-sm text-gray-500">{booking.room.name}</p>
                        <p className="text-xs text-gray-400">{booking.checkIn} ~ {booking.checkOut} · {booking.nights}박</p>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-50 text-green-600' :
                        booking.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                        booking.status === 'completed' ? 'bg-gray-100 text-gray-500' : 'bg-yellow-50 text-yellow-600'
                      }`}>
                        {booking.status === 'confirmed' ? '예약 확정' : booking.status === 'cancelled' ? '취소됨' : booking.status === 'completed' ? '이용 완료' : '대기중'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-black text-primary text-sm">{booking.finalAmount.toLocaleString()}원</span>
                      {booking.status === 'confirmed' && (
                        <button onClick={() => cancelBooking(booking.id)}
                          className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors border border-gray-200 rounded-lg px-2.5 py-1 hover:border-red-300">
                          <X size={12} /> 취소
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">예약번호: {booking.id}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Favorites Tab */}
      {activeTab === 'favorites' && (
        <div>
          {favoriteHotels.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Heart size={40} className="mx-auto mb-3 opacity-30" />
              <p>즐겨찾기한 숙소가 없습니다.</p>
              <button onClick={() => navigate('/search')} className="mt-3 text-primary hover:underline text-sm">숙소 찾기</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {favoriteHotels.map((hotel, idx) => (
                <HotelCard key={hotel.id} hotel={hotel} position={idx} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Coupons Tab */}
      {activeTab === 'coupons' && (
        <div className="space-y-3">
          {unusedCoupons.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Tag size={40} className="mx-auto mb-3 opacity-30" />
              <p>사용 가능한 쿠폰이 없습니다.</p>
              <button onClick={() => navigate('/events')} className="mt-3 text-primary hover:underline text-sm">이벤트에서 쿠폰 받기</button>
            </div>
          ) : (
            unusedCoupons.map((coupon) => (
              <div key={coupon.id} className="bg-white border border-primary/20 rounded-2xl p-4 shadow-sm flex items-center gap-4">
                <div className="bg-primary-50 w-14 h-14 rounded-xl flex items-center justify-center shrink-0">
                  <Tag size={22} className="text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{coupon.name}</p>
                  <p className="text-sm text-gray-500">{coupon.description}</p>
                  <p className="text-xs text-gray-400 mt-1">~{coupon.expiresAt} 만료</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-primary text-lg">
                    {coupon.discountType === 'fixed'
                      ? `${coupon.discountValue.toLocaleString()}원`
                      : `${coupon.discountValue}%`}
                  </p>
                  <p className="text-xs text-gray-400">할인</p>
                </div>
              </div>
            ))
          )}

          {issuedCoupons.filter((c) => c.isUsed).length > 0 && (
            <div className="mt-6">
              <h3 className="font-bold text-gray-500 text-sm mb-3">사용 완료</h3>
              {issuedCoupons.filter((c) => c.isUsed).map((coupon) => (
                <div key={coupon.id} className="bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-2 opacity-60">
                  <p className="font-bold text-gray-400 line-through">{coupon.name}</p>
                  <p className="text-xs text-gray-400">사용 완료</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

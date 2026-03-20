import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tag, Clock, ChevronRight } from 'lucide-react'
import { CAMPAIGNS, COUPONS } from '../data/mockData'
import { useAuthStore } from '../store/authStore'
import { useCouponStore } from '../store/couponStore'
import { trackEventPageViewed, trackEventBannerClicked, trackCampaignViewed } from '../amplitude/events'

export default function Events() {
  const navigate = useNavigate()
  const { user, openLoginModal } = useAuthStore()
  const { issueCoupon, coupons } = useCouponStore()

  useEffect(() => {
    trackEventPageViewed()
  }, [])

  const handleCampaignClick = (camp: typeof CAMPAIGNS[0], idx: number) => {
    trackEventBannerClicked({ eventId: camp.id, eventName: camp.title, position: idx })
    trackCampaignViewed({ campaignId: camp.id, campaignName: camp.title })
  }

  const handleIssueCoupon = (couponId: string) => {
    if (!user) { openLoginModal(); return }
    const ok = issueCoupon(couponId)
    if (ok) {
      alert('쿠폰이 발급되었습니다! 쿠폰함에서 확인하세요.')
    } else {
      alert('이미 발급된 쿠폰입니다.')
    }
  }

  const events = CAMPAIGNS.filter((c) => c.type === 'event')
  const banners = CAMPAIGNS.filter((c) => c.type === 'banner' || c.type === 'campaign')
  const couponEvents = CAMPAIGNS.filter((c) => c.couponId)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-2">이벤트 &amp; 혜택</h1>
      <p className="text-gray-500 text-sm mb-8">놀자의 다양한 이벤트와 쿠폰 혜택을 만나보세요.</p>

      {/* Hero Banner */}
      {banners.slice(0, 1).map((camp, idx) => (
        <div key={camp.id} onClick={() => handleCampaignClick(camp, idx)}
          className="relative rounded-2xl overflow-hidden mb-8 cursor-pointer group h-52">
          <img src={camp.imageUrl} alt={camp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-6 flex flex-col justify-end">
            {camp.badgeText && (
              <span className="bg-primary text-white text-xs font-black px-2 py-1 rounded w-fit mb-2">{camp.badgeText}</span>
            )}
            <h2 className="text-white text-2xl font-black">{camp.title}</h2>
            <p className="text-gray-200 text-sm mt-1">{camp.description}</p>
            <p className="text-gray-300 text-xs mt-2">{camp.startDate} ~ {camp.endDate}</p>
          </div>
        </div>
      ))}

      {/* Coupon Issue Section */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-gray-900">쿠폰 받기</h2>
          <button onClick={() => navigate('/mypage/coupons')} className="text-sm text-primary font-medium flex items-center gap-0.5 hover:underline">
            내 쿠폰함 <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COUPONS.map((coupon) => {
            const storeCoupon = coupons.find((c) => c.id === coupon.id)
            const isIssued = storeCoupon?.isIssued ?? false

            return (
              <div key={coupon.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex">
                {/* Left decorative */}
                <div className="bg-primary w-3 shrink-0" />
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-black text-primary text-xl">
                        {coupon.discountType === 'fixed'
                          ? `${coupon.discountValue.toLocaleString()}원`
                          : `${coupon.discountValue}%`}
                        <span className="text-sm font-medium text-gray-600 ml-1">할인</span>
                      </p>
                      <p className="font-bold text-gray-900 mt-0.5">{coupon.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{coupon.description}</p>
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Clock size={11} /> ~{coupon.expiresAt} 만료
                      </p>
                      {coupon.minOrderAmount > 0 && (
                        <p className="text-xs text-gray-400">{coupon.minOrderAmount.toLocaleString()}원 이상 주문 시</p>
                      )}
                      {coupon.maxDiscountAmount && (
                        <p className="text-xs text-gray-400">최대 {coupon.maxDiscountAmount.toLocaleString()}원 할인</p>
                      )}
                    </div>
                    <Tag size={28} className="text-primary/20 shrink-0 mt-1" />
                  </div>
                  <button
                    onClick={() => handleIssueCoupon(coupon.id)}
                    disabled={isIssued}
                    className={`mt-3 w-full py-2 rounded-xl text-sm font-bold transition-colors ${
                      isIssued
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-primary text-white hover:bg-primary-600'
                    }`}
                  >
                    {isIssued ? '발급 완료' : '쿠폰 받기'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Event List */}
      <section className="mb-10">
        <h2 className="text-lg font-black text-gray-900 mb-4">진행 중인 이벤트</h2>
        <div className="space-y-4">
          {events.map((event, idx) => (
            <div key={event.id} onClick={() => handleCampaignClick(event, idx)}
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow group flex flex-col md:flex-row">
              <img src={event.imageUrl} alt={event.title}
                className="w-full md:w-48 h-40 md:h-auto object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="p-4 flex-1">
                <div className="flex items-start gap-2 mb-2">
                  {event.badgeText && (
                    <span className="bg-primary text-white text-xs font-black px-2 py-0.5 rounded">{event.badgeText}</span>
                  )}
                  <h3 className="font-black text-gray-900 text-base leading-tight">{event.title}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">{event.description}</p>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={12} />
                  <span>{event.startDate} ~ {event.endDate}</span>
                </div>
                {event.couponId && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleIssueCoupon(event.couponId!) }}
                    className="mt-3 flex items-center gap-1.5 bg-primary-50 text-primary text-xs font-bold px-3 py-1.5 rounded-full hover:bg-primary hover:text-white transition-colors">
                    <Tag size={12} /> 이벤트 쿠폰 받기
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Other Campaigns */}
      <section>
        <h2 className="text-lg font-black text-gray-900 mb-4">캠페인</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((camp, idx) => (
            <div key={camp.id} onClick={() => handleCampaignClick(camp, idx)}
              className="relative rounded-2xl overflow-hidden h-40 cursor-pointer group">
              <img src={camp.imageUrl} alt={camp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/40 p-4 flex flex-col justify-end">
                {camp.badgeText && (
                  <span className="bg-primary text-white text-xs font-black px-2 py-0.5 rounded w-fit mb-1">{camp.badgeText}</span>
                )}
                <h3 className="text-white font-black">{camp.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

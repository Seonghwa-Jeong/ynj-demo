import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, Smartphone, Building2, Tag, ChevronRight, Check } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { useBookingStore } from '../store/bookingStore'
import { useCouponStore } from '../store/couponStore'
import type { Coupon } from '../types'
import { trackPaymentInfoEntered, trackPaymentSubmitted, trackCouponApplied } from '../amplitude/events'

const PAYMENT_METHODS = [
  { id: 'card', label: '신용/체크카드', icon: CreditCard },
  { id: 'kakao', label: '카카오페이', icon: Smartphone },
  { id: 'naver', label: '네이버페이', icon: Smartphone },
  { id: 'bank', label: '계좌이체', icon: Building2 },
]

export default function Payment() {
  const navigate = useNavigate()
  const { items, totalPrice, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const { createBooking } = useBookingStore()
  const { getAvailableCoupons, useCoupon } = useCouponStore()

  const [selectedMethod, setSelectedMethod] = useState('card')
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null)
  const [showCouponList, setShowCouponList] = useState(false)
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [processing, setProcessing] = useState(false)

  const availableCoupons = getAvailableCoupons(totalPrice())

  const discountAmount = selectedCoupon
    ? selectedCoupon.discountType === 'fixed'
      ? Math.min(selectedCoupon.discountValue, totalPrice())
      : Math.min(
          Math.round((totalPrice() * selectedCoupon.discountValue) / 100),
          selectedCoupon.maxDiscountAmount ?? Infinity
        )
    : 0

  const finalAmount = Math.max(0, totalPrice() - discountAmount)

  const handleMethodSelect = (id: string) => {
    setSelectedMethod(id)
    trackPaymentInfoEntered(id)
  }

  const handleCouponSelect = (coupon: Coupon) => {
    setSelectedCoupon(coupon)
    setShowCouponList(false)
    trackCouponApplied({ couponId: coupon.id, couponName: coupon.name, discountAmount: discountAmount })
  }

  const handlePay = async () => {
    if (!agreedTerms) return
    setProcessing(true)

    trackPaymentSubmitted({
      totalAmount: totalPrice(),
      discountAmount,
      finalAmount,
      paymentMethod: selectedMethod,
    })

    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 1800))

    if (selectedCoupon) {
      useCoupon(selectedCoupon.id, discountAmount)
    }

    const newBookings = createBooking(items, selectedMethod, selectedCoupon ?? undefined)
    clearCart()
    setProcessing(false)
    navigate(`/booking-complete/${newBookings[0].id}`)
  }

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-6">결제</h1>

      {/* Order Summary */}
      <section className="bg-white border border-gray-100 rounded-2xl p-5 mb-4 shadow-sm">
        <h2 className="font-bold text-gray-800 mb-3">예약 정보</h2>
        {items.map((item) => (
          <div key={item.id} className="flex gap-3 py-2 border-b border-gray-50 last:border-0">
            <img src={item.hotel.thumbnailUrl} alt={item.hotel.name}
              className="w-16 h-14 object-cover rounded-lg shrink-0" />
            <div>
              <p className="font-bold text-sm text-gray-900">{item.hotel.name}</p>
              <p className="text-xs text-gray-500">{item.room.name}</p>
              <p className="text-xs text-gray-500">{item.checkIn} ~ {item.checkOut} · {item.nights}박 · {item.guests}명</p>
              <p className="text-sm font-bold text-primary mt-1">{item.totalPrice.toLocaleString()}원</p>
            </div>
          </div>
        ))}
      </section>

      {/* Coupon */}
      <section className="bg-white border border-gray-100 rounded-2xl p-5 mb-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-800">쿠폰 사용</h2>
          <span className="text-xs text-primary font-medium">{availableCoupons.length}개 사용 가능</span>
        </div>

        {selectedCoupon ? (
          <div className="flex items-center justify-between bg-primary-50 border border-primary/20 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Tag size={16} className="text-primary" />
              <div>
                <p className="text-sm font-bold text-primary">{selectedCoupon.name}</p>
                <p className="text-xs text-gray-500">-{discountAmount.toLocaleString()}원 할인</p>
              </div>
            </div>
            <button onClick={() => setSelectedCoupon(null)} className="text-xs text-gray-400 hover:text-gray-600">취소</button>
          </div>
        ) : (
          <button onClick={() => setShowCouponList(!showCouponList)}
            className="w-full flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-500 hover:border-primary transition-colors">
            <span className="flex items-center gap-2"><Tag size={15} />쿠폰 선택</span>
            <ChevronRight size={15} />
          </button>
        )}

        {showCouponList && availableCoupons.length > 0 && (
          <div className="mt-3 space-y-2">
            {availableCoupons.map((c) => (
              <button key={c.id} onClick={() => handleCouponSelect(c)}
                className="w-full text-left border border-gray-200 rounded-xl p-3 hover:border-primary transition-colors">
                <p className="font-bold text-sm text-gray-900">{c.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>
                <p className="text-xs text-gray-400 mt-1">~{c.expiresAt} 만료 · {c.minOrderAmount.toLocaleString()}원 이상 사용</p>
              </button>
            ))}
          </div>
        )}
        {showCouponList && availableCoupons.length === 0 && (
          <p className="text-sm text-gray-400 mt-2 text-center py-3">사용 가능한 쿠폰이 없습니다.</p>
        )}
      </section>

      {/* Payment Method */}
      <section className="bg-white border border-gray-100 rounded-2xl p-5 mb-4 shadow-sm">
        <h2 className="font-bold text-gray-800 mb-3">결제 수단</h2>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_METHODS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => handleMethodSelect(id)}
              className={`flex items-center gap-2 border-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                selectedMethod === id ? 'border-primary bg-primary-50 text-primary' : 'border-gray-200 text-gray-700 hover:border-gray-300'
              }`}>
              <Icon size={16} />
              {label}
              {selectedMethod === id && <Check size={14} className="ml-auto" />}
            </button>
          ))}
        </div>
      </section>

      {/* Price Summary */}
      <section className="bg-gray-50 rounded-2xl p-5 mb-6">
        <h2 className="font-bold text-gray-800 mb-3">결제 금액</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>숙박 금액</span>
            <span>{totalPrice().toLocaleString()}원</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-primary font-medium">
              <span>쿠폰 할인</span>
              <span>-{discountAmount.toLocaleString()}원</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-2 flex justify-between font-black text-gray-900 text-lg">
            <span>최종 결제 금액</span>
            <span className="text-primary">{finalAmount.toLocaleString()}원</span>
          </div>
        </div>
      </section>

      {/* Terms */}
      <label className="flex items-start gap-2 mb-5 cursor-pointer">
        <input type="checkbox" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)}
          className="mt-0.5 accent-primary" />
        <span className="text-sm text-gray-600">
          예약 조건 및 취소/환불 정책에 동의합니다. (데모 앱 — 실제 결제가 이루어지지 않습니다.)
        </span>
      </label>

      <button onClick={handlePay} disabled={!agreedTerms || processing}
        className="w-full bg-primary text-white font-black text-lg py-4 rounded-2xl hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
        {processing ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            결제 처리 중...
          </span>
        ) : (
          <>{finalAmount.toLocaleString()}원 결제하기</>
        )}
      </button>
    </div>
  )
}

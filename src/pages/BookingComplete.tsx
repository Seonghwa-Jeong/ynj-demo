import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, Calendar, MapPin, ChevronRight } from 'lucide-react'
import { useBookingStore } from '../store/bookingStore'

export default function BookingComplete() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { bookings } = useBookingStore()
  const booking = bookings.find((b) => b.id === id)

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-gray-500">예약 정보를 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-primary hover:underline">홈으로</button>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 text-center">
      <div className="flex justify-center mb-4">
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center">
          <CheckCircle size={48} className="text-green-500" />
        </div>
      </div>
      <h1 className="text-2xl font-black text-gray-900 mb-1">예약 완료!</h1>
      <p className="text-gray-500 text-sm mb-6">예약이 성공적으로 완료되었습니다.</p>

      <div className="bg-white border border-gray-100 rounded-2xl p-5 text-left shadow-sm mb-6">
        <div className="flex gap-3 mb-4">
          <img src={booking.hotel.thumbnailUrl} alt={booking.hotel.name}
            className="w-20 h-16 object-cover rounded-xl shrink-0" />
          <div>
            <p className="font-black text-gray-900">{booking.hotel.name}</p>
            <p className="text-sm text-gray-600">{booking.room.name}</p>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
              <MapPin size={11} />{booking.hotel.region}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm border-t border-gray-100 pt-3">
          <div className="flex justify-between">
            <span className="text-gray-500">예약 번호</span>
            <span className="font-bold">{booking.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">체크인</span>
            <span className="flex items-center gap-1"><Calendar size={12} />{booking.checkIn}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">체크아웃</span>
            <span className="flex items-center gap-1"><Calendar size={12} />{booking.checkOut}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">숙박</span>
            <span>{booking.nights}박 · {booking.guests}명</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">결제 수단</span>
            <span>{booking.paymentMethod === 'card' ? '신용/체크카드' : booking.paymentMethod}</span>
          </div>
          {booking.discountAmount > 0 && (
            <div className="flex justify-between text-primary">
              <span>쿠폰 할인</span>
              <span>-{booking.discountAmount.toLocaleString()}원</span>
            </div>
          )}
          <div className="flex justify-between font-black text-base pt-1 border-t border-gray-100">
            <span>결제 금액</span>
            <span className="text-primary">{booking.finalAmount.toLocaleString()}원</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button onClick={() => navigate('/mypage/bookings')}
          className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-600 transition-colors flex items-center justify-center gap-2">
          예약 내역 확인 <ChevronRight size={16} />
        </button>
        <button onClick={() => navigate('/')}
          className="w-full bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition-colors">
          홈으로 돌아가기
        </button>
      </div>
    </div>
  )
}

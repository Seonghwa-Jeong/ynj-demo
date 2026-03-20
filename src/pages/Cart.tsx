import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, ChevronRight, Calendar, Users } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { trackCartViewed, trackCheckoutStarted } from '../amplitude/events'

export default function Cart() {
  const { items, removeItem, totalPrice } = useCartStore()
  const { user, openLoginModal } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    trackCartViewed(items.length)
  }, [])

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-600 font-medium mb-4">로그인이 필요합니다.</p>
        <button onClick={openLoginModal}
          className="bg-primary text-white font-bold px-8 py-3 rounded-xl hover:bg-primary-600 transition-colors">
          로그인
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingCart size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-gray-600 font-medium mb-4">장바구니가 비어있습니다.</p>
        <button onClick={() => navigate('/search')}
          className="bg-primary text-white font-bold px-8 py-3 rounded-xl hover:bg-primary-600 transition-colors">
          숙소 찾기
        </button>
      </div>
    )
  }

  const handleCheckout = () => {
    trackCheckoutStarted({ totalAmount: totalPrice(), itemCount: items.length })
    navigate('/payment')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-6">장바구니</h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <div className="flex gap-4">
              <img src={item.hotel.thumbnailUrl} alt={item.hotel.name}
                className="w-24 h-20 object-cover rounded-xl shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-gray-400">{item.hotel.region}</p>
                    <h3 className="font-bold text-gray-900">{item.hotel.name}</h3>
                    <p className="text-sm text-gray-600">{item.room.name}</p>
                  </div>
                  <button onClick={() => removeItem(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    {item.checkIn} ~ {item.checkOut} ({item.nights}박)
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} />
                    {item.guests}명
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-400">체크인 {item.room.checkInTime} / 체크아웃 {item.room.checkOutTime}</span>
                  <span className="font-black text-primary">{item.totalPrice.toLocaleString()}원</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 bg-gray-50 rounded-2xl p-5">
        <h3 className="font-bold text-gray-800 mb-3">결제 금액 요약</h3>
        <div className="space-y-2 text-sm">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-gray-600">
              <span className="truncate max-w-xs">{item.hotel.name} - {item.room.name}</span>
              <span>{item.totalPrice.toLocaleString()}원</span>
            </div>
          ))}
          <div className="border-t border-gray-200 pt-2 flex justify-between font-black text-gray-900 text-base">
            <span>합계</span>
            <span className="text-primary">{totalPrice().toLocaleString()}원</span>
          </div>
        </div>
      </div>

      <button onClick={handleCheckout}
        className="w-full mt-4 bg-primary text-white font-black text-lg py-4 rounded-2xl hover:bg-primary-600 transition-colors flex items-center justify-center gap-2">
        결제하기 <ChevronRight size={20} />
      </button>
    </div>
  )
}

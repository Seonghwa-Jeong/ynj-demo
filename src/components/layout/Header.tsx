import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, Menu, X, Heart, Bell } from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import { trackLoginStarted, trackMyPageViewed } from '../../amplitude/events'

export default function Header() {
  const { user, logout, openLoginModal, openRegisterModal } = useAuthStore()
  const { items } = useCartStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLoginClick = () => {
    trackLoginStarted()
    openLoginModal()
  }

  const handleMyPageClick = () => {
    trackMyPageViewed('profile')
    navigate('/mypage')
  }

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1">
            <span className="text-2xl font-black text-primary">놀자</span>
            <span className="text-xs text-gray-400 font-medium mt-1">숙박예약</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
            <Link to="/search" className="hover:text-primary transition-colors">숙소</Link>
            <Link to="/events" className="hover:text-primary transition-colors">이벤트</Link>
            <Link to="/search?category=pension" className="hover:text-primary transition-colors">펜션</Link>
            <Link to="/search?category=motel" className="hover:text-primary transition-colors">모텔</Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/mypage/favorites" onClick={() => trackMyPageViewed('favorites')}
                  className="p-2 text-gray-500 hover:text-primary transition-colors">
                  <Heart size={20} />
                </Link>
                <button className="p-2 text-gray-500 hover:text-primary transition-colors">
                  <Bell size={20} />
                </button>
                <Link to="/cart" className="p-2 text-gray-500 hover:text-primary transition-colors relative">
                  <ShoppingCart size={20} />
                  {items.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {items.length}
                    </span>
                  )}
                </Link>
                <button onClick={handleMyPageClick}
                  className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 transition-colors rounded-full px-3 py-1.5 text-sm font-medium">
                  <User size={15} />
                  <span className="hidden sm:block">{user.name}</span>
                </button>
                <button onClick={() => logout()}
                  className="hidden md:block text-xs text-gray-400 hover:text-gray-600 transition-colors">
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <button onClick={handleLoginClick}
                  className="text-sm font-medium text-gray-700 hover:text-primary transition-colors px-3 py-1.5">
                  로그인
                </button>
                <button onClick={() => openRegisterModal()}
                  className="bg-primary text-white text-sm font-bold px-4 py-1.5 rounded-full hover:bg-primary-600 transition-colors">
                  회원가입
                </button>
              </>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-500">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-gray-100 flex flex-col gap-3 text-sm font-medium text-gray-700">
            <Link to="/search" onClick={() => setMobileMenuOpen(false)} className="hover:text-primary">숙소 검색</Link>
            <Link to="/events" onClick={() => setMobileMenuOpen(false)} className="hover:text-primary">이벤트</Link>
            <Link to="/search?category=pension" onClick={() => setMobileMenuOpen(false)} className="hover:text-primary">펜션</Link>
            <Link to="/search?category=motel" onClick={() => setMobileMenuOpen(false)} className="hover:text-primary">모텔</Link>
          </div>
        )}
      </div>
    </header>
  )
}

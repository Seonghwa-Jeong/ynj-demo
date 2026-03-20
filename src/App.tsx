import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import LoginModal from './components/auth/LoginModal'
import RegisterModal from './components/auth/RegisterModal'
import Home from './pages/Home'
import SearchPage from './pages/Search'
import HotelDetail from './pages/HotelDetail'
import Cart from './pages/Cart'
import Payment from './pages/Payment'
import BookingComplete from './pages/BookingComplete'
import MyPage from './pages/MyPage'
import Events from './pages/Events'

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/booking-complete/:id" element={<BookingComplete />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/mypage/:tab" element={<MyPage />} />
          <Route path="/events" element={<Events />} />
        </Routes>
      </main>
      <Footer />

      {/* Global Modals */}
      <LoginModal />
      <RegisterModal />
    </div>
  )
}

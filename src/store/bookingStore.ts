import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Booking, CartItem, Coupon } from '../types'
import { trackBookingConfirmed, trackBookingCancelled } from '../amplitude/events'

interface BookingStore {
  bookings: Booking[]
  createBooking: (items: CartItem[], paymentMethod: string, coupon?: Coupon) => Booking[]
  cancelBooking: (id: string) => void
}

let bookingCounter = 1000

export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      bookings: [],

      createBooking: (items, paymentMethod, coupon?) => {
        const newBookings: Booking[] = items.map((item) => {
          const id = `BK${++bookingCounter}`
          const discountAmount = coupon
            ? coupon.discountType === 'fixed'
              ? Math.min(coupon.discountValue, item.totalPrice)
              : Math.min(
                  Math.round((item.totalPrice * coupon.discountValue) / 100),
                  coupon.maxDiscountAmount ?? Infinity
                )
            : 0
          const finalAmount = Math.max(0, item.totalPrice - discountAmount)

          const booking: Booking = {
            id,
            hotel: item.hotel,
            room: item.room,
            checkIn: item.checkIn,
            checkOut: item.checkOut,
            nights: item.nights,
            guests: item.guests,
            totalAmount: item.totalPrice,
            discountAmount,
            finalAmount,
            paymentMethod,
            status: 'confirmed',
            createdAt: new Date().toISOString(),
            couponUsed: coupon,
          }

          trackBookingConfirmed({
            bookingId: id,
            hotelName: item.hotel.name,
            checkIn: item.checkIn,
            checkOut: item.checkOut,
            totalAmount: finalAmount,
          })

          return booking
        })

        set((state) => ({ bookings: [...newBookings, ...state.bookings] }))
        return newBookings
      },

      cancelBooking: (id) => {
        const booking = get().bookings.find((b) => b.id === id)
        if (!booking || booking.status === 'cancelled') return

        trackBookingCancelled({
          bookingId: id,
          hotelName: booking.hotel.name,
          refundAmount: booking.finalAmount,
        })

        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, status: 'cancelled' as const } : b
          ),
        }))
      },
    }),
    { name: 'booking-storage' }
  )
)

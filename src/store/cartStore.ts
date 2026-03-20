import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Hotel, Room } from '../types'
import { differenceInCalendarDays } from 'date-fns'
import { trackCartItemAdded, trackCartItemRemoved } from '../amplitude/events'

interface CartStore {
  items: CartItem[]
  addItem: (hotel: Hotel, room: Room, checkIn: string, checkOut: string, guests: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
  totalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (hotel, room, checkIn, checkOut, guests) => {
        const nights = Math.max(1, differenceInCalendarDays(new Date(checkOut), new Date(checkIn)))
        const discountedPrice = room.price * (1 - room.discountRate / 100)
        const totalPrice = Math.round(discountedPrice) * nights

        const item: CartItem = {
          id: `cart-${Date.now()}`,
          hotel,
          room,
          checkIn,
          checkOut,
          nights,
          guests,
          totalPrice,
          addedAt: new Date().toISOString(),
        }

        set((state) => ({ items: [...state.items, item] }))

        trackCartItemAdded({
          hotelId: hotel.id,
          hotelName: hotel.name,
          roomId: room.id,
          roomName: room.name,
          checkIn,
          checkOut,
          price: totalPrice,
        })
      },

      removeItem: (id) => {
        const item = get().items.find((i) => i.id === id)
        if (item) {
          trackCartItemRemoved({
            hotelId: item.hotel.id,
            roomId: item.room.id,
            price: item.totalPrice,
          })
        }
        set((state) => ({ items: state.items.filter((i) => i.id !== id) }))
      },

      clearCart: () => set({ items: [] }),

      totalPrice: () => get().items.reduce((sum, item) => sum + item.totalPrice, 0),
    }),
    { name: 'cart-storage' }
  )
)

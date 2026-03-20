import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { trackHotelFavorited } from '../amplitude/events'

interface FavoriteStore {
  favoriteIds: string[]
  toggle: (hotelId: string, hotelName: string) => void
  isFavorite: (hotelId: string) => boolean
}

export const useFavoriteStore = create<FavoriteStore>()(
  persist(
    (set, get) => ({
      favoriteIds: [],

      toggle: (hotelId, hotelName) => {
        const isFav = get().favoriteIds.includes(hotelId)
        set((state) => ({
          favoriteIds: isFav
            ? state.favoriteIds.filter((id) => id !== hotelId)
            : [...state.favoriteIds, hotelId],
        }))
        trackHotelFavorited({ hotelId, hotelName, isFavorited: !isFav })
      },

      isFavorite: (hotelId) => get().favoriteIds.includes(hotelId),
    }),
    { name: 'favorite-storage' }
  )
)

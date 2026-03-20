import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { User } from '../types'
import { setIdentityAndFetch, reset } from '../amplitude/init'
import { trackLogoutClicked } from '../amplitude/events'

interface AuthStore {
  user: User | null
  isLoginModalOpen: boolean
  isRegisterModalOpen: boolean
  login: (user: User) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updates: Partial<User>) => void
  openLoginModal: () => void
  closeLoginModal: () => void
  openRegisterModal: () => void
  closeRegisterModal: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoginModalOpen: false,
      isRegisterModalOpen: false,

      login: async (user: User) => {
        set({ user, isLoginModalOpen: false, isRegisterModalOpen: false })
        await setIdentityAndFetch(user.email, {
          name: user.name,
          phone: user.phone ?? '',
          grade: user.grade,
          point: user.point,
          signUpDate: user.createdAt,
        })
      },

      logout: async () => {
        trackLogoutClicked()
        set({ user: null })
        reset()
        // After reset identity is anonymous — re-fetch experiment variants
        await setIdentityAndFetch(undefined)
      },

      updateUser: (updates: Partial<User>) => {
        const current = get().user
        if (!current) return
        const updated = { ...current, ...updates }
        set({ user: updated })
      },

      openLoginModal: () => set({ isLoginModalOpen: true, isRegisterModalOpen: false }),
      closeLoginModal: () => set({ isLoginModalOpen: false }),
      openRegisterModal: () => set({ isRegisterModalOpen: true, isLoginModalOpen: false }),
      closeRegisterModal: () => set({ isRegisterModalOpen: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        // On rehydration, re-sync identity with Amplitude (handles localStorage deletion)
        if (state?.user) {
          setIdentityAndFetch(state.user.email, {
            name: state.user.name,
            grade: state.user.grade,
            point: state.user.point,
          })
        } else {
          setIdentityAndFetch(undefined)
        }
      },
    }
  )
)

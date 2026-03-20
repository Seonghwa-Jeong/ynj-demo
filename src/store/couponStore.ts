import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Coupon } from '../types'
import { COUPONS } from '../data/mockData'
import { trackCouponIssued, trackCouponUsed } from '../amplitude/events'

interface CouponStore {
  coupons: Coupon[]
  issueCoupon: (couponId: string) => boolean
  useCoupon: (couponId: string, discountAmount: number) => void
  getAvailableCoupons: (orderAmount: number) => Coupon[]
}

export const useCouponStore = create<CouponStore>()(
  persist(
    (set, get) => ({
      coupons: COUPONS.map((c) => ({ ...c })),

      issueCoupon: (couponId) => {
        const coupon = get().coupons.find((c) => c.id === couponId)
        if (!coupon || coupon.isIssued) return false

        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === couponId ? { ...c, isIssued: true } : c
          ),
        }))

        trackCouponIssued({
          couponId: coupon.id,
          couponName: coupon.name,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
        })
        return true
      },

      useCoupon: (couponId, discountAmount) => {
        const coupon = get().coupons.find((c) => c.id === couponId)
        if (!coupon) return

        set((state) => ({
          coupons: state.coupons.map((c) =>
            c.id === couponId ? { ...c, isUsed: true } : c
          ),
        }))

        trackCouponUsed({
          couponId: coupon.id,
          couponName: coupon.name,
          discountAmount,
        })
      },

      getAvailableCoupons: (orderAmount) => {
        return get().coupons.filter(
          (c) => c.isIssued && !c.isUsed && c.minOrderAmount <= orderAmount
        )
      },
    }),
    { name: 'coupon-storage' }
  )
)

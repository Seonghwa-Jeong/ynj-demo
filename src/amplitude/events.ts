import { track } from './init'

// ─── Auth ────────────────────────────────────────────────────────────────────

export const trackLoginStarted = () =>
  track('Login Modal Opened')

export const trackLoginCompleted = (method: 'email' | 'social') =>
  track('Login Completed', { method })

export const trackLoginFailed = (reason: string) =>
  track('Login Failed', { reason })

export const trackLogoutClicked = () =>
  track('Logout Clicked')

export const trackRegisterStarted = () =>
  track('Register Modal Opened')

export const trackRegisterCompleted = (method: 'email') =>
  track('Register Completed', { method })

// ─── Search ──────────────────────────────────────────────────────────────────

export const trackSearchSubmitted = (params: {
  keyword: string
  checkIn: string
  checkOut: string
  guests: number
  region?: string
}) => track('Search Submitted', params)

export const trackSearchFilterApplied = (filters: {
  category?: string
  priceMin?: number
  priceMax?: number
  rating?: number
  amenities?: string[]
  sortBy?: string
}) => track('Search Filter Applied', filters)

export const trackSearchResultClicked = (params: {
  hotelId: string
  hotelName: string
  position: number
}) => track('Search Result Hotel Clicked', params)

// ─── Hotel ───────────────────────────────────────────────────────────────────

export const trackHotelDetailViewed = (params: {
  hotelId: string
  hotelName: string
  category: string
  region: string
}) => track('Hotel Detail Viewed', params)

export const trackHotelFavorited = (params: {
  hotelId: string
  hotelName: string
  isFavorited: boolean
}) => track('Hotel Favorited', params)

export const trackRoomSelected = (params: {
  hotelId: string
  hotelName: string
  roomId: string
  roomName: string
  price: number
}) => track('Hotel Room Selected', params)

export const trackRoomBookingStarted = (params: {
  hotelId: string
  roomId: string
  checkIn: string
  checkOut: string
  nights: number
  price: number
}) => track('Hotel Room Booking Started', params)

// ─── Cart ────────────────────────────────────────────────────────────────────

export const trackCartViewed = (itemCount: number) =>
  track('Cart Viewed', { itemCount })

export const trackCartItemAdded = (params: {
  hotelId: string
  hotelName: string
  roomId: string
  roomName: string
  checkIn: string
  checkOut: string
  price: number
}) => track('Cart Item Added', params)

export const trackCartItemRemoved = (params: {
  hotelId: string
  roomId: string
  price: number
}) => track('Cart Item Removed', params)

// ─── Booking / Payment ───────────────────────────────────────────────────────

export const trackCheckoutStarted = (params: {
  totalAmount: number
  itemCount: number
}) => track('Checkout Started', params)

export const trackCouponApplied = (params: {
  couponId: string
  couponName: string
  discountAmount: number
}) => track('Checkout Coupon Applied', params)

export const trackPaymentInfoEntered = (paymentMethod: string) =>
  track('Payment Info Entered', { paymentMethod })

export const trackPaymentSubmitted = (params: {
  totalAmount: number
  discountAmount: number
  finalAmount: number
  paymentMethod: string
}) => track('Payment Submitted', params)

export const trackBookingConfirmed = (params: {
  bookingId: string
  hotelName: string
  checkIn: string
  checkOut: string
  totalAmount: number
}) => track('Booking Confirmed', params)

export const trackBookingCancelled = (params: {
  bookingId: string
  hotelName: string
  refundAmount: number
}) => track('Booking Cancelled', params)

// ─── MyPage ──────────────────────────────────────────────────────────────────

export const trackMyPageViewed = (tab: string) =>
  track('MyPage Viewed', { tab })

export const trackBookingHistoryViewed = () =>
  track('Booking History Viewed')

export const trackFavoritesViewed = () =>
  track('Favorites Viewed')

// ─── Coupon ──────────────────────────────────────────────────────────────────

export const trackCouponPageViewed = () =>
  track('Coupon Page Viewed')

export const trackCouponIssued = (params: {
  couponId: string
  couponName: string
  discountType: 'fixed' | 'percent'
  discountValue: number
}) => track('Coupon Issued', params)

export const trackCouponUsed = (params: {
  couponId: string
  couponName: string
  discountAmount: number
}) => track('Coupon Used', params)

// ─── Events / Campaign ───────────────────────────────────────────────────────

export const trackEventPageViewed = () =>
  track('Event Page Viewed')

export const trackEventBannerClicked = (params: {
  eventId: string
  eventName: string
  position: number
}) => track('Event Banner Clicked', params)

export const trackCampaignViewed = (params: {
  campaignId: string
  campaignName: string
}) => track('Campaign Viewed', params)

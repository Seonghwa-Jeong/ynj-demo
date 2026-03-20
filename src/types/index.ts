export interface User {
  id: string
  email: string
  name: string
  phone?: string
  profileImage?: string
  grade: 'bronze' | 'silver' | 'gold' | 'vip'
  point: number
  createdAt: string
}

export interface Room {
  id: string
  name: string
  description: string
  maxGuests: number
  bedType: string
  size: number
  price: number
  discountRate: number
  images: string[]
  amenities: string[]
  checkInTime: string
  checkOutTime: string
  availableCount: number
}

export interface Hotel {
  id: string
  name: string
  category: 'hotel' | 'motel' | 'pension' | 'resort' | 'guesthouse'
  region: string
  address: string
  description: string
  rating: number
  reviewCount: number
  images: string[]
  thumbnailUrl: string
  amenities: string[]
  tags: string[]
  priceFrom: number
  rooms: Room[]
  lat: number
  lng: number
}

export interface CartItem {
  id: string
  hotel: Hotel
  room: Room
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  totalPrice: number
  addedAt: string
}

export interface Booking {
  id: string
  hotel: Hotel
  room: Room
  checkIn: string
  checkOut: string
  nights: number
  guests: number
  totalAmount: number
  discountAmount: number
  finalAmount: number
  paymentMethod: string
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending'
  createdAt: string
  couponUsed?: Coupon
}

export interface Coupon {
  id: string
  name: string
  description: string
  discountType: 'fixed' | 'percent'
  discountValue: number
  minOrderAmount: number
  maxDiscountAmount?: number
  expiresAt: string
  isUsed: boolean
  isIssued: boolean
  category?: 'hotel' | 'motel' | 'pension' | 'resort' | 'all'
}

export interface Campaign {
  id: string
  title: string
  description: string
  imageUrl: string
  badgeText?: string
  startDate: string
  endDate: string
  type: 'event' | 'campaign' | 'banner'
  couponId?: string
}

export interface SearchParams {
  keyword: string
  checkIn: string
  checkOut: string
  guests: number
  region?: string
}

export interface SearchFilters {
  category?: string
  priceMin?: number
  priceMax?: number
  rating?: number
  amenities: string[]
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'rating' | 'review'
}

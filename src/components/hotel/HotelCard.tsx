import { Heart, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Hotel } from '../../types'
import { useFavoriteStore } from '../../store/favoriteStore'
import { trackSearchResultClicked } from '../../amplitude/events'

interface Props {
  hotel: Hotel
  position?: number
}

export default function HotelCard({ hotel, position = 0 }: Props) {
  const { toggle, isFavorite } = useFavoriteStore()
  const fav = isFavorite(hotel.id)

  const handleClick = () => {
    trackSearchResultClicked({ hotelId: hotel.id, hotelName: hotel.name, position })
  }

  const handleFavClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(hotel.id, hotel.name)
  }

  const discountedPrice = hotel.rooms[0]
    ? Math.round(hotel.rooms[0].price * (1 - hotel.rooms[0].discountRate / 100))
    : hotel.priceFrom

  return (
    <Link to={`/hotels/${hotel.id}`} onClick={handleClick}
      className="block bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow group">
      <div className="relative">
        <img
          src={hotel.thumbnailUrl}
          alt={hotel.name}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {hotel.rooms[0]?.discountRate > 0 && (
          <span className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
            {hotel.rooms[0].discountRate}%
          </span>
        )}
        <button onClick={handleFavClick}
          className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full hover:bg-white transition-colors">
          <Heart size={16} className={fav ? 'fill-primary text-primary' : 'text-gray-400'} />
        </button>
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
              {hotel.category === 'hotel' ? '호텔' : hotel.category === 'resort' ? '리조트' :
               hotel.category === 'pension' ? '펜션' : hotel.category === 'motel' ? '모텔' : '게스트하우스'}
            </span>
            <h3 className="font-bold text-gray-900 mt-1 text-sm line-clamp-1">{hotel.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{hotel.region}</p>
          </div>
          <div className="text-right shrink-0">
            {hotel.rooms[0]?.discountRate > 0 && (
              <p className="text-xs text-gray-400 line-through">{hotel.priceFrom.toLocaleString()}원</p>
            )}
            <p className="text-sm font-black text-primary">{discountedPrice.toLocaleString()}원~</p>
            <p className="text-xs text-gray-400">1박</p>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-2">
          <Star size={12} className="fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-bold text-gray-700">{hotel.rating}</span>
          <span className="text-xs text-gray-400">({hotel.reviewCount.toLocaleString()})</span>
          <div className="ml-auto flex gap-1 flex-wrap justify-end">
            {hotel.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-xs text-primary bg-primary-50 px-1.5 py-0.5 rounded">#{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  )
}

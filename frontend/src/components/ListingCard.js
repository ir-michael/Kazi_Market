import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Tag, Star } from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';

const P = '#00abf0';

export default function ListingCard({ listing, inWishlist, onWishlistToggle }) {
  const navigate = useNavigate();
  const { format } = useCurrency();
  const images = Array.isArray(listing.images) ? listing.images : [];

  return (
    <div data-testid="listing-card"
      className="bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden transition-all cursor-pointer group"
      style={{ transition: 'border-color 0.2s, box-shadow 0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,171,240,0.4)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,171,240,0.06)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#30363D'; e.currentTarget.style.boxShadow = 'none'; }}
      onClick={() => navigate(`/annonce/${listing.id}`)}>

      {/* Image */}
      <div className="relative h-48 bg-[#21262D] overflow-hidden">
        {images[0]
          ? <img src={images[0]} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center"><Tag size={36} className="text-gray-600" /></div>}

        {/* Category badge */}
        {listing.category && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg text-xs font-semibold text-white"
            style={{ backgroundColor: listing.category.color || P }}>
            {listing.category.name}
          </div>
        )}

        {/* Featured badge */}
        {listing.featured && (
          <div className="absolute top-2.5 left-2.5 ml-20 px-2 py-0.5 rounded-lg text-xs font-semibold text-black flex items-center gap-1"
            style={{ background: '#fbbf24' }}>
            <Star size={10} fill="currentColor" /> Vedette
          </div>
        )}

        {/* Wishlist */}
        <button onClick={e => { e.stopPropagation(); onWishlistToggle?.(); }}
          className="absolute top-2.5 right-2.5 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/70 transition-all"
          data-testid="wishlist-btn">
          <Heart size={15} className={inWishlist ? 'fill-red-500 text-red-500' : 'text-white'} />
        </button>

        {/* Sold overlay */}
        {listing.status === 'SOLD' && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm">VENDU</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3.5">
        <h3 className="text-white font-semibold text-sm mb-1 line-clamp-2 leading-tight">{listing.title}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-2.5">
          <MapPin size={11} />
          <span className="truncate">{listing.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-base" style={{ color: P }}>
            {format(listing.price, listing.currency)}
          </span>
          {listing.seller && (
            <div className="flex items-center gap-1.5">
              {listing.seller.avatarUrl
                ? <img src={listing.seller.avatarUrl} alt={listing.seller.name} className="w-5 h-5 rounded-full object-cover" />
                : <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: P }}>
                    {listing.seller.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>}
              <span className="text-gray-400 text-xs truncate max-w-[70px]">{listing.seller.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

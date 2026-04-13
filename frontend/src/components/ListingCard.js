import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Tag } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function ListingCard({ listing, inWishlist, onWishlistToggle }) {
  const navigate = useNavigate();
  const images = Array.isArray(listing.images) ? listing.images : [];
  const mainImage = images[0] || null;
  const price = new Intl.NumberFormat('fr-FR').format(listing.price);

  return (
    <div
      data-testid="listing-card"
      className="bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden hover:border-amber-400/50 hover:shadow-lg hover:shadow-amber-400/5 transition-all cursor-pointer group"
      onClick={() => navigate(`/annonce/${listing.id}`)}
    >
      {/* Image */}
      <div className="relative h-48 bg-[#21262D] overflow-hidden">
        {mainImage ? (
          <img src={mainImage} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Tag size={40} className="text-gray-600" />
          </div>
        )}

        {/* Category badge */}
        {listing.category && (
          <div className="absolute top-3 left-3 px-2 py-1 rounded-lg text-xs font-semibold text-white"
            style={{ backgroundColor: listing.category.color || '#F59E0B' }}>
            {listing.category.name}
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={e => { e.stopPropagation(); onWishlistToggle?.(); }}
          className="absolute top-3 right-3 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/70 transition-all"
          data-testid="wishlist-btn"
        >
          <Heart size={16} className={inWishlist ? 'fill-red-500 text-red-500' : 'text-white'} />
        </button>

        {/* Status badge */}
        {listing.status === 'SOLD' && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm">VENDU</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-base mb-1 line-clamp-2 leading-tight">{listing.title}</h3>
        <div className="flex items-center gap-1 text-gray-400 text-xs mb-3">
          <MapPin size={12} />
          <span className="truncate">{listing.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-amber-400 font-bold text-lg">{price} <span className="text-xs text-gray-400">{listing.currency || 'USD'}</span></span>
          {listing.seller && (
            <div className="flex items-center gap-2">
              {listing.seller.avatarUrl ? (
                <img src={listing.seller.avatarUrl} alt={listing.seller.name} className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center text-black text-xs font-bold">
                  {listing.seller.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
              <span className="text-gray-400 text-xs truncate max-w-[80px]">{listing.seller.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

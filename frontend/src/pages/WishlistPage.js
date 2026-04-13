import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import ListingCard from '../components/ListingCard';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <h1 className="text-white font-bold text-xl mb-5">
          Mes favoris <span className="text-gray-400 font-normal text-base">({wishlist.length})</span>
        </h1>

        {wishlist.length === 0 ? (
          <div className="text-center py-20 bg-[#161B22] border border-[#30363D] rounded-2xl">
            <Heart size={48} className="text-gray-600 mx-auto mb-4" />
            <p className="text-white font-semibold text-lg">Aucun favori</p>
            <p className="text-gray-400 text-sm mt-2">Ajoutez des annonces à vos favoris depuis le coeur sur les cartes</p>
            <Link to="/recherche" className="inline-block mt-4 bg-[#00abf0] text-black px-6 py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
              Parcourir les annonces
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {wishlist.map(listing => (
              <ListingCard
                key={listing.id}
                listing={listing}
                inWishlist={true}
                onWishlistToggle={() => removeFromWishlist(listing.id)}
              />
            ))}
          </div>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

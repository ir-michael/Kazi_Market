import React, { createContext, useContext, useState, useEffect } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem('kazi_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('kazi_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = (listing) => {
    setWishlist(prev => prev.find(l => l.id === listing.id) ? prev : [...prev, listing]);
  };

  const removeFromWishlist = (id) => {
    setWishlist(prev => prev.filter(l => l.id !== id));
  };

  const isInWishlist = (id) => wishlist.some(l => l.id === id);

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Tag, Star, Heart, ChevronRight, Plus, MessageCircle, Smartphone, Shirt, ShoppingBasket, Home, Car, Briefcase, Leaf, Dumbbell, BookOpen, Palette, MoreHorizontal, RefreshCw } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import ListingCard from '../components/ListingCard';

const CATEGORY_ICONS = {
  electronique: Smartphone,
  vetements: Shirt,
  alimentation: ShoppingBasket,
  mobilier: Home,
  immobilier: Home,
  vehicules: Car,
  services: Briefcase,
  agriculture: Leaf,
  'beaute-sante': Palette,
  'sports-loisirs': Dumbbell,
  education: BookOpen,
  autres: MoreHorizontal,
};

export default function HomePage() {
  const { user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [listingsData, categoriesData] = await Promise.all([
        api.getListings(),
        api.getCategories(),
      ]);
      setListings(listingsData.listings || []);
      setCategories(categoriesData.categories || []);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/recherche?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen bg-[#0D1117]">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-[#161B22] to-[#0D1117] px-4 pt-8 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Kazi <span className="text-amber-400">Market</span></h1>
              <p className="text-gray-400 text-sm mt-1">Trouvez tout ce dont vous avez besoin</p>
            </div>
            {user ? (
              <Link to="/ajouter-annonce" className="flex items-center gap-2 bg-amber-400 text-black px-4 py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
                <Plus size={16} />
                Vendre
              </Link>
            ) : null}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher des produits, services..."
              className="w-full bg-[#21262D] border border-[#30363D] text-white pl-12 pr-4 py-4 rounded-2xl text-base outline-none focus:border-amber-400 transition-all placeholder-gray-500"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-amber-400 text-black px-4 py-2 rounded-xl text-sm font-semibold hover:bg-amber-300 transition-all">
              Chercher
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        {/* Categories */}
        {categories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-white font-bold text-xl mb-4">Catégories</h2>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {categories.slice(0, 12).map(cat => {
                const Icon = CATEGORY_ICONS[cat.slug] || MoreHorizontal;
                return (
                  <Link
                    key={cat.id}
                    to={`/recherche?category=${cat.id}`}
                    data-testid={`category-${cat.slug}`}
                    className="flex flex-col items-center gap-2 p-3 bg-[#161B22] border border-[#30363D] rounded-xl hover:border-amber-400 hover:bg-[#21262D] transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: (cat.color || '#F59E0B') + '20' }}>
                      <Icon size={20} style={{ color: cat.color || '#F59E0B' }} />
                    </div>
                    <span className="text-xs text-gray-400 text-center leading-tight group-hover:text-white transition-colors">{cat.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Actions for non-auth */}
        {!user && (
          <div className="mb-8 bg-gradient-to-r from-amber-400/10 to-amber-600/10 border border-amber-400/30 rounded-2xl p-6">
            <h3 className="text-white font-bold text-lg mb-2">Rejoignez Kazi Market</h3>
            <p className="text-gray-400 text-sm mb-4">Achetez, vendez et échangez dans votre communauté</p>
            <div className="flex gap-3">
              <Link to="/connexion?mode=register" className="flex-1 text-center bg-amber-400 text-black py-3 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
                Créer un compte
              </Link>
              <Link to="/connexion" className="flex-1 text-center border border-amber-400 text-amber-400 py-3 rounded-xl font-semibold text-sm hover:bg-amber-400/10 transition-all">
                Se connecter
              </Link>
            </div>
          </div>
        )}

        {/* Recent Listings */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-xl">Annonces récentes</h2>
            <div className="flex items-center gap-3">
              <button onClick={loadData} className="text-gray-400 hover:text-white transition-colors">
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              </button>
              <Link to="/recherche" className="text-amber-400 text-sm font-semibold flex items-center gap-1 hover:text-amber-300">
                Voir tout <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden animate-pulse">
                  <div className="h-48 bg-[#21262D]" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-[#21262D] rounded w-3/4" />
                    <div className="h-3 bg-[#21262D] rounded w-1/2" />
                    <div className="h-6 bg-[#21262D] rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-16 bg-[#161B22] border border-[#30363D] rounded-2xl">
              <Search size={48} className="text-gray-600 mx-auto mb-4" />
              <p className="text-white font-semibold text-lg mb-2">Aucune annonce disponible</p>
              <p className="text-gray-400 text-sm">Revenez bientôt ou publiez la première annonce !</p>
              {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
                <Link to="/ajouter-annonce" className="inline-block mt-4 bg-amber-400 text-black px-6 py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
                  Publier une annonce
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listings.slice(0, 12).map(listing => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  inWishlist={isInWishlist(listing.id)}
                  onWishlistToggle={() => isInWishlist(listing.id) ? removeFromWishlist(listing.id) : addToWishlist(listing)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom padding */}
        <div className="h-8" />
      </div>
    </div>
  );
}

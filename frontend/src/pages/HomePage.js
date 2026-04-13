import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronRight, Plus, RefreshCw, Smartphone, Shirt, ShoppingBasket, Home, Car, Briefcase, Leaf, Dumbbell, BookOpen, Palette, MoreHorizontal, Key } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useCurrency } from '../contexts/CurrencyContext';
import ListingCard from '../components/ListingCard';

const CATEGORY_ICONS = {
  electronique: Smartphone, vetements: Shirt, alimentation: ShoppingBasket,
  mobilier: Home, immobilier: Home, 'maison-location': Key, vehicules: Car,
  services: Briefcase, agriculture: Leaf, 'beaute-sante': Palette,
  'sports-loisirs': Dumbbell, education: BookOpen, autres: MoreHorizontal,
};

const CURRENCIES = ['USD', 'CDF', 'EUR'];
const CURRENCY_LABELS = { USD: '$ USD', CDF: 'FC CDF', EUR: '€ EUR' };

export default function HomePage() {
  const { user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { currency, changeCurrency } = useCurrency();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ld, cd] = await Promise.all([api.getListings(), api.getCategories()]);
      setListings(ld.listings || []);
      setCategories(cd.categories || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/recherche?q=${encodeURIComponent(searchQuery)}`);
  };

  const P = '#00abf0';

  return (
    <div className="min-h-screen bg-[#0D1117]">
      {/* Hero */}
      <div className="px-4 pt-6 pb-8" style={{ background: 'linear-gradient(180deg, #161B22 0%, #0D1117 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-3xl font-bold text-white">Kazi <span style={{ color: P }}>Market</span></h1>
              <p className="text-gray-400 text-sm mt-0.5">Marketplace de la RDC</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Currency Selector */}
              <div className="flex bg-[#21262D] border border-[#30363D] rounded-xl p-0.5">
                {CURRENCIES.map(c => (
                  <button key={c} onClick={() => changeCurrency(c)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{ background: currency === c ? P : 'transparent', color: currency === c ? 'white' : '#6b7280' }}>
                    {c}
                  </button>
                ))}
              </div>
              {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
                <Link to="/ajouter-annonce"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-sm text-white"
                  style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
                  <Plus size={15} /> Vendre
                </Link>
              )}
            </div>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher produits, services, logements..."
              className="w-full bg-[#21262D] border border-[#30363D] text-white pl-11 pr-28 py-3.5 rounded-2xl text-sm outline-none placeholder-gray-500 transition-all"
              onFocus={e => e.target.style.borderColor = P}
              onBlur={e => e.target.style.borderColor = '#30363D'} />
            <button type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background: P }}>
              Chercher
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        {/* Categories */}
        {categories.length > 0 && (
          <div className="mb-7">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-white font-bold text-lg">Catégories</h2>
              <Link to="/recherche" className="text-sm font-medium" style={{ color: P }}>Tout voir</Link>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {categories.map(cat => {
                const Icon = CATEGORY_ICONS[cat.slug] || MoreHorizontal;
                return (
                  <Link key={cat.id} to={`/recherche?category=${cat.id}`} data-testid={`category-${cat.slug}`}
                    className="flex flex-col items-center gap-1.5 p-2.5 bg-[#161B22] border border-[#30363D] rounded-xl hover:border-[#00abf0]/50 transition-all group">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: (cat.color || P) + '20' }}>
                      <Icon size={18} style={{ color: cat.color || P }} />
                    </div>
                    <span className="text-xs text-gray-400 text-center leading-tight group-hover:text-white transition-colors" style={{ fontSize: '10px' }}>{cat.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA for non-auth */}
        {!user && (
          <div className="mb-7 rounded-2xl p-5 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(0,171,240,0.1), rgba(0,144,204,0.05))', border: '1px solid rgba(0,171,240,0.2)' }}>
            <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, #00abf0 0%, transparent 60%)' }} />
            <div className="relative">
              <h3 className="text-white font-bold text-base mb-1">Rejoignez Kazi Market</h3>
              <p className="text-gray-400 text-sm mb-4">Achetez, vendez et échangez dans votre communauté</p>
              <div className="flex gap-3">
                <Link to="/connexion?mode=register"
                  className="flex-1 text-center py-2.5 rounded-xl font-semibold text-sm text-white transition-all"
                  style={{ background: P }}>
                  Créer un compte
                </Link>
                <Link to="/connexion"
                  className="flex-1 text-center py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{ border: `1px solid ${P}`, color: P }}>
                  Se connecter
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Listings */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg">Annonces récentes</h2>
            <div className="flex items-center gap-3">
              <button onClick={loadData} className="text-gray-400 hover:text-white transition-colors p-1">
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              </button>
              <Link to="/recherche" className="text-sm font-semibold flex items-center gap-1 hover:opacity-80 transition-opacity" style={{ color: P }}>
                Voir tout <ChevronRight size={14} />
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
              <p className="text-gray-400 text-sm">Soyez le premier à publier une annonce !</p>
              {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
                <Link to="/ajouter-annonce" className="inline-block mt-4 px-6 py-2 rounded-xl font-semibold text-sm text-white" style={{ background: P }}>
                  Publier maintenant
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listings.slice(0, 12).map(listing => (
                <ListingCard key={listing.id} listing={listing}
                  inWishlist={isInWishlist(listing.id)}
                  onWishlistToggle={() => isInWishlist(listing.id) ? removeFromWishlist(listing.id) : addToWishlist(listing)} />
              ))}
            </div>
          )}
        </div>

        <div className="h-10" />
      </div>
    </div>
  );
}

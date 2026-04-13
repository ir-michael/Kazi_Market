import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Heart, MapPin, ChevronDown } from 'lucide-react';
import * as api from '../lib/api';
import { useWishlist } from '../contexts/WishlistContext';
import ListingCard from '../components/ListingCard';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    location: '',
    condition: '',
  });

  useEffect(() => {
    api.getCategories().then(d => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    fetchListings();
  }, [searchParams]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {
        q: searchParams.get('q') || '',
        category: searchParams.get('category') || undefined,
        minPrice: searchParams.get('minPrice') || undefined,
        maxPrice: searchParams.get('maxPrice') || undefined,
        location: searchParams.get('location') || undefined,
      };
      const data = await api.getListings(params);
      setListings(data.listings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applySearch = () => {
    const params = {};
    if (query) params.q = query;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.location) params.location = filters.location;
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setQuery('');
    setFilters({ category: '', minPrice: '', maxPrice: '', location: '', condition: '' });
    setSearchParams({});
  };

  const hasFilters = filters.category || filters.minPrice || filters.maxPrice || filters.location;

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-4 pt-6">
        {/* Search input */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applySearch()}
              placeholder="Rechercher..."
              className="w-full bg-[#161B22] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-500"
              data-testid="search-input"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${hasFilters ? 'bg-amber-400 text-black border-amber-400' : 'bg-[#161B22] border-[#30363D] text-gray-400 hover:text-white'}`}
          >
            <SlidersHorizontal size={18} />
            <span className="text-sm font-medium hidden sm:block">Filtres</span>
          </button>
          <button
            onClick={applySearch}
            className="bg-amber-400 text-black px-4 py-3 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all"
          >
            OK
          </button>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4 mb-4">
            <h3 className="text-white font-semibold mb-3">Filtres avancés</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Catégorie</label>
                <select
                  value={filters.category}
                  onChange={e => setFilters(p => ({ ...p, category: e.target.value }))}
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm"
                >
                  <option value="">Toutes les catégories</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Localisation</label>
                <input
                  type="text"
                  value={filters.location}
                  onChange={e => setFilters(p => ({ ...p, location: e.target.value }))}
                  placeholder="Ex: Kinshasa"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm placeholder-gray-600"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Prix min</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={e => setFilters(p => ({ ...p, minPrice: e.target.value }))}
                  placeholder="0"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm placeholder-gray-600"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Prix max</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))}
                  placeholder="999999"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm placeholder-gray-600"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={applySearch} className="flex-1 bg-amber-400 text-black py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
                Appliquer
              </button>
              <button onClick={clearFilters} className="flex-1 border border-[#30363D] text-gray-400 py-2 rounded-xl text-sm hover:text-white transition-all">
                Effacer
              </button>
            </div>
          </div>
        )}

        {/* Results header */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-400 text-sm">
            {loading ? 'Recherche...' : `${listings.length} résultat${listings.length !== 1 ? 's' : ''}`}
          </span>
          {hasFilters && (
            <button onClick={clearFilters} className="text-amber-400 text-sm flex items-center gap-1 hover:text-amber-300">
              <X size={14} /> Effacer les filtres
            </button>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden animate-pulse">
                <div className="h-48 bg-[#21262D]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-[#21262D] rounded w-3/4" />
                  <div className="h-3 bg-[#21262D] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 bg-[#161B22] border border-[#30363D] rounded-2xl">
            <Search size={48} className="text-gray-600 mx-auto mb-4" />
            <p className="text-white font-semibold text-lg">Aucun résultat</p>
            <p className="text-gray-400 text-sm mt-2">Essayez d'autres mots-clés ou filtres</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {listings.map(listing => (
              <ListingCard
                key={listing.id}
                listing={listing}
                inWishlist={isInWishlist(listing.id)}
                onWishlistToggle={() => isInWishlist(listing.id) ? removeFromWishlist(listing.id) : addToWishlist(listing)}
              />
            ))}
          </div>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

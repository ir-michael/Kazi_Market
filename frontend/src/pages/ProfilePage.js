import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Plus, Heart, Package, CheckCircle, Phone, MapPin, ShieldCheck, ChevronRight } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', location: '' });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('listings');

  useEffect(() => {
    if (!user) { navigate('/connexion'); return; }
    setForm({ name: user.name || '', phone: user.phone || '', location: user.location || '' });
    loadMyListings();
  }, [user]);

  const loadMyListings = async () => {
    setLoading(true);
    try {
      const data = await api.getMyListings();
      setMyListings(data.listings || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile(form);
      await refreshUser();
      setEditMode(false);
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try {
      await api.deleteListing(id);
      setMyListings(prev => prev.filter(l => l.id !== id));
    } catch (err) { alert(err.message); }
  };

  const roleLabel = { BUYER: 'Acheteur', SELLER: 'Vendeur', BOTH: 'Acheteur & Vendeur', ADMIN: 'Administrateur' };
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        {/* Profile header */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-5 mb-5">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400/30" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-amber-400 flex items-center justify-center text-black font-bold text-2xl">
                  {initials}
                </div>
              )}
              {user.isVerified && (
                <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-0.5">
                  <CheckCircle size={14} className="text-white fill-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              {editMode ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-1.5 rounded-lg outline-none focus:border-amber-400 text-sm"
                    placeholder="Nom"
                  />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-1.5 rounded-lg outline-none focus:border-amber-400 text-sm"
                    placeholder="Téléphone"
                  />
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-1.5 rounded-lg outline-none focus:border-amber-400 text-sm"
                    placeholder="Localisation"
                  />
                  <div className="flex gap-2">
                    <button onClick={handleSave} disabled={saving} className="flex-1 bg-amber-400 text-black py-1.5 rounded-lg text-sm font-semibold hover:bg-amber-300 transition-all">
                      {saving ? '...' : 'Enregistrer'}
                    </button>
                    <button onClick={() => setEditMode(false)} className="flex-1 border border-[#30363D] text-gray-400 py-1.5 rounded-lg text-sm hover:text-white transition-all">
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-white font-bold text-lg">{user.name}</h2>
                    {user.role === 'ADMIN' && <ShieldCheck size={16} className="text-purple-400" />}
                  </div>
                  <p className="text-gray-400 text-sm">{user.email}</p>
                  <div className="flex flex-wrap gap-3 mt-2">
                    {user.phone && <span className="flex items-center gap-1 text-xs text-gray-400"><Phone size={12} />{user.phone}</span>}
                    {user.location && <span className="flex items-center gap-1 text-xs text-gray-400"><MapPin size={12} />{user.location}</span>}
                  </div>
                  <span className="inline-block mt-2 px-2 py-0.5 bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs rounded-lg">{roleLabel[user.role] || user.role}</span>
                </>
              )}
            </div>

            {!editMode && (
              <button onClick={() => setEditMode(true)} className="text-gray-400 hover:text-white transition-colors">
                <Settings size={20} />
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#30363D]">
            <div className="text-center">
              <div className="text-amber-400 font-bold text-xl">{myListings.length}</div>
              <div className="text-gray-400 text-xs">Annonces</div>
            </div>
            <div className="text-center">
              <div className="text-amber-400 font-bold text-xl">{wishlist.length}</div>
              <div className="text-gray-400 text-xs">Favoris</div>
            </div>
            <div className="text-center">
              <div className="text-green-400 font-bold text-xl">{user.isVerified ? '✓' : '?'}</div>
              <div className="text-gray-400 text-xs">{user.isVerified ? 'Vérifié' : 'Non vérifié'}</div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
            <Link to="/ajouter-annonce" className="flex items-center gap-3 bg-amber-400 text-black p-4 rounded-xl font-semibold hover:bg-amber-300 transition-all">
              <Plus size={20} />
              Nouvelle annonce
            </Link>
          )}
          <Link to="/favoris" className="flex items-center gap-3 bg-[#161B22] border border-[#30363D] text-white p-4 rounded-xl hover:border-amber-400/50 transition-all">
            <Heart size={20} className="text-red-400" />
            Mes favoris
          </Link>
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-3 bg-purple-500/10 border border-purple-500/30 text-purple-400 p-4 rounded-xl hover:bg-purple-500/20 transition-all">
              <ShieldCheck size={20} />
              Admin Panel
            </Link>
          )}
          <button onClick={handleLogout} className="flex items-center gap-3 bg-[#161B22] border border-[#30363D] text-red-400 p-4 rounded-xl hover:border-red-400/50 transition-all">
            <LogOut size={20} />
            Déconnexion
          </button>
        </div>

        {/* Tabs */}
        {['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
          <>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setActiveTab('listings')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'listings' ? 'bg-amber-400 text-black' : 'text-gray-400 hover:text-white'}`}
              >
                Mes annonces ({myListings.length})
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-20 bg-[#161B22] rounded-xl animate-pulse" />)}
              </div>
            ) : myListings.length === 0 ? (
              <div className="text-center py-12 bg-[#161B22] border border-[#30363D] rounded-2xl">
                <Package size={40} className="text-gray-600 mx-auto mb-3" />
                <p className="text-white font-medium">Aucune annonce publiée</p>
                <Link to="/ajouter-annonce" className="inline-block mt-4 bg-amber-400 text-black px-5 py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
                  Créer une annonce
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myListings.map(listing => {
                  const images = Array.isArray(listing.images) ? listing.images : [];
                  const price = new Intl.NumberFormat('fr-FR').format(listing.price);
                  return (
                    <div key={listing.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 flex items-center gap-3">
                      {images[0] ? (
                        <img src={images[0]} alt={listing.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#21262D] flex items-center justify-center shrink-0">
                          <Package size={24} className="text-gray-600" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{listing.title}</p>
                        <p className="text-amber-400 font-semibold text-sm">{price} {listing.currency}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          listing.status === 'ACTIVE' ? 'bg-green-400/10 text-green-400' :
                          listing.status === 'SOLD' ? 'bg-red-400/10 text-red-400' :
                          'bg-gray-400/10 text-gray-400'
                        }`}>
                          {listing.status === 'ACTIVE' ? 'Actif' : listing.status === 'SOLD' ? 'Vendu' : listing.status}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <Link to={`/annonce/${listing.id}`} className="text-xs text-amber-400 hover:text-amber-300 transition-colors">Voir</Link>
                        <button onClick={() => handleDeleteListing(listing.id)} className="text-xs text-red-400 hover:text-red-300 transition-colors">Suppr.</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

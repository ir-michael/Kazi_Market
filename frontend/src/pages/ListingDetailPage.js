import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, MapPin, Package, Truck, MessageCircle, Phone, Flag, CheckCircle, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [contacting, setContacting] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDesc, setReportDesc] = useState('');

  useEffect(() => {
    if (id) loadListing();
  }, [id]);

  const loadListing = async () => {
    setLoading(true);
    try {
      const data = await api.getListing(id);
      setListing(data.listing);
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleContact = async () => {
    if (!user) { navigate('/connexion'); return; }
    if (listing.sellerId === user.id) return;
    setContacting(true);
    try {
      const convs = await api.getConversations();
      const existing = (convs.conversations || []).find(c =>
        c.participants?.some(p => p.id === listing.sellerId)
      );
      if (existing) {
        navigate(`/messages/${existing.id}`);
      } else {
        const resp = await api.createConversation(listing.sellerId, listing.id);
        navigate(`/messages/${resp.conversation.id}`);
      }
    } catch (err) {
      alert('Erreur: ' + err.message);
    } finally {
      setContacting(false);
    }
  };

  const handleReport = async () => {
    if (!user) { navigate('/connexion'); return; }
    try {
      await api.createReport({ title: reportReason, description: reportDesc, reportType: reportReason, listingId: listing.id });
      setShowReport(false);
      alert('Signalement envoyé. Merci !');
    } catch (err) {
      alert('Erreur: ' + err.message);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: listing?.title, url });
    } else {
      navigator.clipboard.writeText(url);
      alert('Lien copié !');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try {
      await api.deleteListing(listing.id);
      navigate('/profil');
    } catch (err) { alert(err.message); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#00abf0] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!listing) return null;

  const images = Array.isArray(listing.images) && listing.images.length > 0 ? listing.images : [];
  const price = new Intl.NumberFormat('fr-FR').format(listing.price);
  const isOwner = user?.id === listing.sellerId;
  const inWishlist = isInWishlist(listing.id);

  const conditions = { NEW: 'Neuf', LIKE_NEW: 'Comme neuf', GOOD: 'Bon état', FAIR: 'Acceptable' };

  return (
    <div className="min-h-screen bg-[#0D1117] pb-32">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={22} />
        </button>
        <h1 className="flex-1 text-white font-semibold text-base truncate">{listing.title}</h1>
        <button onClick={handleShare} className="text-gray-400 hover:text-white transition-colors mr-2">
          <Share2 size={20} />
        </button>
        <button
          onClick={() => inWishlist ? removeFromWishlist(listing.id) : addToWishlist(listing)}
          className="text-gray-400 hover:text-red-400 transition-colors"
          data-testid="detail-wishlist-btn"
        >
          <Heart size={20} className={inWishlist ? 'fill-red-500 text-red-500' : ''} />
        </button>
      </div>

      {/* Image Carousel */}
      {images.length > 0 ? (
        <div className="relative h-72 sm:h-96 bg-[#161B22] overflow-hidden">
          <img src={images[imgIndex]} alt={listing.title} className="w-full h-full object-cover" />
          {images.length > 1 && (
            <>
              <button
                onClick={() => setImgIndex(i => (i - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-black/70"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => setImgIndex(i => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-black/70"
              >
                <ChevronRight size={20} />
              </button>
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setImgIndex(i)} className={`w-2 h-2 rounded-full transition-all ${i === imgIndex ? 'bg-[#00abf0] w-4' : 'bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
          {listing.status === 'SOLD' && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="bg-red-500 text-white px-6 py-3 rounded-xl font-bold text-xl">VENDU</span>
            </div>
          )}
        </div>
      ) : (
        <div className="h-48 bg-[#161B22] flex items-center justify-center">
          <Package size={60} className="text-gray-600" />
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 pt-4">
        {/* Title & Category */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 className="text-white font-bold text-xl leading-tight flex-1">{listing.title}</h2>
          {listing.category && (
            <span className="px-3 py-1 rounded-lg text-xs font-semibold text-white shrink-0" style={{ backgroundColor: listing.category.color || '#F59E0B' }}>
              {listing.category.name}
            </span>
          )}
        </div>

        {/* Price */}
        <div className="bg-[#00abf0]/10 border border-[#00abf0]/30 rounded-2xl px-5 py-3 mb-4 inline-flex items-baseline gap-2">
          <span className="text-[#00abf0] font-bold text-3xl">{price}</span>
          <span className="text-[#00abf0]/70 font-medium">{listing.currency || 'USD'}</span>
        </div>

        {/* Meta info */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <MapPin size={14} className="text-[#00abf0]" />
            {listing.location}
          </div>
          {listing.condition && (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Package size={14} className="text-green-400" />
              {conditions[listing.condition] || listing.condition}
            </div>
          )}
          {(listing.deliveryFee || listing.deliveryCityFee) && (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Truck size={14} className="text-blue-400" />
              Livraison disponible
            </div>
          )}
        </div>

        {/* Description */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4 mb-4">
          <h3 className="text-white font-semibold mb-2">Description</h3>
          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{listing.description}</p>
        </div>

        {/* Delivery fees */}
        {(listing.deliveryCityFee || listing.deliveryOutsideFee) && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 mb-4">
            <h3 className="text-white font-semibold mb-2 flex items-center gap-2"><Truck size={16} className="text-blue-400" /> Frais de livraison</h3>
            <div className="space-y-1 text-sm">
              {listing.deliveryCityFee && <p className="text-gray-300">En ville : <span className="text-[#00abf0] font-semibold">{new Intl.NumberFormat('fr-FR').format(listing.deliveryCityFee)} {listing.currency}</span></p>}
              {listing.deliveryOutsideFee && <p className="text-gray-300">Hors ville : <span className="text-[#00abf0] font-semibold">{new Intl.NumberFormat('fr-FR').format(listing.deliveryOutsideFee)} {listing.currency}</span></p>}
            </div>
          </div>
        )}

        {/* Seller card */}
        {listing.seller && (
          <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4 mb-4">
            <h3 className="text-gray-400 text-xs mb-3 font-medium uppercase tracking-wider">Vendeur</h3>
            <div className="flex items-center gap-3">
              {listing.seller.avatarUrl ? (
                <img src={listing.seller.avatarUrl} alt={listing.seller.name} className="w-12 h-12 rounded-full object-cover border-2 border-[#00abf0]/30" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#00abf0] flex items-center justify-center text-black font-bold text-lg">
                  {listing.seller.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{listing.seller.name}</span>
                  {listing.seller.isVerified && <CheckCircle size={16} className="text-green-400" />}
                </div>
                {listing.seller.location && <p className="text-gray-400 text-xs mt-0.5">{listing.seller.location}</p>}
                {listing.seller.createdAt && (
                  <p className="text-gray-500 text-xs">Membre depuis {new Date(listing.seller.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
                )}
              </div>
              {!isOwner && (
                <Link
                  to={`/vendeur/${listing.sellerId}`}
                  className="px-3 py-2 border border-[#30363D] text-[#00abf0] rounded-xl text-xs font-semibold hover:border-[#00abf0]/50 transition-all"
                >
                  Voir profil
                </Link>
              )}
            </div>
            {!isOwner && listing.seller.phone && (
              <a
                href={`tel:${listing.seller.phone}`}
                className="mt-3 flex items-center gap-2 text-green-400 text-sm font-medium hover:text-green-300 transition-colors"
              >
                <Phone size={16} /> {listing.seller.phone}
              </a>
            )}
          </div>
        )}

        {/* Report link */}
        {!isOwner && user && (
          <button onClick={() => setShowReport(true)} className="text-gray-500 text-sm flex items-center gap-2 hover:text-red-400 transition-colors mb-4">
            <Flag size={14} /> Signaler cette annonce
          </button>
        )}

        {/* Owner actions */}
        {isOwner && (
          <div className="flex gap-3 mb-4">
            <Link
              to={`/modifier-annonce/${listing.id}`}
              className="flex-1 text-center border border-[#00abf0] text-[#00abf0] py-3 rounded-xl font-semibold text-sm hover:bg-[#00abf0]/10 transition-all"
            >
              Modifier
            </Link>
            <button
              onClick={handleDelete}
              className="flex-1 border border-red-500 text-red-400 py-3 rounded-xl font-semibold text-sm hover:bg-red-500/10 transition-all"
            >
              Supprimer
            </button>
          </div>
        )}
      </div>

      {/* Bottom action bar */}
      {!isOwner && listing.status === 'ACTIVE' && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#161B22]/95 backdrop-blur border-t border-[#30363D] px-4 py-4 sm:py-3">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={handleContact}
              disabled={contacting}
              data-testid="contact-seller-btn"
              className="w-full flex items-center justify-center gap-2 bg-[#00abf0] text-black py-4 rounded-2xl font-bold text-base hover:bg-[#00c4ff] transition-all disabled:opacity-50"
            >
              <MessageCircle size={20} />
              {contacting ? 'Connexion...' : 'Contacter le vendeur'}
            </button>
          </div>
        </div>
      )}

      {/* Report modal */}
      {showReport && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-5 w-full max-w-md">
            <h3 className="text-white font-bold mb-3">Signaler l'annonce</h3>
            <select
              value={reportReason}
              onChange={e => setReportReason(e.target.value)}
              className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl mb-3 outline-none focus:border-[#00abf0] text-sm"
            >
              <option value="">Raison du signalement</option>
              <option value="inappropriate">Contenu inapproprié</option>
              <option value="scam">Arnaque ou fraude</option>
              <option value="illegal">Produit illégal</option>
              <option value="fake">Fausse annonce</option>
            </select>
            <textarea
              value={reportDesc}
              onChange={e => setReportDesc(e.target.value)}
              placeholder="Description (optionnel)"
              className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl mb-3 outline-none focus:border-[#00abf0] text-sm resize-none h-20 placeholder-gray-600"
            />
            <div className="flex gap-2">
              <button onClick={handleReport} className="flex-1 bg-red-500 text-white py-2 rounded-xl font-semibold text-sm hover:bg-red-400 transition-all">
                Envoyer
              </button>
              <button onClick={() => setShowReport(false)} className="flex-1 border border-[#30363D] text-gray-400 py-2 rounded-xl text-sm hover:text-white transition-all">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

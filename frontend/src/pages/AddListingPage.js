import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, X, Upload, Loader } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function AddListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', price: '', currency: 'USD',
    categoryId: '', location: '', condition: 'NEW',
    deliveryCityFee: '', deliveryOutsideFee: '', quantity: '1',
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCategories().then(d => setCategories(d.categories || []));
    if (!user || !['SELLER', 'BOTH', 'ADMIN'].includes(user.role)) {
      navigate('/connexion');
    }
  }, [user]);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 5) {
      setError('Maximum 5 photos autorisées'); return;
    }
    setUploadingImages(true);
    try {
      const uploaded = await Promise.all(files.map(f => api.uploadImage(f)));
      setImages(prev => [...prev, ...uploaded.map(r => r.url)]);
    } catch (err) {
      setError('Erreur upload: ' + err.message);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) { setError('Le titre est requis'); return; }
    if (!form.description.trim()) { setError('La description est requise'); return; }
    if (!form.price || Number(form.price) <= 0) { setError('Prix invalide'); return; }
    if (!form.categoryId) { setError('Choisissez une catégorie'); return; }
    if (!form.location.trim()) { setError('La localisation est requise'); return; }
    if (images.length === 0) { setError('Ajoutez au moins une photo'); return; }

    setLoading(true);
    try {
      await api.createListing({
        ...form,
        price: Number(form.price),
        quantity: Number(form.quantity) || 1,
        deliveryCityFee: form.deliveryCityFee ? Number(form.deliveryCityFee) : undefined,
        deliveryOutsideFee: form.deliveryOutsideFee ? Number(form.deliveryOutsideFee) : undefined,
        images,
      });
      navigate('/profil');
    } catch (err) {
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold text-lg">Publier une annonce</h1>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Images */}
          <div>
            <label className="block text-white font-semibold mb-2">Photos * <span className="text-gray-400 font-normal text-sm">({images.length}/5)</span></label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
              {images.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 bg-red-500 rounded-full p-0.5 hover:bg-red-400 transition-colors"
                  >
                    <X size={12} className="text-white" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <label className="aspect-square rounded-xl bg-[#161B22] border-2 border-dashed border-[#30363D] flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 transition-all">
                  {uploadingImages ? <Loader size={24} className="text-amber-400 animate-spin" /> : <ImageIcon size={24} className="text-gray-500" />}
                  <span className="text-xs text-gray-500 mt-1">{uploadingImages ? 'Upload...' : 'Ajouter'}</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploadingImages} />
                </label>
              )}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Titre *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => update('title', e.target.value)}
              placeholder="Ex: iPhone 14 Pro 128Go - Neuf"
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
              data-testid="listing-title"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Catégorie *</label>
            <select
              value={form.categoryId}
              onChange={e => update('categoryId', e.target.value)}
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all"
              data-testid="listing-category"
            >
              <option value="">-- Choisissez une catégorie --</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Price & Currency */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Prix *</label>
              <input
                type="number"
                value={form.price}
                onChange={e => update('price', e.target.value)}
                placeholder="Ex: 500"
                min="0"
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                data-testid="listing-price"
              />
            </div>
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Devise</label>
              <select
                value={form.currency}
                onChange={e => update('currency', e.target.value)}
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all"
              >
                <option value="USD">USD ($)</option>
                <option value="CDF">CDF (FC)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Localisation *</label>
            <input
              type="text"
              value={form.location}
              onChange={e => update('location', e.target.value)}
              placeholder="Ex: Kinshasa, Goma, Lubumbashi..."
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
            />
          </div>

          {/* Condition */}
          <div>
            <label className="block text-gray-300 text-sm mb-2 font-medium">État du produit</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { value: 'NEW', label: 'Neuf' },
                { value: 'LIKE_NEW', label: 'Comme neuf' },
                { value: 'GOOD', label: 'Bon état' },
                { value: 'FAIR', label: 'Acceptable' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('condition', opt.value)}
                  className={`py-2 rounded-xl border text-sm font-medium transition-all ${form.condition === opt.value ? 'border-amber-400 bg-amber-400/10 text-amber-400' : 'border-[#30363D] text-gray-400 hover:border-gray-500'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Description *</label>
            <textarea
              value={form.description}
              onChange={e => update('description', e.target.value)}
              placeholder="Décrivez votre produit/service en détail..."
              rows={5}
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600 resize-none"
              data-testid="listing-description"
            />
          </div>

          {/* Delivery fees */}
          <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
            <h3 className="text-white font-semibold mb-3">Frais de livraison (optionnel)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-400 text-xs mb-1">En ville</label>
                <input
                  type="number"
                  value={form.deliveryCityFee}
                  onChange={e => update('deliveryCityFee', e.target.value)}
                  placeholder="Ex: 5000"
                  min="0"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm placeholder-gray-600"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1">Hors ville</label>
                <input
                  type="number"
                  value={form.deliveryOutsideFee}
                  onChange={e => update('deliveryOutsideFee', e.target.value)}
                  placeholder="Ex: 15000"
                  min="0"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-amber-400 text-sm placeholder-gray-600"
                />
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Quantité disponible</label>
            <input
              type="number"
              value={form.quantity}
              onChange={e => update('quantity', e.target.value)}
              min="1"
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || uploadingImages}
            data-testid="submit-listing"
            className="w-full bg-amber-400 text-black py-4 rounded-2xl font-bold text-base hover:bg-amber-300 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <><Loader size={20} className="animate-spin" /> Publication...</> : 'Publier l\'annonce'}
          </button>
        </form>

        <div className="h-8" />
      </div>
    </div>
  );
}

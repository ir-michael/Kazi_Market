import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Image as ImageIcon, X, Video, Loader, ChevronDown, ToggleLeft, ToggleRight } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { getSchemaForCategory } from '../lib/categoryFields';

const P = '#00abf0';

function Toggle({ value, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!value)}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${value ? 'border-[#00abf0] bg-[#00abf0]/10 text-[#00abf0]' : 'border-[#30363D] text-gray-400'}`}>
      {value ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
      {value ? 'Oui' : 'Non'}
    </button>
  );
}

function ExtraField({ field, value, onChange }) {
  if (field.type === 'toggle') {
    return (
      <div className="flex items-center justify-between bg-[#161B22] border border-[#30363D] rounded-xl px-4 py-3">
        <span className="text-gray-300 text-sm font-medium">{field.label}</span>
        <Toggle value={!!value} onChange={onChange} />
      </div>
    );
  }
  if (field.type === 'select') {
    return (
      <div>
        <label className="block text-gray-300 text-sm mb-1 font-medium">{field.label}</label>
        <select value={value || ''} onChange={e => onChange(e.target.value)}
          className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all">
          <option value="">-- Choisir --</option>
          {(field.options || []).map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }
  return (
    <div>
      <label className="block text-gray-300 text-sm mb-1 font-medium">{field.label}</label>
      <input type={field.type === 'number' ? 'number' : 'text'} value={value || ''} onChange={e => onChange(e.target.value)}
        placeholder={field.placeholder || ''} min={field.type === 'number' ? '0' : undefined}
        className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600" />
    </div>
  );
}

export default function AddListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [schema, setSchema] = useState({ extraFields: [] });
  const [form, setForm] = useState({
    title: '', description: '', price: '', currency: 'USD',
    categoryId: '', location: '', condition: 'NEW',
    deliveryCityFee: '', deliveryOutsideFee: '', quantity: '1',
  });
  const [extras, setExtras] = useState({});
  const [images, setImages] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCategories().then(d => setCategories(d.categories || []));
    if (!user || !['SELLER', 'BOTH', 'ADMIN'].includes(user.role)) navigate('/connexion');
  }, [user]);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const updateExtra = (k, v) => setExtras(p => ({ ...p, [k]: v }));

  const handleCategoryChange = (catId) => {
    update('categoryId', catId);
    const cat = categories.find(c => c.id === catId);
    if (cat) setSchema(getSchemaForCategory(cat.slug));
    else setSchema({ extraFields: [] });
    setExtras({});
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 8) { setError('Maximum 8 photos'); return; }
    setUploadingImages(true);
    try {
      const uploaded = await Promise.all(files.map(f => api.uploadImage(f)));
      setImages(prev => [...prev, ...uploaded.map(r => r.url)]);
    } catch (err) { setError('Erreur upload: ' + err.message); }
    finally { setUploadingImages(false); }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { setError('Vidéo trop grande (max 50MB)'); return; }
    setUploadingVideo(true);
    try {
      const result = await api.uploadImage(file);
      setVideoUrl(result.url);
    } catch (err) { setError('Erreur upload vidéo: ' + err.message); }
    finally { setUploadingVideo(false); }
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
        videoUrl: videoUrl || undefined,
        extras: Object.keys(extras).length > 0 ? extras : undefined,
      });
      navigate('/profil');
    } catch (err) {
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const selectedCat = categories.find(c => c.id === form.categoryId);

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white transition-colors"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold text-lg">Publier une annonce</h1>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ── PHOTOS ── */}
          <div>
            <label className="block text-white font-semibold mb-2">
              Photos * <span className="text-gray-400 font-normal text-sm">({images.length}/8)</span>
            </label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {images.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 bg-black/70 rounded-full p-0.5 hover:bg-red-500 transition-colors">
                    <X size={12} className="text-white" />
                  </button>
                  {i === 0 && <span className="absolute bottom-1 left-1 bg-[#00abf0] text-white text-xs px-1.5 rounded">Principale</span>}
                </div>
              ))}
              {images.length < 8 && (
                <div className="grid grid-rows-2 gap-1 aspect-square">
                  <label className="flex flex-col items-center justify-center bg-[#161B22] border-2 border-dashed border-[#30363D] rounded-xl cursor-pointer hover:border-[#00abf0] transition-all h-full">
                    {uploadingImages ? <Loader size={18} className="text-[#00abf0] animate-spin" /> : <ImageIcon size={18} className="text-gray-400" />}
                    <span className="text-xs text-gray-500 mt-0.5">Galerie</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploadingImages} />
                  </label>
                  <label className="flex flex-col items-center justify-center bg-[#161B22] border-2 border-dashed border-[#30363D] rounded-xl cursor-pointer hover:border-[#00abf0] transition-all h-full">
                    <Camera size={18} className="text-gray-400" />
                    <span className="text-xs text-gray-500 mt-0.5">Caméra</span>
                    <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} disabled={uploadingImages} />
                  </label>
                </div>
              )}
            </div>
            <p className="text-gray-500 text-xs">La 1ère photo sera la photo principale de l'annonce</p>
          </div>

          {/* ── VIDÉO OPTIONNELLE ── */}
          <div>
            <label className="block text-gray-300 text-sm mb-2 font-medium">
              Vidéo de présentation <span className="text-gray-500 font-normal">(optionnel, max 50MB)</span>
            </label>
            {videoUrl ? (
              <div className="relative bg-[#161B22] border border-[#30363D] rounded-xl p-3 flex items-center gap-3">
                <Video size={24} className="text-[#00abf0] shrink-0" />
                <span className="text-white text-sm flex-1 truncate">Vidéo ajoutée</span>
                <button type="button" onClick={() => setVideoUrl('')} className="text-red-400 hover:text-red-300 transition-colors"><X size={18} /></button>
              </div>
            ) : (
              <label className="flex items-center gap-3 bg-[#161B22] border-2 border-dashed border-[#30363D] rounded-xl px-4 py-3 cursor-pointer hover:border-[#00abf0] transition-all">
                {uploadingVideo ? <Loader size={20} className="text-[#00abf0] animate-spin" /> : <Video size={20} className="text-gray-400" />}
                <span className="text-sm text-gray-400">{uploadingVideo ? 'Upload en cours...' : 'Ajouter une vidéo depuis la galerie'}</span>
                <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} disabled={uploadingVideo} />
              </label>
            )}
          </div>

          {/* ── CATÉGORIE ── */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Catégorie *</label>
            <div className="relative">
              <select value={form.categoryId} onChange={e => handleCategoryChange(e.target.value)}
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all appearance-none" data-testid="listing-category">
                <option value="">-- Choisissez une catégorie --</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* ── TITRE ── */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Titre *</label>
            <input type="text" value={form.title} onChange={e => update('title', e.target.value)}
              placeholder={selectedCat ? `Ex: ${selectedCat.name} à vendre...` : 'Titre de votre annonce'}
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600" data-testid="listing-title" />
          </div>

          {/* ── PRIX & DEVISE ── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">{schema.priceLabel || 'Prix'} *</label>
              <input type="number" value={form.price} onChange={e => update('price', e.target.value)}
                placeholder="0" min="0"
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600" data-testid="listing-price" />
            </div>
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Devise</label>
              <select value={form.currency} onChange={e => update('currency', e.target.value)}
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all">
                <option value="USD">USD ($)</option>
                <option value="CDF">CDF (FC)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          {/* ── LOCALISATION ── */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Localisation *</label>
            <input type="text" value={form.location} onChange={e => update('location', e.target.value)}
              placeholder="Ex: Kinshasa - Gombe, Lubumbashi - Kampemba..."
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600" />
          </div>

          {/* ── CHAMPS DYNAMIQUES SELON CATÉGORIE ── */}
          {schema.extraFields?.length > 0 && (
            <div className="bg-[#161B22] border border-[#00abf0]/20 rounded-2xl p-4 space-y-4">
              <h3 className="text-[#00abf0] font-semibold text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00abf0]" />
                Informations spécifiques — {selectedCat?.name}
              </h3>
              {schema.extraFields.map(field => (
                <ExtraField key={field.key} field={field} value={extras[field.key]} onChange={v => updateExtra(field.key, v)} />
              ))}
            </div>
          )}

          {/* ── ÉTAT DU PRODUIT ── */}
          {!schema.hideCondition && (
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-medium">État</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[{ value: 'NEW', label: 'Neuf' }, { value: 'LIKE_NEW', label: 'Comme neuf' }, { value: 'GOOD', label: 'Bon état' }, { value: 'FAIR', label: 'Acceptable' }].map(opt => (
                  <button key={opt.value} type="button" onClick={() => update('condition', opt.value)}
                    className={`py-2 rounded-xl border text-sm font-medium transition-all ${form.condition === opt.value ? 'border-[#00abf0] bg-[#00abf0]/10 text-[#00abf0]' : 'border-[#30363D] text-gray-400 hover:border-gray-500'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── DESCRIPTION ── */}
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-medium">Description *</label>
            <textarea value={form.description} onChange={e => update('description', e.target.value)}
              placeholder="Décrivez votre annonce en détail..."
              rows={5}
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600 resize-none"
              data-testid="listing-description" />
          </div>

          {/* ── QUANTITÉ ── */}
          {!schema.hideQuantity && (
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Quantité disponible</label>
              <input type="number" value={form.quantity} onChange={e => update('quantity', e.target.value)}
                min="1" className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all" />
            </div>
          )}

          {/* ── LIVRAISON ── */}
          {!schema.hideDelivery && (
            <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
              <h3 className="text-white font-semibold mb-3 text-sm">Frais de livraison (optionnel)</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 text-xs mb-1">En ville</label>
                  <input type="number" value={form.deliveryCityFee} onChange={e => update('deliveryCityFee', e.target.value)}
                    placeholder="Ex: 5000" min="0"
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-[#00abf0] text-sm placeholder-gray-600" />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs mb-1">Hors ville</label>
                  <input type="number" value={form.deliveryOutsideFee} onChange={e => update('deliveryOutsideFee', e.target.value)}
                    placeholder="Ex: 15000" min="0"
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white px-3 py-2 rounded-xl outline-none focus:border-[#00abf0] text-sm placeholder-gray-600" />
                </div>
              </div>
            </div>
          )}

          {/* ── SUBMIT ── */}
          <button type="submit" disabled={loading || uploadingImages || uploadingVideo} data-testid="submit-listing"
            className="w-full py-4 rounded-2xl font-bold text-base text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: loading ? '#0090cc' : '#00abf0' }}>
            {loading ? <><Loader size={20} className="animate-spin" /> Publication en cours...</> : 'Publier l\'annonce'}
          </button>
        </form>
        <div className="h-8" />
      </div>
    </div>
  );
}

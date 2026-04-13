import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Plus, Heart, Package, CheckCircle, Phone, MapPin, ShieldCheck, ChevronRight, Camera, Lock, Bell, Globe, FileText, HelpCircle, History, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';

const MENU_SECTIONS = [
  {
    title: 'Compte',
    items: [
      { id: 'edit-profile', icon: User, label: 'Modifier le profil', desc: 'Nom, photo, numéro, email' },
      { id: 'change-password', icon: Lock, label: 'Mot de passe', desc: 'Changer votre mot de passe' },
    ],
  },
  {
    title: 'Préférences',
    items: [
      { id: 'settings', icon: Settings, label: 'Paramètres', desc: 'Thème, langue, notifications' },
      { id: 'history', icon: History, label: 'Historique', desc: 'Vos activités récentes' },
    ],
  },
  {
    title: 'Aide',
    items: [
      { id: 'terms', icon: FileText, label: 'Conditions d\'utilisation', desc: 'CGU et politique de confidentialité' },
      { id: 'help', icon: HelpCircle, label: 'Aide & Support', desc: 'Contacter notre équipe' },
    ],
  },
];

const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'sw', label: 'Kiswahili', flag: '🌍' },
];

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activePanel, setActivePanel] = useState(null);
  const [saving, setSaving] = useState(false);

  // Edit profile form
  const [editForm, setEditForm] = useState({ name: '', phone: '', location: '', email: '' });
  // Change password form
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  // Settings
  const [language, setLanguage] = useState(() => localStorage.getItem('kazi_lang') || 'fr');
  const [notifs, setNotifs] = useState(() => localStorage.getItem('kazi_notifs') !== 'false');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/connexion'); return; }
    setEditForm({ name: user.name || '', phone: user.phone || '', location: user.location || '', email: user.email || '' });
    loadMyListings();
  }, [user]);

  const loadMyListings = async () => {
    setLoading(true);
    try { const d = await api.getMyListings(); setMyListings(d.listings || []); }
    catch {} finally { setLoading(false); }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ name: editForm.name, phone: editForm.phone, location: editForm.location });
      await refreshUser();
      setActivePanel(null);
    } catch (err) { alert(err.message); } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (pwForm.newPw !== pwForm.confirm) { alert('Les mots de passe ne correspondent pas'); return; }
    if (pwForm.newPw.length < 6) { alert('Le mot de passe doit contenir au moins 6 caractères'); return; }
    setSaving(true);
    try {
      await api.changePassword(pwForm.current, pwForm.newPw);
      alert('Mot de passe changé avec succès !');
      setPwForm({ current: '', newPw: '', confirm: '' });
      setActivePanel(null);
    } catch (err) { alert(err.message); } finally { setSaving(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const result = await api.uploadImage(file);
      await api.updateProfile({ avatar: result.url });
      await refreshUser();
    } catch (err) { alert(err.message); } finally { setUploadingAvatar(false); }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Supprimer ?')) return;
    try { await api.deleteListing(id); setMyListings(prev => prev.filter(l => l.id !== id)); }
    catch (err) { alert(err.message); }
  };

  const handleLogout = () => { logout(); navigate('/'); };
  const roleLabel = { BUYER: 'Acheteur', SELLER: 'Vendeur', BOTH: 'Acheteur & Vendeur', ADMIN: 'Administrateur' };
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  if (!user) return null;

  // ── PANEL EDIT PROFILE ──
  if (activePanel === 'edit-profile') return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold">Modifier le profil</h1>
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3 mb-4">
          <div className="relative">
            {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-24 h-24 rounded-full object-cover border-2 border-[#00abf0]/30" />
              : <div className="w-24 h-24 rounded-full flex items-center justify-center text-white font-bold text-2xl" style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>{initials}</div>}
            <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#00abf0] flex items-center justify-center cursor-pointer hover:bg-[#00c4ff] transition-all">
              {uploadingAvatar ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Camera size={14} className="text-white" />}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
          <p className="text-gray-400 text-xs">Toucher pour changer la photo</p>
        </div>
        {[
          { key: 'name', label: 'Nom complet', type: 'text', placeholder: 'Votre nom' },
          { key: 'phone', label: 'Téléphone', type: 'tel', placeholder: '+243 812 345 678' },
          { key: 'location', label: 'Ville / Province', type: 'text', placeholder: 'Kinshasa, Goma...' },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-gray-300 text-sm mb-1 font-medium">{f.label}</label>
            <input type={f.type} value={editForm[f.key]} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-[#00abf0] transition-all placeholder-gray-600" />
          </div>
        ))}
        <button onClick={handleSaveProfile} disabled={saving}
          className="w-full py-3 rounded-xl font-bold text-white transition-all disabled:opacity-50"
          style={{ background: '#00abf0' }}>
          {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </div>
    </div>
  );

  // ── PANEL CHANGE PASSWORD ──
  if (activePanel === 'change-password') return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold">Changer le mot de passe</h1>
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {[
          { key: 'current', label: 'Mot de passe actuel' },
          { key: 'newPw', label: 'Nouveau mot de passe' },
          { key: 'confirm', label: 'Confirmer le nouveau mot de passe' },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-gray-300 text-sm mb-1 font-medium">{f.label}</label>
            <div className="relative">
              <input type={showPw[f.key] ? 'text' : 'password'} value={pwForm[f.key]}
                onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                className="w-full bg-[#161B22] border border-[#30363D] text-white px-4 py-3 pr-12 rounded-xl outline-none focus:border-[#00abf0] transition-all"
                placeholder="••••••••" minLength={6} />
              <button type="button" onClick={() => setShowPw(p => ({ ...p, [f.key]: !p[f.key] }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                {showPw[f.key] ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        ))}
        <button onClick={handleChangePassword} disabled={saving || !pwForm.current || !pwForm.newPw || !pwForm.confirm}
          className="w-full py-3 rounded-xl font-bold text-white transition-all disabled:opacity-50"
          style={{ background: '#00abf0' }}>
          {saving ? 'Changement...' : 'Changer le mot de passe'}
        </button>
      </div>
    </div>
  );

  // ── PANEL SETTINGS ──
  if (activePanel === 'settings') return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold">Paramètres</h1>
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Globe size={16} style={{ color: '#00abf0' }} /> Langue</h3>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map(l => (
              <button key={l.code} onClick={() => { setLanguage(l.code); localStorage.setItem('kazi_lang', l.code); }}
                className={`p-3 rounded-xl border text-center transition-all ${language === l.code ? 'border-[#00abf0] bg-[#00abf0]/10' : 'border-[#30363D] hover:border-gray-500'}`}>
                <div className="text-2xl mb-1">{l.flag}</div>
                <div className={`text-xs font-semibold ${language === l.code ? 'text-[#00abf0]' : 'text-gray-300'}`}>{l.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Bell size={16} style={{ color: '#00abf0' }} /> Notifications</h3>
          <div className="flex items-center justify-between">
            <span className="text-gray-300 text-sm">Activer les notifications</span>
            <button onClick={() => { setNotifs(!notifs); localStorage.setItem('kazi_notifs', !notifs); }}
              className={`w-12 h-6 rounded-full transition-all relative ${notifs ? 'bg-[#00abf0]' : 'bg-[#30363D]'}`}>
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${notifs ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── PANEL TERMS ──
  if (activePanel === 'terms') return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold">Conditions d'utilisation</h1>
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4 text-gray-300 text-sm leading-relaxed">
        <h2 className="text-white font-bold text-lg">Kazi Market — CGU</h2>
        <p>En utilisant Kazi Market, vous acceptez les présentes conditions. La plateforme est destinée aux utilisateurs résidant en République Démocratique du Congo et à la diaspora congolaise.</p>
        <h3 className="text-white font-semibold">1. Utilisation de la plateforme</h3>
        <p>Il est interdit de publier des annonces frauduleuses, des produits illicites ou du contenu offensant. Tout utilisateur en infraction sera banni.</p>
        <h3 className="text-white font-semibold">2. Responsabilité</h3>
        <p>Kazi Market est une plateforme de mise en relation. Nous ne sommes pas responsables des transactions entre utilisateurs.</p>
        <h3 className="text-white font-semibold">3. Données personnelles</h3>
        <p>Vos données sont stockées de manière sécurisée et ne sont pas partagées avec des tiers sans votre consentement.</p>
        <h3 className="text-white font-semibold">4. Contact</h3>
        <p>Pour toute question : support@kazimarket.com</p>
      </div>
    </div>
  );

  // ── PANEL HELP ──
  if (activePanel === 'help') return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="sticky top-0 z-40 bg-[#0D1117]/95 backdrop-blur border-b border-[#30363D] px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><ArrowLeft size={22} /></button>
        <h1 className="text-white font-bold">Aide & Support</h1>
      </div>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-3">
        {[
          { q: 'Comment publier une annonce ?', a: 'Allez sur "Publier" depuis la barre de navigation, remplissez le formulaire et ajoutez vos photos.' },
          { q: 'Comment contacter un vendeur ?', a: 'Sur la page de l\'annonce, cliquez sur "Contacter le vendeur" pour démarrer une conversation.' },
          { q: 'Comment devenir vendeur ?', a: 'Lors de l\'inscription, choisissez le rôle "Vendeur" ou "Les deux". Vous pouvez aussi le modifier dans votre profil.' },
          { q: 'Mon annonce a été refusée, pourquoi ?', a: 'Un administrateur l\'a peut-être retirée pour non-conformité aux CGU. Contactez le support.' },
          { q: 'Contact support', a: 'Email: support@kazimarket.com | Tél: +243 812 000 000' },
        ].map((faq, i) => (
          <div key={i} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
            <p className="text-white font-semibold text-sm mb-2">{faq.q}</p>
            <p className="text-gray-400 text-sm">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );

  // ── MAIN PROFILE ──
  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-2xl mx-auto px-4 pt-6">

        {/* Profile Card */}
        <div className="rounded-2xl p-5 mb-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #161B22, #0D1117)', border: '1px solid #30363D' }}>
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #00abf0 0%, transparent 60%)' }} />
          <div className="flex items-start gap-4 relative">
            <div className="relative shrink-0">
              {user.avatarUrl
                ? <img src={user.avatarUrl} alt="" className="w-20 h-20 rounded-2xl object-cover" style={{ border: '2px solid rgba(0,171,240,0.3)' }} />
                : <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-2xl" style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>{initials}</div>}
              {user.isVerified && <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-0.5"><CheckCircle size={14} className="text-white fill-white" /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-white font-bold text-lg truncate">{user.name}</h2>
                {user.role === 'ADMIN' && <ShieldCheck size={16} className="text-purple-400 shrink-0" />}
              </div>
              <p className="text-gray-400 text-sm truncate">{user.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {user.phone && <span className="flex items-center gap-1 text-xs text-gray-400"><Phone size={11} />{user.phone}</span>}
                {user.location && <span className="flex items-center gap-1 text-xs text-gray-400"><MapPin size={11} />{user.location}</span>}
              </div>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-lg text-xs font-semibold"
                style={{ background: 'rgba(0,171,240,0.1)', border: '1px solid rgba(0,171,240,0.3)', color: '#00abf0' }}>
                {roleLabel[user.role] || user.role}
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4" style={{ borderTop: '1px solid #30363D' }}>
            {[
              { label: 'Annonces', value: myListings.length, color: '#00abf0' },
              { label: 'Favoris', value: wishlist.length, color: '#f43f5e' },
              { label: user.isVerified ? 'Vérifié' : 'Non vérifié', value: user.isVerified ? '✓' : '!', color: user.isVerified ? '#22c55e' : '#f59e0b' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-gray-400 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
            <Link to="/ajouter-annonce" className="flex items-center gap-3 p-4 rounded-xl font-semibold text-sm text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
              <Plus size={20} /> Nouvelle annonce
            </Link>
          )}
          <Link to="/favoris" className="flex items-center gap-3 bg-[#161B22] border border-[#30363D] text-white p-4 rounded-xl hover:border-[#00abf0]/50 transition-all text-sm">
            <Heart size={20} className="text-red-400" /> Mes favoris
          </Link>
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-3 bg-purple-500/10 border border-purple-500/30 text-purple-400 p-4 rounded-xl text-sm hover:bg-purple-500/20 transition-all">
              <ShieldCheck size={20} /> Admin Panel
            </Link>
          )}
        </div>

        {/* Menu Sections */}
        <div className="space-y-3 mb-4">
          {MENU_SECTIONS.map(section => (
            <div key={section.title} className="bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden">
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-4 pt-3 pb-1">{section.title}</p>
              {section.items.map((item, idx) => (
                <button key={item.id} onClick={() => setActivePanel(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[#21262D] transition-all text-left ${idx < section.items.length - 1 ? 'border-b border-[#30363D]' : ''}`}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(0,171,240,0.1)' }}>
                    <item.icon size={18} style={{ color: '#00abf0' }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{item.label}</p>
                    <p className="text-gray-500 text-xs">{item.desc}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-500" />
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl hover:bg-red-500/20 transition-all mb-4">
          <LogOut size={20} /> Déconnexion
        </button>

        {/* My Listings */}
        {['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-bold">Mes annonces ({myListings.length})</h3>
              {myListings.length > 0 && <Link to="/ajouter-annonce" className="text-sm font-semibold" style={{ color: '#00abf0' }}>+ Ajouter</Link>}
            </div>
            {loading ? (
              <div className="space-y-2">{[1, 2].map(i => <div key={i} className="h-20 bg-[#161B22] rounded-xl animate-pulse" />)}</div>
            ) : myListings.length === 0 ? (
              <div className="text-center py-10 bg-[#161B22] border border-[#30363D] rounded-2xl">
                <Package size={36} className="text-gray-600 mx-auto mb-2" />
                <p className="text-white font-medium text-sm">Aucune annonce publiée</p>
                <Link to="/ajouter-annonce" className="inline-block mt-3 px-5 py-2 rounded-xl font-semibold text-sm text-white" style={{ background: '#00abf0' }}>
                  Créer une annonce
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {myListings.map(listing => {
                  const imgs = Array.isArray(listing.images) ? listing.images : [];
                  const price = new Intl.NumberFormat('fr-FR').format(listing.price);
                  return (
                    <div key={listing.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-3 flex items-center gap-3">
                      {imgs[0] ? <img src={imgs[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                        : <div className="w-14 h-14 rounded-xl bg-[#21262D] flex items-center justify-center shrink-0"><Package size={20} className="text-gray-600" /></div>}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{listing.title}</p>
                        <p className="font-semibold text-sm" style={{ color: '#00abf0' }}>{price} {listing.currency}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${listing.status === 'ACTIVE' ? 'bg-green-400/10 text-green-400' : listing.status === 'SOLD' ? 'bg-red-400/10 text-red-400' : 'bg-gray-400/10 text-gray-400'}`}>
                          {listing.status === 'ACTIVE' ? 'Actif' : listing.status === 'SOLD' ? 'Vendu' : listing.status}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <Link to={`/annonce/${listing.id}`} className="text-xs font-medium" style={{ color: '#00abf0' }}>Voir</Link>
                        <button onClick={() => handleDeleteListing(listing.id)} className="text-xs text-red-400 hover:text-red-300">Suppr.</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="h-24" />
      </div>
    </div>
  );
}

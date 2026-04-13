import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Lock, Phone, MapPin, Camera, CheckSquare, Square, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../lib/api';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isRegister = new URLSearchParams(location.search).get('mode') === 'register';

  const [mode, setMode] = useState(isRegister ? 'register' : 'login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', location: '', role: 'BUYER', avatarUrl: '',
  });

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const token = localStorage.getItem('kazi_token');
      if (!token) {
        const reader = new FileReader();
        reader.onload = () => update('avatarUrl', reader.result);
        reader.readAsDataURL(file);
        setUploadingAvatar(false);
        return;
      }
      const result = await api.uploadImage(file);
      update('avatarUrl', result.url);
    } catch {} finally { setUploadingAvatar(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!form.name.trim()) { setError('Le nom est requis'); return; }
      if (form.password !== form.confirmPassword) { setError('Les mots de passe ne correspondent pas'); return; }
      if (form.password.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères'); return; }
      if (!acceptTerms) { setError('Vous devez accepter les conditions d\'utilisation'); return; }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, location: form.location, role: form.role, avatarUrl: form.avatarUrl || undefined });
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Une erreur est survenue');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center px-4 py-8">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5" style={{ background: '#00abf0', filter: 'blur(80px)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full opacity-5" style={{ background: '#00abf0', filter: 'blur(80px)', transform: 'translate(-30%, 30%)' }} />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4" style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
            <span className="text-white font-black text-2xl">K</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Kazi <span style={{ color: '#00abf0' }}>Market</span></h1>
          <p className="text-gray-400 mt-1 text-sm">Marketplace de la RDC</p>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-6">
          {/* Toggle */}
          <div className="flex bg-[#0D1117] rounded-xl p-1 mb-5">
            <button onClick={() => { setMode('login'); setError(''); }}
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{ background: mode === 'login' ? '#00abf0' : 'transparent', color: mode === 'login' ? 'white' : '#6b7280' }}>
              Se connecter
            </button>
            <button onClick={() => { setMode('register'); setError(''); }}
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{ background: mode === 'register' ? '#00abf0' : 'transparent', color: mode === 'register' ? 'white' : '#6b7280' }}>
              Créer un compte
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Avatar upload (register only) */}
            {mode === 'register' && (
              <div className="flex flex-col items-center gap-2 mb-2">
                <div className="relative">
                  {form.avatarUrl
                    ? <img src={form.avatarUrl} alt="" className="w-20 h-20 rounded-full object-cover" style={{ border: '2px solid #00abf0' }} />
                    : <div className="w-20 h-20 rounded-full bg-[#21262D] flex items-center justify-center" style={{ border: '2px dashed #30363D' }}>
                        <User size={28} className="text-gray-500" />
                      </div>}
                  <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer" style={{ background: '#00abf0' }}>
                    {uploadingAvatar ? <Loader size={12} className="text-white animate-spin" /> : <Camera size={12} className="text-white" />}
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  </label>
                </div>
                <p className="text-gray-500 text-xs">Photo de profil (optionnel)</p>
              </div>
            )}

            {/* Name (register) */}
            {mode === 'register' && (
              <div>
                <label className="block text-gray-300 text-sm mb-1 font-medium">Nom complet *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input type="text" value={form.name} onChange={e => update('name', e.target.value)}
                    placeholder="Jean-Pierre Kabila"
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none transition-all placeholder-gray-600"
                    style={{ '--tw-ring-color': '#00abf0' }}
                    onFocus={e => e.target.style.borderColor = '#00abf0'}
                    onBlur={e => e.target.style.borderColor = '#30363D'}
                    required data-testid="register-name" />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  placeholder="exemple@email.com"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none placeholder-gray-600 transition-all"
                  onFocus={e => e.target.style.borderColor = '#00abf0'}
                  onBlur={e => e.target.style.borderColor = '#30363D'}
                  required data-testid="login-email" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Mot de passe *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)}
                  placeholder="••••••••" minLength={6}
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-12 py-3 rounded-xl outline-none placeholder-gray-600 transition-all"
                  onFocus={e => e.target.style.borderColor = '#00abf0'}
                  onBlur={e => e.target.style.borderColor = '#30363D'}
                  required data-testid="login-password" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm password (register) */}
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-gray-300 text-sm mb-1 font-medium">Confirmer le mot de passe *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input type={showConfirm ? 'text' : 'password'} value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)}
                      placeholder="••••••••" minLength={6}
                      className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-12 py-3 rounded-xl outline-none placeholder-gray-600 transition-all"
                      onFocus={e => e.target.style.borderColor = '#00abf0'}
                      onBlur={e => e.target.style.borderColor = '#30363D'}
                      required />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-1 font-medium">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)}
                      placeholder="+243 812 345 678"
                      className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none placeholder-gray-600 transition-all"
                      onFocus={e => e.target.style.borderColor = '#00abf0'}
                      onBlur={e => e.target.style.borderColor = '#30363D'} />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-1 font-medium">Ville / Province</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input type="text" value={form.location} onChange={e => update('location', e.target.value)}
                      placeholder="Kinshasa, Goma, Lubumbashi..."
                      className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none placeholder-gray-600 transition-all"
                      onFocus={e => e.target.style.borderColor = '#00abf0'}
                      onBlur={e => e.target.style.borderColor = '#30363D'} />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-medium">Je suis un(e)... *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[{ v: 'BUYER', l: 'Acheteur', d: 'Je cherche' }, { v: 'SELLER', l: 'Vendeur', d: 'Je vends' }, { v: 'BOTH', l: 'Les deux', d: 'Vendre & acheter' }].map(opt => (
                      <button key={opt.v} type="button" onClick={() => update('role', opt.v)}
                        className="p-2.5 rounded-xl border text-center transition-all"
                        style={{ borderColor: form.role === opt.v ? '#00abf0' : '#30363D', background: form.role === opt.v ? 'rgba(0,171,240,0.1)' : 'transparent' }}>
                        <div className="text-sm font-semibold" style={{ color: form.role === opt.v ? '#00abf0' : 'white' }}>{opt.l}</div>
                        <div className="text-xs text-gray-400 mt-0.5 leading-tight">{opt.d}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accept Terms */}
                <button type="button" onClick={() => setAcceptTerms(!acceptTerms)}
                  className="flex items-start gap-3 w-full text-left">
                  <div className="mt-0.5 shrink-0" style={{ color: acceptTerms ? '#00abf0' : '#6b7280' }}>
                    {acceptTerms ? <CheckSquare size={18} /> : <Square size={18} />}
                  </div>
                  <span className="text-sm text-gray-400">
                    J'accepte les{' '}
                    <span style={{ color: '#00abf0' }}>Conditions d'utilisation</span>
                    {' '}et la{' '}
                    <span style={{ color: '#00abf0' }}>Politique de confidentialité</span>
                    {' '}de Kazi Market
                  </span>
                </button>
              </>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} data-testid="auth-submit"
              className="w-full py-3 rounded-xl font-bold text-white text-base transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              style={{ background: loading ? '#0090cc' : '#00abf0' }}>
              {loading ? <><Loader size={18} className="animate-spin" /> Chargement...</> : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="text-gray-400 text-sm">{mode === 'login' ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}</span>
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-sm font-semibold hover:opacity-80 transition-opacity" style={{ color: '#00abf0' }}>
              {mode === 'login' ? "S'inscrire" : 'Se connecter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

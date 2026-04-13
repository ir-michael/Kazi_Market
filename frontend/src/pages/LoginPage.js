import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Lock, Phone, MapPin, Briefcase } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isRegister = new URLSearchParams(location.search).get('mode') === 'register';

  const [mode, setMode] = useState(isRegister ? 'register' : 'login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', location: '', role: 'BUYER',
    physicalAddress: '', deliveryMethod: ''
  });

  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) { setError('Le nom est requis'); setLoading(false); return; }
        await register(form);
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Kazi <span className="text-amber-400">Market</span></h1>
          <p className="text-gray-400 mt-2 text-sm">Marketplace de la RDC</p>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-6">
          {/* Toggle */}
          <div className="flex bg-[#0D1117] rounded-xl p-1 mb-6">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === 'login' ? 'bg-amber-400 text-black' : 'text-gray-400 hover:text-white'}`}
            >
              Se connecter
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === 'register' ? 'bg-amber-400 text-black' : 'text-gray-400 hover:text-white'}`}
            >
              Créer un compte
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-gray-300 text-sm mb-1 font-medium">Nom complet *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                    placeholder="Jean-Pierre Kabila"
                    className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                    required
                    data-testid="register-name"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="exemple@email.com"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                  required
                  data-testid="login-email"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 text-sm mb-1 font-medium">Mot de passe *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-12 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                  required
                  minLength={6}
                  data-testid="login-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-gray-300 text-sm mb-1 font-medium">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => update('phone', e.target.value)}
                      placeholder="+243 812 345 678"
                      className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-1 font-medium">Ville / Province</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input
                      type="text"
                      value={form.location}
                      onChange={e => update('location', e.target.value)}
                      placeholder="Kinshasa, Goma, Lubumbashi..."
                      className="w-full bg-[#0D1117] border border-[#30363D] text-white pl-10 pr-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-medium">Je suis un(e)... *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'BUYER', label: 'Acheteur', desc: 'Je cherche des produits' },
                      { value: 'SELLER', label: 'Vendeur', desc: 'Je vends des produits' },
                      { value: 'BOTH', label: 'Les deux', desc: 'Acheter et vendre' },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => update('role', opt.value)}
                        className={`p-3 rounded-xl border text-center transition-all ${form.role === opt.value ? 'border-amber-400 bg-amber-400/10' : 'border-[#30363D] hover:border-gray-500'}`}
                      >
                        <div className={`text-sm font-semibold ${form.role === opt.value ? 'text-amber-400' : 'text-white'}`}>{opt.label}</div>
                        <div className="text-xs text-gray-400 mt-1 leading-tight">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              data-testid="auth-submit"
              className="w-full bg-amber-400 text-black py-3 rounded-xl font-bold text-base hover:bg-amber-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="text-gray-400 text-sm">
              {mode === 'login' ? "Pas encore de compte ? " : "Déjà un compte ? "}
            </span>
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-amber-400 text-sm font-semibold hover:text-amber-300"
            >
              {mode === 'login' ? "S'inscrire" : "Se connecter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

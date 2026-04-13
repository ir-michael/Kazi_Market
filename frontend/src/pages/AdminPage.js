import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, MessageCircle, Flag, Plus, Trash2, CheckCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('stats');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') { navigate('/'); return; }
    loadStats();
  }, [user]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch {} finally { setLoading(false); }
  };

  const loadUsers = async () => {
    setLoading(true);
    try { const d = await api.getAllUsers(); setUsers(d.users || []); }
    catch {} finally { setLoading(false); }
  };

  const loadListings = async () => {
    setLoading(true);
    try { const d = await api.getAdminListings(); setListings(d.listings || []); }
    catch {} finally { setLoading(false); }
  };

  const loadReports = async () => {
    setLoading(true);
    try {
      const base = process.env.REACT_APP_BACKEND_URL;
      const token = localStorage.getItem('kazi_token');
      const r = await fetch(`${base}/api/reports`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      setReports(d.reports || []);
    } catch {} finally { setLoading(false); }
  };

  const handleTab = (t) => {
    setTab(t);
    if (t === 'users') loadUsers();
    else if (t === 'listings') loadListings();
    else if (t === 'reports') loadReports();
    else loadStats();
  };

  const handleSeedCategories = async () => {
    setSeeding(true);
    try {
      const res = await api.seedCategories();
      alert(res.message);
    } catch (e) { alert(e.message); } finally { setSeeding(false); }
  };

  const handleVerifyUser = async (id) => {
    try { await api.verifyUser(id); loadUsers(); } catch (e) { alert(e.message); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try { await api.deleteUser(id); loadUsers(); } catch (e) { alert(e.message); }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try { await api.deleteListing(id); loadListings(); } catch (e) { alert(e.message); }
  };

  if (!user || user.role !== 'ADMIN') return null;

  const TABS = [
    { id: 'stats', label: 'Tableau de bord', icon: ShieldCheck },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'listings', label: 'Annonces', icon: Package },
    { id: 'reports', label: 'Signalements', icon: Flag },
  ];

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-white font-bold text-xl flex items-center gap-2">
            <ShieldCheck className="text-purple-400" size={24} /> Admin Panel
          </h1>
          <button onClick={() => handleTab(tab)} className="text-gray-400 hover:text-white transition-colors">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 bg-[#161B22] border border-[#30363D] rounded-xl p-1 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => handleTab(t.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${tab === t.id ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400 hover:text-white'}`}
            >
              <t.icon size={16} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        {tab === 'stats' && stats && (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {[
                { label: 'Utilisateurs', value: stats.totalUsers, color: 'text-blue-400' },
                { label: 'Annonces', value: stats.totalListings, color: 'text-green-400' },
                { label: 'Actives', value: stats.activeListings, color: 'text-amber-400' },
                { label: 'Conversations', value: stats.totalConversations, color: 'text-purple-400' },
                { label: 'Signalements', value: stats.pendingReports, color: 'text-red-400' },
              ].map(s => (
                <div key={s.label} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 text-center">
                  <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-gray-400 text-xs mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
              <h3 className="text-white font-semibold mb-3">Actions rapides</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={handleSeedCategories}
                  disabled={seeding}
                  className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 px-4 py-3 rounded-xl text-sm font-medium hover:bg-blue-500/20 transition-all disabled:opacity-50"
                >
                  <Plus size={16} /> {seeding ? 'Création...' : 'Créer les catégories par défaut'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="space-y-2">
            {users.map(u => (
              <div key={u.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center text-black font-bold shrink-0">
                  {u.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium text-sm truncate">{u.name}</span>
                    {u.isVerified && <CheckCircle size={14} className="text-green-400 shrink-0" />}
                  </div>
                  <p className="text-gray-400 text-xs truncate">{u.email}</p>
                  <span className="text-xs text-amber-400">{u.role}</span>
                </div>
                <div className="flex gap-2 shrink-0">
                  {!u.isVerified && (
                    <button onClick={() => handleVerifyUser(u.id)} className="text-green-400 hover:text-green-300 transition-colors p-1.5 bg-green-400/10 rounded-lg" title="Vérifier">
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <button onClick={() => handleDeleteUser(u.id)} className="text-red-400 hover:text-red-300 transition-colors p-1.5 bg-red-400/10 rounded-lg" title="Supprimer">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Listings */}
        {tab === 'listings' && (
          <div className="space-y-2">
            {listings.map(l => (
              <div key={l.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 flex items-center gap-3">
                {l.images?.[0] ? (
                  <img src={l.images[0]} alt={l.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-[#21262D] flex items-center justify-center shrink-0">
                    <Package size={20} className="text-gray-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{l.title}</p>
                  <p className="text-amber-400 text-xs">{new Intl.NumberFormat('fr-FR').format(l.price)} {l.currency}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${l.status === 'ACTIVE' ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'}`}>
                    {l.status}
                  </span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link to={`/annonce/${l.id}`} className="text-amber-400 text-xs hover:text-amber-300 transition-colors">Voir</Link>
                  <button onClick={() => handleDeleteListing(l.id)} className="text-red-400 hover:text-red-300 p-1.5 bg-red-400/10 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reports */}
        {tab === 'reports' && (
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className="text-center py-12 text-gray-400">Aucun signalement</div>
            ) : reports.map(r => (
              <div key={r.id} className="bg-[#161B22] border border-red-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-red-400 font-medium text-sm">{r.title}</span>
                  <span className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
                <p className="text-gray-300 text-xs">{r.description}</p>
                <span className="inline-block mt-2 text-xs px-2 py-0.5 bg-orange-400/10 text-orange-400 rounded-full">{r.status}</span>
              </div>
            ))}
          </div>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

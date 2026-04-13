import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, MessageCircle, Flag, Plus, Trash2, CheckCircle, ShieldCheck, RefreshCw, Star, Ban, CheckSquare, XCircle, ArrowLeft } from 'lucide-react';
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
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') { navigate('/'); return; }
    loadStats();
  }, [user]);

  const loadStats = async () => {
    setLoading(true);
    try { const d = await api.getAdminStats(); setStats(d); }
    catch {} finally { setLoading(false); }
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
    try { const res = await api.seedCategories(); alert(res.message); }
    catch (e) { alert(e.message); } finally { setSeeding(false); }
  };

  // ─── USER ACTIONS ──────────────────────────────────────────────────────────
  const handleVerify = async (id) => {
    try { await api.verifyUser(id); loadUsers(); } catch (e) { alert(e.message); }
  };
  const handleCertify = async (id) => {
    try { await api.certifyUser(id); loadUsers(); } catch (e) { alert(e.message); }
  };
  const handleBan = async (id, isBanned) => {
    const msg = isBanned ? 'Débannir cet utilisateur ?' : 'Bannir cet utilisateur ? Toutes ses annonces seront désactivées.';
    if (!window.confirm(msg)) return;
    try {
      if (isBanned) await api.unbanUser(id);
      else await api.banUser(id);
      loadUsers();
    } catch (e) { alert(e.message); }
  };
  const handleDeleteUser = async (id) => {
    if (!window.confirm('Supprimer définitivement cet utilisateur ?')) return;
    try { await api.deleteUser(id); loadUsers(); } catch (e) { alert(e.message); }
  };

  // ─── LISTING ACTIONS ───────────────────────────────────────────────────────
  const handleListingStatus = async (id, status) => {
    try { await api.adminUpdateListingStatus(id, status); loadListings(); } catch (e) { alert(e.message); }
  };
  const handleFeature = async (id, featured) => {
    try { await api.featureListing(id, featured); loadListings(); } catch (e) { alert(e.message); }
  };
  const handleDeleteListing = async (id) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try { await api.deleteListing(id); loadListings(); } catch (e) { alert(e.message); }
  };

  // ─── REPORT ACTIONS ────────────────────────────────────────────────────────
  const handleResolveReport = async (id) => {
    try { await api.resolveReport(id); loadReports(); } catch (e) { alert(e.message); }
  };

  if (!user || user.role !== 'ADMIN') return null;

  const TABS = [
    { id: 'stats', label: 'Dashboard', icon: ShieldCheck },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'listings', label: 'Annonces', icon: Package },
    { id: 'reports', label: 'Signalements', icon: Flag },
  ];

  const filteredListings = statusFilter === 'all' ? listings : listings.filter(l => l.status === statusFilter);

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-white font-bold text-xl flex items-center gap-2">
            <ShieldCheck className="text-purple-400" size={24} /> Admin Panel
          </h1>
          <button onClick={() => handleTab(tab)} className="text-gray-400 hover:text-white transition-colors p-2">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 bg-[#161B22] border border-[#30363D] rounded-xl p-1 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.id} onClick={() => handleTab(t.id)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all"
              style={{ background: tab === t.id ? 'rgba(139,92,246,0.2)' : 'transparent', color: tab === t.id ? '#a78bfa' : '#6b7280' }}>
              <t.icon size={16} />{t.label}
            </button>
          ))}
        </div>

        {/* ─── DASHBOARD ─── */}
        {tab === 'stats' && stats && (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {[
                { label: 'Utilisateurs', value: stats.totalUsers, color: '#3b82f6' },
                { label: 'Annonces', value: stats.totalListings, color: '#22c55e' },
                { label: 'Actives', value: stats.activeListings, color: '#00abf0' },
                { label: 'Conversations', value: stats.totalConversations, color: '#a78bfa' },
                { label: 'Signalements', value: stats.pendingReports, color: '#f43f5e' },
              ].map(s => (
                <div key={s.label} className="bg-[#161B22] border border-[#30363D] rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-gray-400 text-xs mt-1">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-4">
              <h3 className="text-white font-semibold mb-3">Actions rapides</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button onClick={handleSeedCategories} disabled={seeding}
                  className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 px-4 py-3 rounded-xl text-sm font-medium hover:bg-blue-500/20 transition-all disabled:opacity-50">
                  <Plus size={16} /> {seeding ? 'Création...' : 'Initialiser les catégories'}
                </button>
                <button onClick={loadStats}
                  className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm font-medium hover:bg-green-500/20 transition-all">
                  <RefreshCw size={16} /> Rafraîchir les stats
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── USERS ─── */}
        {tab === 'users' && (
          <div className="space-y-2">
            <p className="text-gray-400 text-sm mb-3">{users.length} utilisateurs au total</p>
            {users.map(u => (
              <div key={u.id} className={`bg-[#161B22] border rounded-xl p-4 flex items-center gap-3 ${u.isBanned ? 'border-red-500/30 opacity-70' : 'border-[#30363D]'}`}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0"
                  style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
                  {u.avatarUrl ? <img src={u.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" /> : u.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-medium text-sm truncate">{u.name}</span>
                    {u.isVerified && <CheckCircle size={13} className="text-green-400 shrink-0" />}
                    {u.isCertified && <Star size={13} className="text-yellow-400 fill-yellow-400 shrink-0" />}
                    {u.isBanned && <span className="text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">Banni</span>}
                  </div>
                  <p className="text-gray-400 text-xs truncate">{u.email}</p>
                  <span className="text-xs" style={{ color: '#00abf0' }}>{u.role}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {!u.isVerified && (
                    <button onClick={() => handleVerify(u.id)} title="Vérifier"
                      className="p-1.5 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-all">
                      <CheckCircle size={15} />
                    </button>
                  )}
                  {!u.isCertified && (
                    <button onClick={() => handleCertify(u.id)} title="Certifier"
                      className="p-1.5 rounded-lg bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400/20 transition-all">
                      <Star size={15} />
                    </button>
                  )}
                  <button onClick={() => handleBan(u.id, u.isBanned)} title={u.isBanned ? 'Débannir' : 'Bannir'}
                    className={`p-1.5 rounded-lg transition-all ${u.isBanned ? 'bg-green-400/10 text-green-400 hover:bg-green-400/20' : 'bg-orange-400/10 text-orange-400 hover:bg-orange-400/20'}`}>
                    <Ban size={15} />
                  </button>
                  {u.role !== 'ADMIN' && (
                    <button onClick={() => handleDeleteUser(u.id)} title="Supprimer"
                      className="p-1.5 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-all">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── LISTINGS ─── */}
        {tab === 'listings' && (
          <div>
            {/* Status filter */}
            <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
              {[
                { v: 'all', l: 'Toutes' },
                { v: 'ACTIVE', l: 'Actives' },
                { v: 'PENDING', l: 'En attente' },
                { v: 'INACTIVE', l: 'Inactives' },
                { v: 'SOLD', l: 'Vendues' },
              ].map(f => (
                <button key={f.v} onClick={() => setStatusFilter(f.v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
                  style={{ background: statusFilter === f.v ? '#00abf0' : '#21262D', color: statusFilter === f.v ? 'white' : '#6b7280' }}>
                  {f.l}
                </button>
              ))}
            </div>
            <p className="text-gray-400 text-sm mb-3">{filteredListings.length} annonces</p>
            <div className="space-y-2">
              {filteredListings.map(l => (
                <div key={l.id} className="bg-[#161B22] border border-[#30363D] rounded-xl p-3 flex items-center gap-3">
                  {l.images?.[0]
                    ? <img src={l.images[0]} alt={l.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                    : <div className="w-14 h-14 rounded-lg bg-[#21262D] flex items-center justify-center shrink-0"><Package size={20} className="text-gray-500" /></div>}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-medium text-sm truncate">{l.title}</p>
                      {l.featured && <Star size={13} className="text-yellow-400 fill-yellow-400 shrink-0" />}
                    </div>
                    <p className="font-semibold text-xs" style={{ color: '#00abf0' }}>{new Intl.NumberFormat('fr-FR').format(l.price)} {l.currency}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${l.status === 'ACTIVE' ? 'bg-green-400/10 text-green-400' : l.status === 'PENDING' ? 'bg-yellow-400/10 text-yellow-400' : 'bg-red-400/10 text-red-400'}`}>
                      {l.status}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {l.status !== 'ACTIVE' && (
                      <button onClick={() => handleListingStatus(l.id, 'ACTIVE')} title="Approuver"
                        className="p-1.5 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-all">
                        <CheckSquare size={15} />
                      </button>
                    )}
                    {l.status === 'ACTIVE' && (
                      <button onClick={() => handleListingStatus(l.id, 'INACTIVE')} title="Désactiver"
                        className="p-1.5 rounded-lg bg-orange-400/10 text-orange-400 hover:bg-orange-400/20 transition-all">
                        <XCircle size={15} />
                      </button>
                    )}
                    <button onClick={() => handleFeature(l.id, !l.featured)} title={l.featured ? 'Retirer vedette' : 'Mettre en vedette'}
                      className={`p-1.5 rounded-lg transition-all ${l.featured ? 'bg-yellow-400/20 text-yellow-400' : 'bg-gray-400/10 text-gray-400 hover:bg-yellow-400/10 hover:text-yellow-400'}`}>
                      <Star size={15} />
                    </button>
                    <Link to={`/annonce/${l.id}`}
                      className="p-1.5 rounded-lg bg-[#00abf0]/10 text-[#00abf0] hover:bg-[#00abf0]/20 transition-all flex items-center justify-center">
                      <Package size={15} />
                    </Link>
                    <button onClick={() => handleDeleteListing(l.id)} title="Supprimer"
                      className="p-1.5 rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-all">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── REPORTS ─── */}
        {tab === 'reports' && (
          <div className="space-y-2">
            <p className="text-gray-400 text-sm mb-3">{reports.length} signalement(s)</p>
            {reports.length === 0
              ? <div className="text-center py-12 text-gray-400">Aucun signalement en attente</div>
              : reports.map(r => (
                <div key={r.id} className={`bg-[#161B22] rounded-xl p-4 border ${r.status === 'RESOLVED' ? 'border-green-500/20 opacity-60' : 'border-red-500/20'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-red-400 font-medium text-sm">{r.title || r.reportType}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'RESOLVED' ? 'bg-green-400/10 text-green-400' : 'bg-orange-400/10 text-orange-400'}`}>{r.status}</span>
                      </div>
                      <p className="text-gray-300 text-xs mb-1">{r.description}</p>
                      <p className="text-gray-500 text-xs">{new Date(r.createdAt).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {r.status !== 'RESOLVED' && (
                        <button onClick={() => handleResolveReport(r.id)}
                          className="p-1.5 rounded-lg bg-green-400/10 text-green-400 hover:bg-green-400/20 transition-all" title="Résoudre">
                          <CheckCircle size={15} />
                        </button>
                      )}
                      {r.listingId && (
                        <Link to={`/annonce/${r.listingId}`}
                          className="p-1.5 rounded-lg bg-[#00abf0]/10 text-[#00abf0] hover:bg-[#00abf0]/20 flex items-center justify-center transition-all">
                          <Package size={15} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        )}

        <div className="h-24" />
      </div>
    </div>
  );
}

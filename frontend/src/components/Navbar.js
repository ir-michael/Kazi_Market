import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, MessageCircle, User, Plus, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../lib/api';

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) { setUnreadCount(0); return; }
    const loadUnread = async () => {
      try { const d = await api.getUnreadCount(); setUnreadCount(d.count || 0); }
      catch {}
    };
    loadUnread();
    const interval = setInterval(loadUnread, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const P = '#00abf0';

  return (
    <>
      {/* Desktop Top Nav */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 z-50 bg-[#161B22]/95 backdrop-blur border-b border-[#30363D] px-6 py-3 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
            <span className="text-white font-black text-sm">K</span>
          </div>
          <span className="text-xl font-bold text-white">Kazi <span style={{ color: P }}>Market</span></span>
        </Link>

        <div className="flex items-center gap-1">
          {[
            { path: '/', icon: Home, label: 'Accueil' },
            { path: '/recherche', icon: Search, label: 'Recherche' },
          ].map(({ path, icon: Icon, label }) => (
            <Link key={path} to={path}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all"
              style={{ background: isActive(path) && location.pathname === '/' === (path === '/') ? `${P}20` : 'transparent', color: isActive(path) ? P : '#9ca3af' }}>
              <Icon size={16} />{label}
            </Link>
          ))}

          {user && (
            <Link to="/messages" className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all"
              style={{ color: isActive('/messages') ? P : '#9ca3af' }}>
              <MessageCircle size={16} />Messages
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-4.5 px-1 rounded-full text-xs text-white font-bold flex items-center justify-center"
                  style={{ background: '#ef4444', fontSize: '10px', lineHeight: '18px', minWidth: '18px', height: '18px' }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          )}

          {user && <Link to="/favoris" className="px-3 py-2 rounded-xl transition-all" style={{ color: isActive('/favoris') ? P : '#9ca3af' }}><Heart size={16} /></Link>}

          <Link to={user ? '/profil' : '/connexion'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all"
            style={{ color: isActive('/profil') || isActive('/connexion') ? P : '#9ca3af' }}>
            <User size={16} />{user ? user.name?.split(' ')[0] || 'Profil' : 'Connexion'}
          </Link>

          {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
            <Link to="/ajouter-annonce"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white ml-2 transition-all"
              style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
              <Plus size={16} /> Publier
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-purple-400 hover:bg-purple-400/10 transition-all">
              <ShieldCheck size={16} /> Admin
            </Link>
          )}
        </div>
      </nav>
      <div className="hidden sm:block h-14" />

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#161B22]/98 backdrop-blur border-t border-[#30363D] px-1 pt-2 pb-3 safe-area-inset-bottom">
        <div className="flex items-end justify-around">
          <Link to="/" className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all min-w-[48px]">
            <Home size={22} style={{ color: location.pathname === '/' ? P : '#6b7280' }} />
            <span className="text-xs" style={{ color: location.pathname === '/' ? P : '#6b7280' }}>Accueil</span>
          </Link>

          <Link to="/recherche" className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all min-w-[48px]">
            <Search size={22} style={{ color: isActive('/recherche') ? P : '#6b7280' }} />
            <span className="text-xs" style={{ color: isActive('/recherche') ? P : '#6b7280' }}>Recherche</span>
          </Link>

          {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) ? (
            <Link to="/ajouter-annonce"
              className="flex flex-col items-center gap-0.5 -mt-5 px-3 py-2 rounded-2xl shadow-lg min-w-[56px] text-white"
              style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)', boxShadow: '0 4px 20px rgba(0,171,240,0.4)' }}>
              <Plus size={24} />
              <span className="text-xs font-bold">Publier</span>
            </Link>
          ) : (
            <Link to="/favoris" className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl min-w-[48px]">
              <Heart size={22} style={{ color: isActive('/favoris') ? P : '#6b7280' }} />
              <span className="text-xs" style={{ color: isActive('/favoris') ? P : '#6b7280' }}>Favoris</span>
            </Link>
          )}

          <Link to="/messages" className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl min-w-[48px]">
            <div className="relative">
              <MessageCircle size={22} style={{ color: isActive('/messages') ? P : '#6b7280' }} />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-0.5 rounded-full text-white font-bold flex items-center justify-center"
                  style={{ background: '#ef4444', fontSize: '9px', minWidth: '16px', height: '16px' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <span className="text-xs" style={{ color: isActive('/messages') ? P : '#6b7280' }}>Messages</span>
          </Link>

          <Link to={user ? '/profil' : '/connexion'} className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl min-w-[48px]">
            <User size={22} style={{ color: (isActive('/profil') || isActive('/connexion')) ? P : '#6b7280' }} />
            <span className="text-xs" style={{ color: (isActive('/profil') || isActive('/connexion')) ? P : '#6b7280' }}>
              {user ? 'Profil' : 'Connexion'}
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}

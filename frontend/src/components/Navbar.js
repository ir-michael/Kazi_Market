import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, MessageCircle, User, Plus, ShieldCheck, Menu, X, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navItems = [
    { path: '/', icon: Home, label: 'Accueil' },
    { path: '/recherche', icon: Search, label: 'Recherche' },
    ...(user ? [{ path: '/messages', icon: MessageCircle, label: 'Messages' }] : []),
    { path: user ? '/profil' : '/connexion', icon: User, label: user ? 'Profil' : 'Connexion' },
  ];

  return (
    <>
      {/* Desktop Top Nav */}
      <nav className="hidden sm:flex fixed top-0 left-0 right-0 z-50 bg-[#161B22]/95 backdrop-blur border-b border-[#30363D] px-6 py-3 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-white">Kazi <span className="text-amber-400">Market</span></span>
        </Link>

        <div className="flex items-center gap-2">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive(path) ? 'bg-amber-400 text-black' : 'text-gray-400 hover:text-white hover:bg-[#21262D]'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}

          {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
            <Link to="/ajouter-annonce" className="flex items-center gap-2 bg-amber-400 text-black px-4 py-2 rounded-xl text-sm font-bold hover:bg-amber-300 transition-all ml-2">
              <Plus size={16} /> Publier
            </Link>
          )}

          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-purple-400 hover:bg-purple-400/10 transition-all">
              <ShieldCheck size={16} /> Admin
            </Link>
          )}

          {user && (
            <Link to="/favoris" className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-[#21262D] transition-all">
              <Heart size={16} />
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#161B22]/95 backdrop-blur border-t border-[#30363D] px-2 py-2">
        <div className="flex items-center justify-around">
          <Link to="/" className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${isActive('/') && location.pathname === '/' ? 'text-amber-400' : 'text-gray-400'}`}>
            <Home size={22} />
            <span className="text-xs">Accueil</span>
          </Link>
          <Link to="/recherche" className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${isActive('/recherche') ? 'text-amber-400' : 'text-gray-400'}`}>
            <Search size={22} />
            <span className="text-xs">Recherche</span>
          </Link>
          {user && ['SELLER', 'BOTH', 'ADMIN'].includes(user.role) && (
            <Link to="/ajouter-annonce" className="flex flex-col items-center gap-1 bg-amber-400 text-black px-4 py-2 rounded-2xl -mt-4 shadow-lg shadow-amber-400/30">
              <Plus size={22} />
              <span className="text-xs font-bold">Publier</span>
            </Link>
          )}
          {user && (
            <Link to="/messages" className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${isActive('/messages') ? 'text-amber-400' : 'text-gray-400'}`}>
              <MessageCircle size={22} />
              <span className="text-xs">Messages</span>
            </Link>
          )}
          <Link to={user ? '/profil' : '/connexion'} className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${(isActive('/profil') || isActive('/connexion')) ? 'text-amber-400' : 'text-gray-400'}`}>
            <User size={22} />
            <span className="text-xs">{user ? 'Profil' : 'Connexion'}</span>
          </Link>
        </div>
      </nav>

      {/* Desktop spacer */}
      <div className="hidden sm:block h-14" />
    </>
  );
}

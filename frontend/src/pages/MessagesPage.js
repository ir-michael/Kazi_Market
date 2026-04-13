import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, User } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function MessagesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/connexion'); return; }
    loadConversations();
  }, [user]);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const data = await api.getConversations();
      setConversations(data.conversations || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getOtherUser = (conv) => conv.participants?.find(p => p.id !== user?.id);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0D1117]">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-white font-bold text-xl">Messages</h1>
          <button onClick={loadConversations} className="text-amber-400 text-sm hover:text-amber-300 transition-colors">
            Rafraîchir
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-[#161B22] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-20 bg-[#161B22] border border-[#30363D] rounded-2xl">
            <MessageCircle size={48} className="text-gray-600 mx-auto mb-4" />
            <p className="text-white font-semibold text-lg">Aucune conversation</p>
            <p className="text-gray-400 text-sm mt-2">Contactez un vendeur pour démarrer une discussion</p>
            <Link to="/recherche" className="inline-block mt-4 bg-amber-400 text-black px-5 py-2 rounded-xl font-semibold text-sm hover:bg-amber-300 transition-all">
              Parcourir les annonces
            </Link>
          </div>
        ) : (
          <div className="space-y-2" data-testid="conversations-list">
            {conversations.map(conv => {
              const other = getOtherUser(conv);
              if (!other) return null;
              return (
                <Link
                  key={conv.id}
                  to={`/messages/${conv.id}`}
                  className="flex items-center gap-3 bg-[#161B22] border border-[#30363D] rounded-2xl p-4 hover:border-amber-400/50 hover:bg-[#21262D] transition-all"
                  data-testid="conversation-item"
                >
                  {other.avatarUrl ? (
                    <img src={other.avatarUrl} alt={other.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-amber-400 flex items-center justify-center text-black font-bold shrink-0">
                      {other.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-semibold text-sm">{other.name}</span>
                      {conv.updatedAt && (
                        <span className="text-gray-500 text-xs">
                          {new Date(conv.updatedAt).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400 text-xs truncate">{conv.lastMessage || 'Aucun message'}</p>
                    {conv.listing && (
                      <p className="text-amber-400/70 text-xs truncate mt-0.5">Annonce: {conv.listing.title}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="h-20" />
      </div>
    </div>
  );
}

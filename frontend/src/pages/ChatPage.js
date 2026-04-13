import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Package } from 'lucide-react';
import * as api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function ChatPage() {
  const { convId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [other, setOther] = useState(null);
  const [listing, setListing] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user) { navigate('/connexion'); return; }
    loadChat();
    const interval = setInterval(loadMessages, 8000);
    return () => clearInterval(interval);
  }, [convId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChat = async () => {
    try {
      const [convData, msgData] = await Promise.all([
        api.getConversations(),
        api.getMessages(convId),
      ]);
      const convs = convData.conversations || [];
      const conv = convs.find(c => c.id === convId);
      if (conv) {
        setOther(conv.participants?.find(p => p.id !== user?.id));
        setListing(conv.listing);
      }
      setMessages(msgData.messages || []);
      await api.markRead(convId);
    } catch (err) { console.error(err); }
  };

  const loadMessages = async () => {
    try {
      const data = await api.getMessages(convId);
      setMessages(data.messages || []);
    } catch {}
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    const content = text.trim();
    setText('');
    setSending(true);
    try {
      const data = await api.sendMessage(convId, content);
      setMessages(prev => [...prev, data.message]);
    } catch (err) { setText(content); }
    finally { setSending(false); }
  };

  return (
    <div className="h-screen bg-[#0D1117] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#161B22] border-b border-[#30363D] shrink-0">
        <button onClick={() => navigate('/messages')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={22} />
        </button>
        {other?.avatarUrl ? (
          <img src={other.avatarUrl} alt={other.name} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center text-black font-bold">
            {other?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
        )}
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">{other?.name || 'Conversation'}</p>
          {listing && <p className="text-amber-400/70 text-xs truncate">{listing.title}</p>}
        </div>
        {listing && listing.images?.[0] && (
          <img src={listing.images[0]} alt={listing.title} className="w-10 h-10 rounded-lg object-cover" />
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Package size={40} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Démarrez la conversation !</p>
          </div>
        )}
        {messages.map(msg => {
          const isMe = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`} data-testid="message-bubble">
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-black text-xs font-bold mr-2 shrink-0 self-end">
                  {msg.sender?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
              <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                isMe ? 'bg-amber-400 text-black rounded-br-sm' : 'bg-[#21262D] text-white rounded-bl-sm'
              }`}>
                <p>{msg.content}</p>
                <p className={`text-xs mt-1 ${isMe ? 'text-black/60' : 'text-gray-500'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 bg-[#161B22] border-t border-[#30363D] shrink-0">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Écrire un message..."
            className="flex-1 bg-[#0D1117] border border-[#30363D] text-white px-4 py-3 rounded-xl outline-none focus:border-amber-400 transition-all placeholder-gray-600 text-sm"
            data-testid="message-input"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="bg-amber-400 text-black p-3 rounded-xl hover:bg-amber-300 transition-all disabled:opacity-50"
            data-testid="send-message-btn"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

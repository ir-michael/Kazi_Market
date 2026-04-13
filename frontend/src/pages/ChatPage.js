import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Package, Image as ImageIcon, Trash2, Check, CheckCheck, MoreVertical, X, Loader } from 'lucide-react';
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
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!user) { navigate('/connexion'); return; }
    loadChat();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [convId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChat = async () => {
    try {
      const [convData, msgData] = await Promise.all([api.getConversations(), api.getMessages(convId)]);
      const conv = (convData.conversations || []).find(c => c.id === convId);
      if (conv) {
        setOther(conv.participants?.find(p => p.id !== user?.id));
        setListing(conv.listing);
      }
      setMessages(msgData.messages || []);
      await api.markRead(convId);
    } catch {}
  };

  const loadMessages = async () => {
    try {
      const data = await api.getMessages(convId);
      setMessages(data.messages || []);
      await api.markRead(convId);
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
    } catch { setText(content); }
    finally { setSending(false); }
  };

  const handleImageSend = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const result = await api.uploadImage(file);
      const data = await api.sendMessage(convId, `📷 [Image](${result.url})`);
      setMessages(prev => [...prev, data.message]);
    } catch (err) { alert('Erreur: ' + err.message); }
    finally { setUploadingFile(false); }
  };

  const handleDeleteMsg = async (msgId, forEveryone) => {
    try {
      await api.deleteMessage(msgId, forEveryone);
      if (forEveryone) {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: '🚫 Message supprimé', deleted: true } : m));
      } else {
        setMessages(prev => prev.filter(m => m.id !== msgId));
      }
    } catch (err) { alert(err.message); }
    setSelectedMsg(null);
  };

  const renderContent = (msg) => {
    const imgMatch = msg.content?.match(/📷 \[Image\]\((.*?)\)/);
    if (imgMatch) {
      return (
        <a href={imgMatch[1]} target="_blank" rel="noreferrer">
          <img src={imgMatch[1]} alt="image" className="max-w-[200px] rounded-xl" onError={e => { e.target.style.display = 'none'; }} />
        </a>
      );
    }
    return <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>;
  };

  const isOnline = other?.lastSeen && (new Date() - new Date(other.lastSeen)) < 300000;

  return (
    <div className="h-screen bg-[#0D1117] flex flex-col" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(0,171,240,0.03) 0%, transparent 50%)' }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#161B22] border-b border-[#30363D] shrink-0">
        <button onClick={() => navigate('/messages')} className="text-gray-400 hover:text-white transition-colors p-1">
          <ArrowLeft size={22} />
        </button>
        <div className="relative">
          {other?.avatarUrl ? (
            <img src={other.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-base"
              style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
              {other?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
          {isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#161B22]" />}
        </div>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm leading-tight">{other?.name || 'Conversation'}</p>
          <p className="text-xs mt-0.5" style={{ color: isOnline ? '#22c55e' : '#6b7280' }}>
            {isOnline ? 'En ligne' : other?.lastSeen ? `Vu le ${new Date(other.lastSeen).toLocaleDateString('fr-FR')}` : 'Hors ligne'}
          </p>
        </div>
        {listing && (
          <div className="flex items-center gap-2 bg-[#0D1117] border border-[#30363D] rounded-xl px-3 py-1.5 max-w-[160px]">
            {listing.images?.[0] && <img src={listing.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />}
            <span className="text-white text-xs truncate">{listing.title}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2" onClick={() => setSelectedMsg(null)}>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 opacity-60">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,171,240,0.1)' }}>
              <Package size={32} style={{ color: '#00abf0' }} />
            </div>
            <p className="text-gray-400 text-sm">Démarrez la conversation !</p>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isMe = msg.senderId === user?.id;
          const isDeleted = msg.deleted;
          const showAvatar = !isMe && (idx === 0 || messages[idx - 1]?.senderId !== msg.senderId);
          const isSelected = selectedMsg === msg.id;

          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}>
              {!isMe && (
                <div className="w-7 h-7 shrink-0 self-end">
                  {showAvatar ? (
                    other?.avatarUrl ? (
                      <img src={other.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                    ) : (
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: 'linear-gradient(135deg, #00abf0, #0090cc)' }}>
                        {other?.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )
                  ) : null}
                </div>
              )}

              <div className="max-w-[72%] group" onClick={e => { e.stopPropagation(); if (!isDeleted) setSelectedMsg(isSelected ? null : msg.id); }}>
                <div className={`px-3 py-2 rounded-2xl relative cursor-pointer transition-all ${
                  isMe ? 'rounded-br-sm' : 'rounded-bl-sm'
                } ${isDeleted ? 'opacity-60' : ''} ${isSelected ? 'ring-2 ring-[#00abf0]/50' : ''}`}
                  style={{ background: isMe ? 'linear-gradient(135deg, #00abf0, #0090cc)' : '#21262D' }}>
                  <div className={isMe ? 'text-white' : 'text-gray-100'}>{renderContent(msg)}</div>
                  <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? 'text-white/60' : 'text-gray-500'}`}>
                    <span className="text-xs">{new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && !isDeleted && (
                      msg.read
                        ? <CheckCheck size={14} className="text-white/80" />
                        : <Check size={14} className="text-white/50" />
                    )}
                  </div>
                </div>

                {/* Message actions */}
                {isSelected && !isDeleted && isMe && (
                  <div className="flex gap-2 mt-1 justify-end">
                    <button onClick={() => handleDeleteMsg(msg.id, false)}
                      className="text-xs text-gray-400 hover:text-white bg-[#21262D] px-3 py-1.5 rounded-lg transition-all flex items-center gap-1">
                      <Trash2 size={12} /> Pour moi
                    </button>
                    <button onClick={() => handleDeleteMsg(msg.id, true)}
                      className="text-xs text-red-400 hover:text-red-300 bg-red-500/10 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1">
                      <Trash2 size={12} /> Pour tous
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="px-3 py-3 bg-[#161B22] border-t border-[#30363D] shrink-0">
        <div className="flex items-end gap-2">
          {/* Photo button */}
          <label className="p-2.5 rounded-xl border border-[#30363D] text-gray-400 hover:text-[#00abf0] hover:border-[#00abf0]/50 transition-all cursor-pointer shrink-0">
            {uploadingFile ? <Loader size={20} className="animate-spin text-[#00abf0]" /> : <ImageIcon size={20} />}
            <input type="file" accept="image/*,video/*" className="hidden" onChange={handleImageSend} disabled={uploadingFile} />
          </label>

          {/* Text input */}
          <div className="flex-1 bg-[#0D1117] border border-[#30363D] rounded-2xl overflow-hidden focus-within:border-[#00abf0] transition-all">
            <textarea
              ref={inputRef}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Message..."
              rows={1}
              className="w-full bg-transparent text-white px-4 py-3 outline-none text-sm placeholder-gray-600 resize-none leading-relaxed max-h-32"
              style={{ scrollbarWidth: 'none' }}
              data-testid="message-input"
            />
          </div>

          {/* Send button */}
          <button onClick={handleSend} disabled={!text.trim() || sending}
            className="p-2.5 rounded-xl shrink-0 transition-all disabled:opacity-40"
            style={{ background: text.trim() ? '#00abf0' : '#21262D' }}
            data-testid="send-message-btn">
            {sending ? <Loader size={20} className="text-white animate-spin" /> : <Send size={20} className="text-white" />}
          </button>
        </div>
      </div>
    </div>
  );
}

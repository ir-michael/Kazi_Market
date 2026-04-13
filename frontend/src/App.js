import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import ListingDetailPage from './pages/ListingDetailPage';
import AddListingPage from './pages/AddListingPage';
import ProfilePage from './pages/ProfilePage';
import MessagesPage from './pages/MessagesPage';
import ChatPage from './pages/ChatPage';
import WishlistPage from './pages/WishlistPage';
import AdminPage from './pages/AdminPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CurrencyProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-[#0D1117]">
              <Navbar />
              <main className="pb-20 sm:pb-0">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/recherche" element={<SearchPage />} />
                  <Route path="/connexion" element={<LoginPage />} />
                  <Route path="/annonce/:id" element={<ListingDetailPage />} />
                  <Route path="/ajouter-annonce" element={<AddListingPage />} />
                  <Route path="/profil" element={<ProfilePage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/messages/:convId" element={<ChatPage />} />
                  <Route path="/favoris" element={<WishlistPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </CurrencyProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;

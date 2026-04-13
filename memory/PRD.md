# Kazi Market - PRD

## Problème Original
Marketplace pour la RDC (République Démocratique du Congo) — l'utilisateur a fourni une application React Native (Expo) + Node.js/Prisma/SQLite qui devait être portée dans l'environnement Emergent (React Web + FastAPI + MongoDB).

## Architecture Technique
- **Frontend**: React Web (Create React App + Craco + Tailwind CSS)
- **Backend**: FastAPI + Python (MongoDB via Motor)
- **Base de données**: MongoDB
- **Auth**: JWT (via PyJWT + bcrypt)
- **Stockage images**: Système de fichiers local (`/app/backend/uploads/`)

## Fonctionnalités Implémentées

### Backend (FastAPI + MongoDB)
- [x] Auth: register, login, me, update profile, change password
- [x] Catégories: CRUD, seed 12 catégories par défaut
- [x] Annonces: CRUD complet, recherche, filtres (prix, catégorie, localisation)
- [x] Messages: Conversations, envoi/réception de messages, marquer comme lu
- [x] Utilisateurs: Profil public, liste admin, vérification, suppression
- [x] Upload d'images: Stockage local via /uploads
- [x] Signalements: Création et liste (admin)
- [x] Admin: Statistiques, gestion users/listings/reports, seed catégories

### Frontend (React Web)
- [x] Page d'accueil: Catégories, annonces récentes, barre de recherche
- [x] Recherche: Filtre par catégorie, prix, localisation
- [x] Détail annonce: Carrousel d'images, vendeur, contacter, signaler, gérer
- [x] Connexion/Inscription: Login + Register avec choix de rôle
- [x] Ajouter annonce: Upload photos, tous les champs, livraison
- [x] Profil: Stats, édition, mes annonces, déconnexion
- [x] Messages: Liste conversations, chat en temps quasi-réel
- [x] Favoris: Wishlist persistante (localStorage)
- [x] Admin Panel: Dashboard stats, gestion users/listings/signalements

## Endpoints Clés
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion  
- `GET /api/auth/me` - Profil courant
- `GET /api/categories` - Liste catégories
- `GET /api/listings` - Liste annonces (avec filtres)
- `POST /api/listings` - Créer annonce
- `GET /api/listings/{id}` - Détail annonce
- `GET /api/messages/conversations` - Mes conversations
- `POST /api/messages/conversations` - Nouvelle conversation
- `POST /api/messages/conversations/{id}/messages` - Envoyer message
- `POST /api/uploads/image` - Upload image
- `GET /api/admin/stats` - Statistiques admin
- `POST /api/admin/seed-admin` - Créer admin par défaut
- `POST /api/admin/seed-categories` - Créer catégories par défaut

## Schéma MongoDB
### Users
`id, name, email, passwordHash, phone, location, role (BUYER/SELLER/BOTH/ADMIN), isVerified, avatarUrl, physicalAddress, deliveryMethod, createdAt, updatedAt`

### Categories
`id, name, slug, description, icon, color, createdAt`

### Listings
`id, title, description, price, currency, categoryId, location, images[], videoUrl, status (ACTIVE/SOLD/INACTIVE), deliveryFee, deliveryCityFee, deliveryOutsideFee, deliveryType, quantity, condition (NEW/LIKE_NEW/GOOD/FAIR), featured, sellerId, createdAt, updatedAt`

### Conversations
`id, participants[], listingId, lastMessage, createdAt, updatedAt`

### Messages
`id, content, senderId, conversationId, read, createdAt`

### Reports
`id, title, description, reportType, status, reporterId, listingId, reportedUserId, createdAt, updatedAt`

## Backlog / Tâches Futures (P1/P2)
- [ ] Système de transactions/paiements (Mobile Money, Orange Money)
- [ ] Profil vendeur public (page `/vendeur/:id`)
- [ ] Notifications push ou email
- [ ] Système d'évaluation/avis vendeurs
- [ ] Chat en temps réel (WebSocket)
- [ ] Page modification d'annonce (`/modifier-annonce/:id`)
- [ ] Multi-langues (Français / Swahili / Lingala)
- [ ] Système d'abonnement/boost pour les annonces
- [ ] Intégration Google Maps pour les localisations
- [ ] Mode hors-ligne / PWA

# Kazi Market - PRD (Updated)

## Problème Original
Marketplace pour la RDC (République Démocratique du Congo) — application React Web + FastAPI + MongoDB.

## Architecture Technique
- **Frontend**: React Web (Create React App + Craco + Tailwind CSS)
- **Backend**: FastAPI + Python (MongoDB via Motor)
- **Base de données**: MongoDB
- **Auth**: JWT (PyJWT + bcrypt)
- **Couleur primaire**: #00abf0

## Fonctionnalités Implémentées (v2)

### Design & UX
- [x] Couleur principale #00abf0 (bleu cyan) sur toute l'app
- [x] Design sombre professionnel (fond #0D1117)
- [x] Mobile-first responsive
- [x] Navigation bottom bar (mobile) + top bar (desktop)

### Devise & Localisation
- [x] Sélecteur de devise sur l'accueil (USD / CDF / EUR)
- [x] Conversion automatique des prix
- [x] Persistance du choix de devise (localStorage)
- [x] Choix de langue dans Paramètres (FR/EN/SW) — frontend seulement

### Catégories (13 au total)
- [x] Électronique, Vêtements, Alimentation, Mobilier
- [x] Immobilier, **Maison de Location** (nouveau!)
- [x] Véhicules, Services, Agriculture, Beauté & Santé
- [x] Sports & Loisirs, Éducation, Autres

### Formulaire Annonces — Champs Dynamiques
- [x] Immobilier/Parcelle: avecMaison, clôture, forme, surface, longueur, largeur, titre propriété
- [x] Maison de Location: typeConstruction, courant, eau, clôture, seuleDansCloture, sol, chambres, salles de bain, meublée
- [x] Véhicules: marque, modèle, année, kilométrage, carburant, boîte de vitesse, couleur
- [x] Électronique: marque, modèle, stockage, RAM, couleur
- [x] Vêtements: taille, couleur, genre, matière, marque
- [x] Services: typeService, disponibilité, expérience, déplacement
- [x] Agriculture: typeProduit, unité, origine, récolte
- [x] Alimentation: marque, unité, péremption
- [x] Mobilier: matière, couleur, dimensions
- [x] Beauté & Santé: marque, typeProduit
- [x] Éducation: niveau, matière, auteur
- [x] Upload photos: galerie + caméra directe + vidéo optionnelle (50MB max)

### Messagerie (Style WhatsApp)
- [x] Badge de notifications non lues (Navbar + bottom bar)
- [x] Bulles de chat style WhatsApp (bleu pour moi, gris pour les autres)
- [x] Statut lu/non lu (✓ simple = envoyé, ✓✓ = lu)
- [x] Suppression de message (pour moi / pour tous)
- [x] Upload photo/vidéo dans le chat
- [x] Statut en ligne (lastSeen)
- [x] Rafraîchissement automatique toutes les 5 secondes

### Profil — Menu Complet
- [x] Modifier profil (nom, photo caméra, téléphone, localisation)
- [x] Changer mot de passe (avec confirmation)
- [x] Paramètres: Langue (FR/EN/SW), Notifications toggle
- [x] Historique, Conditions d'utilisation, Aide & Support
- [x] Déconnexion
- [x] Stats: annonces, favoris, statut vérifié

### Inscription Améliorée
- [x] Photo de profil dès l'inscription
- [x] Confirmation de mot de passe
- [x] Choix du rôle (Acheteur/Vendeur/Les deux)
- [x] Acceptation des CGU obligatoire
- [x] Formulaire avec champs optionnels (téléphone, localisation)

### Admin Panel — Complet
- [x] Dashboard avec statistiques (users, annonces, conversations, signalements)
- [x] Gestion utilisateurs: vérifier, certifier (étoile), bannir/débannir, supprimer
- [x] Gestion annonces: approuver, désactiver, mettre en vedette, supprimer, filtrer par statut
- [x] Gestion signalements: résoudre
- [x] Initialiser catégories par défaut

## Identifiants Admin
- Email: admin@kazimarket.com
- Mot de passe: Admin@2024!

## Endpoints Clés
- POST /api/auth/register, /api/auth/login, GET /api/auth/me
- GET/POST /api/listings, GET /api/listings/{id}
- GET/POST /api/messages/conversations
- POST /api/messages/conversations/{id}/messages
- DELETE /api/messages/{id}?for_everyone=true
- GET /api/messages/unread-count
- POST /api/users/last-seen
- PATCH /api/users/{id}/ban, /unban, /certify, /verify
- PATCH /api/admin/listings/{id}/status, /feature
- PATCH /api/admin/reports/{id}/resolve
- POST /api/uploads/image, GET /api/categories, GET /api/admin/stats

## Backlog / Roadmap
### P0 (Critique)
- [ ] Application React Native (Expo) pour Play Store
- [ ] Page modification d'annonce (/modifier-annonce/:id)

### P1 (Important)
- [ ] WebSocket pour chat en temps réel
- [ ] Messages vocaux (enregistrement audio)
- [ ] Page profil vendeur public (/vendeur/:id)
- [ ] Notifications push

### P2 (Améliorations)
- [ ] Google/Facebook OAuth
- [ ] Système de paiement Mobile Money (Orange/Airtel)
- [ ] Système d'évaluation/avis vendeurs
- [ ] Vérification par SMS
- [ ] Google Maps pour les localisations
- [ ] Multi-langues complet (Swahili/Lingala)
- [ ] Annonces en vedette/boost payant

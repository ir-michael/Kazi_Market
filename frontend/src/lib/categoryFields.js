// Dynamic form fields schema per category slug
export const CATEGORY_FIELDS = {
  // ─── IMMOBILIER / PARCELLE ─────────────────────────────────────────────────
  immobilier: {
    hideCondition: true, hideQuantity: true, hideDelivery: true,
    extraFields: [
      { key: 'typeParcelle', label: 'Type', type: 'select', options: ['Parcelle vide', 'Parcelle avec maison', 'Villa', 'Appartement', 'Duplex'] },
      { key: 'avecMaison', label: 'Avec maison ?', type: 'toggle' },
      { key: 'cloture', label: 'Clôturé ?', type: 'toggle' },
      { key: 'formeParcelle', label: 'Forme', type: 'select', options: ['Rectangulaire', 'Carré', 'Irrégulier', 'Autre'] },
      { key: 'surface', label: 'Surface totale (m²)', type: 'number', placeholder: 'Ex: 250' },
      { key: 'longueur', label: 'Longueur (m)', type: 'number', placeholder: 'Ex: 25' },
      { key: 'largeur', label: 'Largeur (m)', type: 'number', placeholder: 'Ex: 10' },
      { key: 'titreProprietaire', label: 'Titre de propriété', type: 'select', options: ['Titre foncier', 'Certificat d\'enregistrement', 'Lettre d\'attribution', 'Sans titre', 'En cours'] },
    ]
  },

  // ─── MAISON DE LOCATION ────────────────────────────────────────────────────
  'maison-location': {
    hideCondition: true, hideQuantity: true, hideDelivery: true,
    priceLabel: 'Loyer mensuel',
    extraFields: [
      { key: 'typeConstruction', label: 'Type de construction', type: 'select', options: ['En planches', 'Semi-durable', 'Matériaux durables', 'Villa', 'Appartement', 'Maison moderne'] },
      { key: 'courant', label: 'Présence du courant ?', type: 'toggle' },
      { key: 'eau', label: 'Présence de l\'eau courante ?', type: 'toggle' },
      { key: 'cloture', label: 'Clôturé ?', type: 'toggle' },
      { key: 'seuleDansCloture', label: 'Seule dans la clôture ?', type: 'toggle' },
      { key: 'sol', label: 'Type de sol', type: 'select', options: ['Ciment', 'Carreaux', 'Terre battue', 'Parquet', 'Rien'] },
      { key: 'chambres', label: 'Nombre de chambres', type: 'number', placeholder: 'Ex: 3' },
      { key: 'sallesBain', label: 'Salles de bain', type: 'number', placeholder: 'Ex: 1' },
      { key: 'toilettes', label: 'Toilettes', type: 'select', options: ['Intérieures', 'Extérieures', 'Les deux'] },
      { key: 'meublee', label: 'Meublée ?', type: 'toggle' },
    ]
  },

  // ─── VÉHICULES ─────────────────────────────────────────────────────────────
  vehicules: {
    hideDelivery: true,
    extraFields: [
      { key: 'marque', label: 'Marque', type: 'text', placeholder: 'Toyota, Mercedes...' },
      { key: 'modele', label: 'Modèle', type: 'text', placeholder: 'Corolla, Hilux...' },
      { key: 'annee', label: 'Année', type: 'number', placeholder: 'Ex: 2018' },
      { key: 'kilometrage', label: 'Kilométrage (km)', type: 'number', placeholder: 'Ex: 85000' },
      { key: 'carburant', label: 'Carburant', type: 'select', options: ['Essence', 'Diesel', 'Hybride', 'Électrique', 'GPL'] },
      { key: 'boiteVitesse', label: 'Boîte de vitesse', type: 'select', options: ['Manuelle', 'Automatique', 'Semi-automatique'] },
      { key: 'couleur', label: 'Couleur', type: 'text', placeholder: 'Blanc, Noir...' },
    ]
  },

  // ─── ÉLECTRONIQUE ──────────────────────────────────────────────────────────
  electronique: {
    extraFields: [
      { key: 'marque', label: 'Marque', type: 'text', placeholder: 'Samsung, Apple...' },
      { key: 'modele', label: 'Modèle', type: 'text', placeholder: 'Galaxy S23, iPhone 15...' },
      { key: 'stockage', label: 'Stockage', type: 'text', placeholder: '128Go, 256Go...' },
      { key: 'ram', label: 'RAM', type: 'text', placeholder: '8Go, 16Go...' },
      { key: 'couleur', label: 'Couleur', type: 'text', placeholder: 'Noir, Blanc...' },
    ]
  },

  // ─── VÊTEMENTS ─────────────────────────────────────────────────────────────
  vetements: {
    hideDelivery: false,
    extraFields: [
      { key: 'taille', label: 'Taille', type: 'select', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '36', '38', '40', '42', '44', '46', '48', 'Autre'] },
      { key: 'couleur', label: 'Couleur', type: 'text', placeholder: 'Rouge, Bleu...' },
      { key: 'genre', label: 'Genre', type: 'select', options: ['Homme', 'Femme', 'Unisexe', 'Enfant'] },
      { key: 'matiere', label: 'Matière', type: 'text', placeholder: 'Coton, Polyester...' },
      { key: 'marque', label: 'Marque', type: 'text', placeholder: 'Nike, Adidas...' },
    ]
  },

  // ─── SERVICES ──────────────────────────────────────────────────────────────
  services: {
    hideCondition: true, hideQuantity: true, hideDelivery: true,
    priceLabel: 'Tarif',
    extraFields: [
      { key: 'typeService', label: 'Type de service', type: 'select', options: ['Plomberie', 'Électricité', 'Coiffure', 'Couture', 'Informatique', 'Transport', 'Cours particuliers', 'Cuisine', 'Nettoyage', 'Autre'] },
      { key: 'disponibilite', label: 'Disponibilité', type: 'select', options: ['Temps plein', 'Temps partiel', 'Weekends', 'Sur demande', 'Flexible'] },
      { key: 'experience', label: 'Expérience', type: 'select', options: ['Débutant', '1-2 ans', '3-5 ans', '5-10 ans', 'Plus de 10 ans'] },
      { key: 'deplacement', label: 'Déplacement possible ?', type: 'toggle' },
    ]
  },

  // ─── AGRICULTURE ───────────────────────────────────────────────────────────
  agriculture: {
    hideCondition: true,
    extraFields: [
      { key: 'typeProduit', label: 'Type de produit', type: 'select', options: ['Légumes', 'Fruits', 'Céréales', 'Tubercules', 'Légumineuses', 'Animaux', 'Semences', 'Autre'] },
      { key: 'unite', label: 'Unité de mesure', type: 'select', options: ['kg', 'tonne', 'sac (50kg)', 'sac (25kg)', 'colis', 'pièce', 'litre'] },
      { key: 'origine', label: 'Origine', type: 'text', placeholder: 'Ex: Bandundu, Kivu...' },
      { key: 'recolte', label: 'Date de récolte', type: 'text', placeholder: 'Ex: Janvier 2025' },
    ]
  },

  // ─── ALIMENTATION ──────────────────────────────────────────────────────────
  alimentation: {
    hideCondition: true,
    extraFields: [
      { key: 'marque', label: 'Marque (optionnel)', type: 'text', placeholder: 'Ex: Bralima, Kinzonzi...' },
      { key: 'unite', label: 'Unité', type: 'select', options: ['pièce', 'kg', 'litre', 'paquet', 'carton', 'sac', 'boîte'] },
      { key: 'peremption', label: 'Date de péremption', type: 'text', placeholder: 'Ex: 12/2025' },
    ]
  },

  // ─── MOBILIER ──────────────────────────────────────────────────────────────
  mobilier: {
    extraFields: [
      { key: 'matiere', label: 'Matière', type: 'select', options: ['Bois', 'Métal', 'Plastique', 'Tissu', 'Cuir', 'Combiné'] },
      { key: 'couleur', label: 'Couleur', type: 'text', placeholder: 'Marron, Noir...' },
      { key: 'dimensions', label: 'Dimensions (L x l x H)', type: 'text', placeholder: 'Ex: 180 x 90 x 75 cm' },
    ]
  },

  // ─── BEAUTÉ & SANTÉ ────────────────────────────────────────────────────────
  'beaute-sante': {
    extraFields: [
      { key: 'marque', label: 'Marque', type: 'text', placeholder: 'Ex: L\'Oreal, Nivea...' },
      { key: 'typeProduit', label: 'Type', type: 'select', options: ['Soins visage', 'Soins corps', 'Cheveux', 'Maquillage', 'Parfum', 'Médicament', 'Équipement médical', 'Autre'] },
    ]
  },

  // ─── SPORTS & LOISIRS ──────────────────────────────────────────────────────
  'sports-loisirs': {
    extraFields: [
      { key: 'sport', label: 'Sport/Activité', type: 'text', placeholder: 'Football, Natation...' },
      { key: 'marque', label: 'Marque', type: 'text', placeholder: 'Adidas, Nike...' },
    ]
  },

  // ─── ÉDUCATION ─────────────────────────────────────────────────────────────
  education: {
    hideCondition: false,
    extraFields: [
      { key: 'niveau', label: 'Niveau scolaire', type: 'select', options: ['Maternelle', 'Primaire', 'Secondaire', 'Supérieur', 'Universitaire', 'Professionnel', 'Tous niveaux'] },
      { key: 'matiere', label: 'Matière/Domaine', type: 'text', placeholder: 'Mathématiques, Anglais...' },
      { key: 'auteur', label: 'Auteur (pour livres)', type: 'text', placeholder: 'Optionnel' },
    ]
  },

  // ─── DEFAULT (pour Autres) ─────────────────────────────────────────────────
  autres: {
    extraFields: []
  },
};

export const getSchemaForCategory = (slug) => {
  if (!slug) return { extraFields: [] };
  const normalized = slug.toLowerCase().replace(/\s+/g, '-');
  return CATEGORY_FIELDS[normalized] || { extraFields: [] };
};

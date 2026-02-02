# 🛍️ ALLSTORE - Plateforme E-Commerce Complète

## 📋 Table des Matières
1. [Vue d'ensemble](#vue-densemble)
2. [Fonctionnalités](#fonctionnalités)
3. [Technologies](#technologies)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Démarrage](#démarrage)
7. [Structure du Projet](#structure-du-projet)
8. [API Documentation](#api-documentation)
9. [Panel Admin](#panel-admin)
10. [Paiements](#paiements)
11. [Déploiement](#déploiement)

---

## 🎯 Vue d'ensemble

AllStore est une plateforme e-commerce complète et moderne, spécialement conçue pour l'Afrique de l'Ouest. Elle offre une expérience d'achat fluide avec paiement Mobile Money, vérification d'email, authentification OAuth et un panel administrateur complet.

### ✨ Points Forts
- ✅ **Backend Node.js complet** avec Express et MongoDB
- ✅ **Authentification avancée** : JWT, OAuth (Google/Facebook), vérification email
- ✅ **Panel Admin** : Gestion produits, commandes, utilisateurs
- ✅ **Paiements intégrés** : Mobile Money (Orange, Moov, Wave), Cartes (Stripe), PayPal
- ✅ **Emails automatiques** : Bienvenue, vérification, réinitialisation mot de passe
- ✅ **Design responsive** : Mobile-first, PWA-ready
- ✅ **Sécurité renforcée** : Rate limiting, sanitization, helmet

---

## 🚀 Fonctionnalités

### Pour les Utilisateurs
- ✅ Inscription avec vérification d'email
- ✅ Connexion Google et Facebook (OAuth)
- ✅ Réinitialisation mot de passe
- ✅ Profil personnalisable
- ✅ Panier d'achats persistant
- ✅ Liste de souhaits
- ✅ Historique des commandes
- ✅ Suivi de livraison
- ✅ Codes promo
- ✅ Paiement Mobile Money et carte

### Pour les Admins
- ✅ Dashboard avec statistiques en temps réel
- ✅ Gestion complète des produits (CRUD)
- ✅ Gestion des commandes
- ✅ Gestion des utilisateurs
- ✅ Paramètres de la plateforme
- ✅ Rapports de ventes
- ✅ Gestion des stocks

---

## 🛠️ Technologies

### Backend
- **Node.js** v18+
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **JWT** - Authentification
- **Passport.js** - OAuth (Google/Facebook)
- **Nodemailer** - Envoi d'emails
- **Bcrypt** - Hashage des mots de passe

### Frontend
- **HTML5/CSS3/JavaScript** (Vanilla)
- **Responsive Design**
- **localStorage** pour le cache

### Paiements
- **Stripe** - Cartes bancaires
- **FedaPay** - Solution africaine
- **Orange Money API**
- **Moov Money API**
- **Wave API**
- **PayPal**

---

## 📦 Installation

### Prérequis
```bash
# Node.js 18+ et npm
node --version
npm --version

# MongoDB (local ou Atlas)
mongod --version

# Git
git --version
```

### 1. Cloner le projet
```bash
git clone https://github.com/votre-repo/allstore.git
cd allstore
```

### 2. Installer les dépendances Backend
```bash
npm install
```

### 3. Configuration MongoDB

**Option A : MongoDB Local**
```bash
# Démarrer MongoDB
mongod

# La connexion se fera à : mongodb://localhost:27017/allstore
```

**Option B : MongoDB Atlas (Recommandé)**
1. Créez un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créez un cluster gratuit
3. Obtenez votre URI de connexion
4. Mettez-la dans le fichier `.env`

---

## ⚙️ Configuration

### 1. Créer le fichier .env
```bash
cp .env.example .env
```

### 2. Configurer les variables d'environnement

Éditez le fichier `.env` avec vos vraies valeurs :

#### Configuration de base
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/allstore
```

#### JWT
```env
JWT_SECRET=VotreSecretTresTresSecurise123456789
JWT_EXPIRE=7d
```

#### Email (Gmail)
1. Allez sur https://myaccount.google.com/apppasswords
2. Créez un mot de passe d'application
3. Utilisez ce mot de passe dans `.env`

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre.email@gmail.com
EMAIL_PASSWORD=votre_mot_de_passe_application
EMAIL_FROM=AllStore <noreply@allstore.com>
```

#### OAuth Google
1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un projet
3. Activez Google+ API
4. Créez des identifiants OAuth 2.0
5. Ajoutez les URLs autorisées :
   - **JavaScript origins** : `http://localhost:5000`
   - **Redirect URIs** : `http://localhost:5000/api/auth/google/callback`

```env
GOOGLE_CLIENT_ID=votre-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

#### OAuth Facebook
1. Allez sur [Facebook Developers](https://developers.facebook.com/)
2. Créez une application
3. Configurez Facebook Login
4. Ajoutez les URLs autorisées

```env
FACEBOOK_APP_ID=votre-app-id
FACEBOOK_APP_SECRET=votre-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:5000/api/auth/facebook/callback
```

#### Stripe (Cartes bancaires)
1. Créez un compte sur [Stripe](https://stripe.com/)
2. Récupérez vos clés dans le Dashboard

```env
STRIPE_SECRET_KEY=sk_test_votre_cle
STRIPE_PUBLIC_KEY=pk_test_votre_cle
```

#### FedaPay (Afrique)
1. Créez un compte sur [FedaPay](https://fedapay.com/)
2. Récupérez vos clés API

```env
FEDAPAY_SECRET_KEY=sk_sandbox_votre_cle
FEDAPAY_PUBLIC_KEY=pk_sandbox_votre_cle
FEDAPAY_MODE=sandbox
```

#### Mobile Money (Orange, Moov, Wave)
Contactez les fournisseurs pour obtenir vos clés API d'intégration.

---

## 🚀 Démarrage

### 1. Créer un compte admin
```bash
npm run seed:admin
```

Ceci crée un compte admin avec :
- **Email** : admin@allstore.com
- **Mot de passe** : Admin@123456

### 2. Peupler la base de données (optionnel)
```bash
npm run seed
```

### 3. Démarrer le serveur
```bash
# Mode développement (avec auto-reload)
npm run dev

# Mode production
npm start
```

Le serveur démarre sur **http://localhost:5000**

### 4. Tester l'API
```bash
# Health check
curl http://localhost:5000/api/health

# Devrait retourner :
{
  "success": true,
  "message": "AllStore API is running",
  "timestamp": "2026-02-02T10:30:00.000Z"
}
```

---

## 📁 Structure du Projet

```
allstore/
├── server.js                  # Point d'entrée
├── package.json               # Dépendances
├── .env.example               # Variables d'environnement (template)
├── .env                       # Variables d'environnement (à créer)
│
├── config/                    # Configuration
│   └── passport.js            # Configuration OAuth
│
├── models/                    # Modèles MongoDB
│   ├── User.js                # Modèle utilisateur
│   ├── Product.js             # Modèle produit
│   └── Order.js               # Modèle commande
│
├── routes/                    # Routes API
│   ├── auth.js                # Routes authentification
│   ├── users.js               # Routes utilisateurs
│   ├── products.js            # Routes produits
│   ├── orders.js              # Routes commandes
│   ├── admin.js               # Routes admin
│   ├── payments.js            # Routes paiements
│   └── email.js               # Routes emails
│
├── controllers/               # Contrôleurs (logique métier)
│   ├── authController.js      # Logique authentification
│   ├── adminController.js     # Logique admin
│   └── ...
│
├── middleware/                # Middleware
│   ├── auth.js                # Middleware authentification
│   └── errorHandler.js        # Gestion des erreurs
│
├── utils/                     # Utilitaires
│   ├── sendEmail.js           # Envoi d'emails
│   └── errorResponse.js       # Erreurs personnalisées
│
├── templates/                 # Templates emails
│   └── emails/
│       ├── emailVerification.ejs
│       ├── welcome.ejs
│       └── passwordReset.ejs
│
├── public/                    # Frontend (HTML/CSS/JS)
│   ├── index.html
│   ├── login.html
│   ├── admin/                 # Panel admin
│   │   ├── index.html
│   │   ├── dashboard.html
│   │   ├── products.html
│   │   ├── orders.html
│   │   └── users.html
│   └── ...
│
└── scripts/                   # Scripts utilitaires
    ├── seed.js                # Peupler la BDD
    └── seedAdmin.js           # Créer admin
```

---

## 🔐 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentification

#### Inscription
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstname": "Jean",
  "lastname": "Dupont",
  "email": "jean@example.com",
  "phone": "+22670123456",
  "password": "motdepasse123"
}
```

**Réponse** :
```json
{
  "success": true,
  "message": "Inscription réussie ! Veuillez vérifier votre email.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "firstname": "Jean",
    "lastname": "Dupont",
    "email": "jean@example.com",
    "role": "client",
    "isEmailVerified": false
  }
}
```

#### Connexion
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jean@example.com",
  "password": "motdepasse123"
}
```

#### Connexion Google
```http
GET /api/auth/google
```
Redirige vers Google pour l'authentification.

#### Connexion Facebook
```http
GET /api/auth/facebook
```
Redirige vers Facebook pour l'authentification.

#### Vérifier l'email
```http
GET /api/auth/verify-email/:token
```

#### Mot de passe oublié
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "jean@example.com"
}
```

### Routes Protégées

Pour accéder aux routes protégées, incluez le token JWT dans le header :

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Obtenir mon profil
```http
GET /api/auth/me
Authorization: Bearer {token}
```

#### Mettre à jour mon profil
```http
PUT /api/auth/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstname": "Jean",
  "lastname": "Dupont",
  "phone": "+22670123456"
}
```

---

## 👨‍💼 Panel Admin

### Accès
1. **URL** : `http://localhost:3000/admin`
2. **Connexion** : 
   - Email : `admin@allstore.com`
   - Mot de passe : `Admin@123456`

### Fonctionnalités

#### Dashboard
- Vue d'ensemble des statistiques
- Revenus du jour/semaine/mois
- Commandes récentes
- Produits en rupture de stock
- Graphiques de ventes

#### Gestion Produits
- Liste de tous les produits
- Créer un nouveau produit
- Modifier un produit
- Supprimer un produit
- Gérer le stock
- Uploader des images

#### Gestion Commandes
- Liste de toutes les commandes
- Filtrer par statut
- Changer le statut d'une commande
- Voir les détails
- Générer des factures

#### Gestion Utilisateurs
- Liste de tous les utilisateurs
- Voir le profil complet
- Modifier le rôle
- Suspendre/Activer un compte
- Historique d'achats

#### Paramètres
- Informations de la boutique
- Moyens de paiement
- Frais de livraison
- Emails automatiques
- Sauvegardes

---

## 💳 Paiements

### Mobile Money (Afrique)

#### Orange Money
```javascript
// Configuration
ORANGE_MONEY_API_KEY=votre_cle
ORANGE_MONEY_MERCHANT_KEY=votre_merchant
```

#### Moov Money
```javascript
// Configuration
MOOV_MONEY_API_KEY=votre_cle
MOOV_MONEY_MERCHANT_ID=votre_id
```

#### Wave
```javascript
// Configuration
WAVE_API_KEY=votre_cle
WAVE_API_SECRET=votre_secret
```

### Cartes Bancaires (Stripe)

1. Créez un compte Stripe
2. Configurez les clés dans `.env`
3. Testez avec les cartes de test :
   - **Succès** : `4242 4242 4242 4242`
   - **Échec** : `4000 0000 0000 0002`

### PayPal

1. Créez un compte PayPal Developer
2. Créez une application
3. Configurez les clés dans `.env`

---

## 🌍 Déploiement

### Backend (Heroku)

```bash
# 1. Créer une app Heroku
heroku create allstore-api

# 2. Ajouter MongoDB Atlas
heroku addons:create mongolab:sandbox

# 3. Configurer les variables d'environnement
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=VotreSecret...
# ... (toutes les autres variables)

# 4. Déployer
git push heroku main

# 5. Créer l'admin
heroku run npm run seed:admin
```

### Frontend (Netlify/Vercel)

1. Connectez votre repo GitHub
2. Configurez le build :
   - **Build command** : (vide pour HTML statique)
   - **Publish directory** : `public`
3. Déployez !

### MongoDB Atlas

1. Créez un cluster
2. Whitelist toutes les IP (0.0.0.0/0) pour la production
3. Utilisez l'URI dans les variables d'environnement

---

## 🔧 Commandes Utiles

```bash
# Développement
npm run dev              # Démarrer avec nodemon

# Production
npm start                # Démarrer le serveur

# Base de données
npm run seed             # Peupler avec des données de test
npm run seed:admin       # Créer un compte admin

# Tests
npm test                 # Lancer les tests
npm run test:coverage    # Tests avec couverture
```

---

## 📧 Support

- **Email** : support@allstore.com
- **WhatsApp** : +226 70 12 34 56
- **Documentation** : https://docs.allstore.com

---

## 📝 Licence

MIT License - © 2026 AllStore

---

## ✅ Checklist de Configuration

- [ ] Node.js 18+ installé
- [ ] MongoDB installé/configuré
- [ ] Fichier `.env` créé et rempli
- [ ] Email (Gmail) configuré
- [ ] OAuth Google configuré
- [ ] OAuth Facebook configuré
- [ ] Stripe configuré
- [ ] Compte admin créé
- [ ] Serveur démarre sans erreur
- [ ] API répond sur /api/health

---

**Fait avec ❤️ par l'équipe AllStore**

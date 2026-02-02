# 🚀 GUIDE DE DÉMARRAGE RAPIDE - ALLSTORE

## ⚡ En 5 Minutes

Ce guide vous permet de lancer AllStore en quelques minutes !

---

## 📋 Checklist Préalable

Assurez-vous d'avoir installé :

```bash
✅ Node.js v18+     → node --version
✅ npm v9+          → npm --version
✅ MongoDB          → mongod --version (ou compte MongoDB Atlas)
✅ Git              → git --version
```

---

## 🎯 Installation Express

### Étape 1 : Cloner et installer (2 min)

```bash
# 1. Cloner le projet
git clone https://github.com/votre-repo/allstore.git
cd allstore

# 2. Installer les dépendances
npm install
```

### Étape 2 : Configuration minimale (2 min)

```bash
# 1. Créer le fichier .env
cp .env.example .env

# 2. Éditer .env avec vos valeurs MINIMALES
nano .env  # ou code .env
```

**Configuration minimale requise :**

```env
# MongoDB (utilisez l'une de ces options)
MONGODB_URI=mongodb://localhost:27017/allstore
# OU pour MongoDB Atlas :
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/allstore

# JWT Secret (générez un secret sécurisé)
JWT_SECRET=VotreSecretJWTUltraSecurise123456789

# Email (Gmail - optionnel pour test)
EMAIL_USER=votre.email@gmail.com
EMAIL_PASSWORD=votre_mot_de_passe_application
```

> 💡 **Astuce** : Vous pouvez laisser OAuth et les paiements pour plus tard !

### Étape 3 : Démarrer (1 min)

```bash
# 1. Créer le compte admin
npm run seed:admin

# 2. (Optionnel) Ajouter des produits de test
npm run seed

# 3. Démarrer le serveur
npm run dev
```

Le serveur démarre sur **http://localhost:5000** ✅

---

## 🎉 C'est Prêt !

### Tester l'API

```bash
curl http://localhost:5000/api/health
```

Vous devriez voir :
```json
{
  "success": true,
  "message": "AllStore API is running"
}
```

### Se connecter en tant qu'Admin

1. **Frontend** : Ouvrez `http://localhost:3000/admin`
2. **Identifiants** :
   - Email : `admin@allstore.com`
   - Mot de passe : `Admin@123456`

---

## 🔧 Configuration Avancée (Optionnel)

### OAuth Google (5 min)

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un projet
3. Activez Google+ API
4. Créez des identifiants OAuth 2.0
5. Ajoutez dans `.env` :

```env
GOOGLE_CLIENT_ID=votre-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### OAuth Facebook (5 min)

1. Allez sur [Facebook Developers](https://developers.facebook.com/)
2. Créez une application
3. Configurez Facebook Login
4. Ajoutez dans `.env` :

```env
FACEBOOK_APP_ID=votre-app-id
FACEBOOK_APP_SECRET=votre-secret
FACEBOOK_CALLBACK_URL=http://localhost:5000/api/auth/facebook/callback
```

### Email avec Gmail (3 min)

1. Allez sur https://myaccount.google.com/apppasswords
2. Créez un mot de passe d'application
3. Ajoutez dans `.env` :

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre.email@gmail.com
EMAIL_PASSWORD=le_mot_de_passe_genere
```

### Stripe (Cartes bancaires) (5 min)

1. Créez un compte sur [Stripe](https://stripe.com/)
2. Récupérez vos clés de test
3. Ajoutez dans `.env` :

```env
STRIPE_SECRET_KEY=sk_test_votre_cle
STRIPE_PUBLIC_KEY=pk_test_votre_cle
```

---

## 📱 Tester avec le Frontend

### Option 1 : Serveur Simple

```bash
# Dans le dossier public/
cd public
python -m http.server 3000
# OU
npx serve -p 3000
```

Ouvrez **http://localhost:3000**

### Option 2 : Live Server (VS Code)

1. Installez l'extension "Live Server"
2. Clic droit sur `index.html` → "Open with Live Server"

---

## 🧪 Tester l'API avec Postman/Insomnia

### Inscription
```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "firstname": "Test",
  "lastname": "User",
  "email": "test@example.com",
  "phone": "+22670123456",
  "password": "password123"
}
```

### Connexion
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

Copiez le `token` reçu.

### Obtenir mon profil (avec token)
```http
GET http://localhost:5000/api/auth/me
Authorization: Bearer VOTRE_TOKEN_ICI
```

---

## 🎯 Commandes Utiles

```bash
# Développement (auto-reload)
npm run dev

# Production
npm start

# Créer un admin
npm run seed:admin

# Peupler avec des données de test
npm run seed

# Tests
npm test
```

---

## 📚 Documentation Complète

Pour plus de détails, consultez :
- **README_COMPLETE.md** - Documentation complète
- **API.md** - Documentation de l'API
- **DEPLOYMENT.md** - Guide de déploiement

---

## 🆘 Problèmes Courants

### Erreur : "Cannot connect to MongoDB"

**Solution** :
```bash
# Vérifier que MongoDB tourne
mongod

# OU utiliser MongoDB Atlas (cloud gratuit)
# Changez MONGODB_URI dans .env
```

### Erreur : "Port 5000 already in use"

**Solution** :
```bash
# Changer le port dans .env
PORT=5001
```

### Emails ne s'envoient pas

**Solution** :
- Vérifiez EMAIL_USER et EMAIL_PASSWORD dans `.env`
- Utilisez un mot de passe d'application Gmail (pas votre mot de passe normal)
- Testez avec : https://myaccount.google.com/apppasswords

### OAuth ne fonctionne pas

**Solution** :
- Vérifiez que les URLs de callback sont correctes
- Dans Google/Facebook, ajoutez les domaines autorisés
- En développement, utilisez `http://localhost:5000` (pas `127.0.0.1`)

---

## 🎊 Prochaines Étapes

Vous avez AllStore qui tourne ? Génial ! 🎉

Maintenant :

1. ✅ Explorez le panel admin : `http://localhost:3000/admin`
2. ✅ Créez vos premiers produits
3. ✅ Testez une commande complète
4. ✅ Configurez les paiements
5. ✅ Personnalisez le design
6. ✅ Déployez en production !

---

## 📞 Support

Besoin d'aide ?

- 📧 Email : support@allstore.com
- 💬 WhatsApp : +226 70 12 34 56
- 📖 Docs : https://docs.allstore.com

---

**Fait avec ❤️ pour l'Afrique**

Bonne vente ! 🛍️

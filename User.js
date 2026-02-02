// ============================================
// USER MODEL - MongoDB Schema
// ============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const validator = require('validator');

const UserSchema = new mongoose.Schema({
  // Informations personnelles
  firstname: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
    minlength: [2, 'Le prénom doit contenir au moins 2 caractères'],
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  
  lastname: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    minlength: [2, 'Le nom doit contenir au moins 2 caractères'],
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: [validator.isEmail, 'Email invalide']
  },
  
  phone: {
    type: String,
    required: [true, 'Le téléphone est requis'],
    trim: true,
    validate: {
      validator: function(v) {
        // Format international: +226XXXXXXXX
        return /^\+?[0-9]{6,15}$/.test(v.replace(/[\s\-()]/g, ''));
      },
      message: 'Numéro de téléphone invalide'
    }
  },
  
  password: {
    type: String,
    required: function() {
      return !this.provider || this.provider === 'local';
    },
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
    select: false // Ne pas retourner le password par défaut
  },
  
  // Rôle et permissions
  role: {
    type: String,
    enum: ['client', 'admin', 'super-admin'],
    default: 'client'
  },
  
  // Vérification email
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  emailVerificationToken: String,
  emailVerificationExpire: Date,
  
  // Réinitialisation mot de passe
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  
  // OAuth - Provider (google, facebook, local)
  provider: {
    type: String,
    enum: ['local', 'google', 'facebook'],
    default: 'local'
  },
  
  providerId: String,
  
  // Avatar
  avatar: {
    type: String,
    default: function() {
      // Generate default avatar with initials
      return `https://ui-avatars.com/api/?name=${this.firstname}+${this.lastname}&background=d4a853&color=0a0a0a&size=200`;
    }
  },
  
  // Adresse de livraison par défaut
  defaultAddress: {
    street: String,
    city: String,
    postalCode: String,
    country: { type: String, default: 'Burkina Faso' },
    region: String
  },
  
  // Adresses multiples
  addresses: [{
    label: String, // Ex: "Maison", "Bureau"
    street: String,
    city: String,
    postalCode: String,
    country: String,
    region: String,
    isDefault: { type: Boolean, default: false }
  }],
  
  // Liste de souhaits
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  
  // Panier
  cart: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'La quantité minimale est 1']
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Préférences
  preferences: {
    newsletter: { type: Boolean, default: true },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: 'fr' },
    currency: { type: String, default: 'FCFA' }
  },
  
  // Sécurité
  loginAttempts: {
    type: Number,
    default: 0
  },
  
  lockUntil: Date,
  
  lastLogin: Date,
  
  // Métadonnées
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ============================================
// INDEXES
// ============================================

UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });

// ============================================
// VIRTUALS
// ============================================

// Nom complet
UserSchema.virtual('fullname').get(function() {
  return `${this.firstname} ${this.lastname}`;
});

// Nombre d'articles dans le panier
UserSchema.virtual('cartItemsCount').get(function() {
  return this.cart.reduce((total, item) => total + item.quantity, 0);
});

// Compte verrouillé?
UserSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// ============================================
// MIDDLEWARE
// ============================================

// Hash password avant save
UserSchema.pre('save', async function(next) {
  // Si le password n'a pas été modifié, continuer
  if (!this.isModified('password')) {
    return next();
  }
  
  // Hash le password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  
  next();
});

// Nettoyer les données sensibles avant de retourner
UserSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerificationToken;
  delete user.emailVerificationExpire;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  delete user.loginAttempts;
  delete user.lockUntil;
  return user;
};

// ============================================
// METHODS
// ============================================

// Comparer password
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Générer JWT token
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { 
      id: this._id,
      role: this.role,
      email: this.email
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Générer token de vérification d'email
UserSchema.methods.getEmailVerificationToken = function() {
  // Générer token
  const verificationToken = crypto.randomBytes(32).toString('hex');
  
  // Hash et set
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');
  
  // Expiration: 24 heures
  this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000;
  
  return verificationToken;
};

// Générer token de réinitialisation de mot de passe
UserSchema.methods.getResetPasswordToken = function() {
  // Générer token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Hash et set
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  // Expiration: 1 heure
  this.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
  
  return resetToken;
};

// Incrémenter tentatives de connexion
UserSchema.methods.incLoginAttempts = function() {
  // Si on a un lock et qu'il est expiré, reset
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }
  
  // Sinon, incrémenter
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock le compte après 5 tentatives (15 minutes)
  const maxAttempts = 5;
  const lockTime = 15 * 60 * 1000; // 15 minutes
  
  if (this.loginAttempts + 1 >= maxAttempts && !this.lockUntil) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }
  
  return this.updateOne(updates);
};

// Reset tentatives de connexion
UserSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { loginAttempts: 0, lastLogin: Date.now() },
    $unset: { lockUntil: 1 }
  });
};

// ============================================
// STATICS
// ============================================

// Créer un admin
UserSchema.statics.createAdmin = async function(userData) {
  const admin = await this.create({
    ...userData,
    role: 'admin',
    isEmailVerified: true
  });
  return admin;
};

// Trouver par email
UserSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// ============================================
// EXPORT
// ============================================

module.exports = mongoose.model('User', UserSchema);

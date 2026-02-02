// ============================================
// PRODUCT MODEL - MongoDB Schema
// ============================================

const mongoose = require('mongoose');
const slugify = require('slugify');

const ProductSchema = new mongoose.Schema({
  // Informations de base
  title: {
    type: String,
    required: [true, 'Le titre du produit est requis'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  
  slug: {
    type: String,
    unique: true
  },
  
  description: {
    type: String,
    required: [true, 'La description est requise'],
    maxlength: [5000, 'La description ne peut pas dépasser 5000 caractères']
  },
  
  shortDescription: {
    type: String,
    maxlength: [500, 'La description courte ne peut pas dépasser 500 caractères']
  },
  
  // Catégorie et tags
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: [
      'Smartphones',
      'Ordinateurs',
      'Tablettes',
      'Audio',
      'Photo & Vidéo',
      'Gaming',
      'Montres',
      'Montres Connectées',
      'Mode Homme',
      'Mode Femme',
      'Chaussures',
      'Accessoires',
      'Parfums',
      'Bijoux',
      'Électronique',
      'Maison',
      'Sports',
      'Autre'
    ]
  },
  
  subcategory: String,
  
  tags: [String],
  
  // Prix
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  
  oldPrice: {
    type: Number,
    min: [0, 'Le prix ne peut pas être négatif']
  },
  
  discount: {
    type: Number,
    min: [0, 'La réduction ne peut pas être négative'],
    max: [100, 'La réduction ne peut pas dépasser 100%']
  },
  
  // Stock
  stock: {
    type: Number,
    required: [true, 'Le stock est requis'],
    min: [0, 'Le stock ne peut pas être négatif'],
    default: 0
  },
  
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  
  // Images
  images: [{
    url: {
      type: String,
      required: true
    },
    public_id: String,
    alt: String,
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  
  // Badge (flash, new, top, discount)
  badge: {
    type: String,
    enum: ['flash', 'new', 'top', 'discount', null],
    default: null
  },
  
  // Caractéristiques techniques
  specifications: [{
    label: String,
    value: String
  }],
  
  // Variantes (couleurs, tailles, etc.)
  variants: [{
    type: {
      type: String, // 'color', 'size', etc.
      required: true
    },
    name: String,
    value: String,
    priceModifier: {
      type: Number,
      default: 0
    },
    stockModifier: {
      type: Number,
      default: 0
    },
    image: String
  }],
  
  // Évaluations
  rating: {
    type: Number,
    default: 4.5,
    min: [0, 'La note ne peut pas être inférieure à 0'],
    max: [5, 'La note ne peut pas dépasser 5']
  },
  
  numReviews: {
    type: Number,
    default: 0
  },
  
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: String,
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      required: true,
      maxlength: 1000
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Informations de livraison
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: {
      type: String,
      default: 'cm'
    }
  },
  
  weight: {
    value: Number,
    unit: {
      type: String,
      default: 'kg'
    }
  },
  
  // SEO
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],
  
  // Statut
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  
  featured: {
    type: Boolean,
    default: false
  },
  
  // Vendeur
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Statistiques
  views: {
    type: Number,
    default: 0
  },
  
  sales: {
    type: Number,
    default: 0
  },
  
  // Dates
  publishedAt: Date,
  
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

ProductSchema.index({ title: 'text', description: 'text' });
ProductSchema.index({ category: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ rating: -1 });
ProductSchema.index({ sales: -1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ status: 1 });

// ============================================
// VIRTUALS
// ============================================

// En stock?
ProductSchema.virtual('inStock').get(function() {
  return this.stock > 0;
});

// Stock faible?
ProductSchema.virtual('isLowStock').get(function() {
  return this.stock > 0 && this.stock <= this.lowStockThreshold;
});

// Image principale
ProductSchema.virtual('mainImage').get(function() {
  const main = this.images.find(img => img.isMain);
  return main ? main.url : (this.images[0] ? this.images[0].url : null);
});

// Prix final (avec réduction)
ProductSchema.virtual('finalPrice').get(function() {
  if (this.discount && this.oldPrice) {
    return Math.round(this.price);
  }
  return this.price;
});

// Économie
ProductSchema.virtual('savings').get(function() {
  if (this.oldPrice && this.oldPrice > this.price) {
    return this.oldPrice - this.price;
  }
  return 0;
});

// ============================================
// MIDDLEWARE
// ============================================

// Générer slug avant save
ProductSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { 
      lower: true,
      strict: true,
      locale: 'fr'
    });
  }
  next();
});

// Calculer la réduction si oldPrice existe
ProductSchema.pre('save', function(next) {
  if (this.oldPrice && this.oldPrice > this.price) {
    this.discount = Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
  }
  next();
});

// Mettre à jour rating moyen
ProductSchema.methods.calculateAverageRating = function() {
  if (this.reviews.length === 0) {
    this.rating = 4.5;
    this.numReviews = 0;
  } else {
    const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
    this.rating = Math.round((sum / this.reviews.length) * 10) / 10;
    this.numReviews = this.reviews.length;
  }
  return this.save();
};

// ============================================
// STATICS
// ============================================

// Recherche avancée
ProductSchema.statics.searchProducts = function(query, filters = {}) {
  const searchQuery = {};
  
  // Texte
  if (query) {
    searchQuery.$text = { $search: query };
  }
  
  // Catégorie
  if (filters.category) {
    searchQuery.category = filters.category;
  }
  
  // Prix
  if (filters.minPrice || filters.maxPrice) {
    searchQuery.price = {};
    if (filters.minPrice) searchQuery.price.$gte = filters.minPrice;
    if (filters.maxPrice) searchQuery.price.$lte = filters.maxPrice;
  }
  
  // Rating
  if (filters.minRating) {
    searchQuery.rating = { $gte: filters.minRating };
  }
  
  // En stock seulement
  if (filters.inStockOnly) {
    searchQuery.stock = { $gt: 0 };
  }
  
  // Status
  searchQuery.status = filters.status || 'published';
  
  return this.find(searchQuery);
};

// Produits similaires
ProductSchema.statics.getSimilarProducts = function(productId, category, limit = 4) {
  return this.find({
    _id: { $ne: productId },
    category: category,
    status: 'published',
    stock: { $gt: 0 }
  })
  .limit(limit)
  .select('title price oldPrice images rating numReviews category');
};

// Produits tendance
ProductSchema.statics.getTrendingProducts = function(limit = 10) {
  return this.find({ status: 'published' })
    .sort({ sales: -1, rating: -1 })
    .limit(limit);
};

// ============================================
// EXPORT
// ============================================

module.exports = mongoose.model('Product', ProductSchema);

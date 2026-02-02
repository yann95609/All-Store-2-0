// ============================================
// ORDER MODEL - MongoDB Schema
// ============================================

const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  // Numéro de commande unique
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  
  // Utilisateur
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est requis']
  },
  
  // Informations client
  customerInfo: {
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  
  // Articles commandés
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    title: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: String,
    variant: {
      color: String,
      size: String
    }
  }],
  
  // Adresse de livraison
  shippingAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: String,
    country: { type: String, default: 'Burkina Faso' },
    region: String,
    additionalInfo: String
  },
  
  // Adresse de facturation (optionnelle, sinon = shipping)
  billingAddress: {
    street: String,
    city: String,
    postalCode: String,
    country: String,
    region: String
  },
  
  // Montants
  subtotal: {
    type: Number,
    required: true
  },
  
  shippingCost: {
    type: Number,
    default: 0
  },
  
  discount: {
    amount: { type: Number, default: 0 },
    code: String,
    percentage: Number
  },
  
  tax: {
    type: Number,
    default: 0
  },
  
  total: {
    type: Number,
    required: true
  },
  
  // Paiement
  paymentMethod: {
    type: String,
    enum: ['orange_money', 'moov_money', 'wave', 'card', 'paypal', 'cash_on_delivery'],
    required: [true, 'La méthode de paiement est requise']
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  
  paymentDetails: {
    transactionId: String,
    provider: String,
    paidAt: Date,
    paymentProof: String
  },
  
  // Statut de la commande
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending'
  },
  
  // Livraison
  shipping: {
    method: {
      type: String,
      enum: ['standard', 'express', 'pickup'],
      default: 'standard'
    },
    carrier: String,
    trackingNumber: String,
    estimatedDelivery: Date,
    shippedAt: Date,
    deliveredAt: Date
  },
  
  // Historique des statuts
  statusHistory: [{
    status: String,
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Notes
  customerNote: String,
  adminNote: String,
  
  // Annulation/Remboursement
  cancellation: {
    reason: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date
  },
  
  refund: {
    amount: Number,
    reason: String,
    refundedAt: Date,
    refundTransactionId: String
  },
  
  // Dates importantes
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  confirmedAt: Date,
  completedAt: Date
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ============================================
// INDEXES
// ============================================

OrderSchema.index({ orderNumber: 1 });
OrderSchema.index({ user: 1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ 'customerInfo.email': 1 });

// ============================================
// VIRTUALS
// ============================================

// Nombre total d'articles
OrderSchema.virtual('totalItems').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Commande payée?
OrderSchema.virtual('isPaid').get(function() {
  return this.paymentStatus === 'paid';
});

// Commande livrée?
OrderSchema.virtual('isDelivered').get(function() {
  return this.status === 'delivered';
});

// Peut être annulée?
OrderSchema.virtual('canBeCancelled').get(function() {
  return ['pending', 'confirmed'].includes(this.status);
});

// ============================================
// MIDDLEWARE
// ============================================

// Générer numéro de commande avant save
OrderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.orderNumber = `AS${timestamp}${random}`;
  }
  next();
});

// Ajouter au statut history
OrderSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({
      status: this.status,
      updatedAt: new Date()
    });
  }
  next();
});

// ============================================
// METHODS
// ============================================

// Confirmer la commande
OrderSchema.methods.confirm = function() {
  this.status = 'confirmed';
  this.confirmedAt = new Date();
  return this.save();
};

// Marquer comme payée
OrderSchema.methods.markAsPaid = function(transactionId, provider) {
  this.paymentStatus = 'paid';
  this.paymentDetails = {
    transactionId,
    provider,
    paidAt: new Date()
  };
  return this.save();
};

// Marquer comme expédiée
OrderSchema.methods.markAsShipped = function(trackingNumber, carrier) {
  this.status = 'shipped';
  this.shipping.trackingNumber = trackingNumber;
  this.shipping.carrier = carrier;
  this.shipping.shippedAt = new Date();
  return this.save();
};

// Marquer comme livrée
OrderSchema.methods.markAsDelivered = function() {
  this.status = 'delivered';
  this.shipping.deliveredAt = new Date();
  this.completedAt = new Date();
  return this.save();
};

// Annuler la commande
OrderSchema.methods.cancel = function(reason, userId) {
  if (!this.canBeCancelled) {
    throw new Error('Cette commande ne peut plus être annulée');
  }
  
  this.status = 'cancelled';
  this.cancellation = {
    reason,
    cancelledBy: userId,
    cancelledAt: new Date()
  };
  return this.save();
};

// Rembourser
OrderSchema.methods.refund = function(amount, reason, transactionId) {
  this.status = 'refunded';
  this.paymentStatus = 'refunded';
  this.refund = {
    amount: amount || this.total,
    reason,
    refundedAt: new Date(),
    refundTransactionId: transactionId
  };
  return this.save();
};

// ============================================
// STATICS
// ============================================

// Statistiques par période
OrderSchema.statics.getStats = async function(startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$total' },
        averageOrderValue: { $avg: '$total' },
        totalItems: { $sum: { $size: '$items' } }
      }
    }
  ]);
  
  return stats[0] || {
    totalOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    totalItems: 0
  };
};

// Commandes d'un utilisateur
OrderSchema.statics.getUserOrders = function(userId, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('items.product', 'title images');
};

// ============================================
// EXPORT
// ============================================

module.exports = mongoose.model('Order', OrderSchema);

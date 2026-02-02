// ============================================
// ADMIN CONTROLLER - Logique Administration
// ============================================

const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// ============================================
// DASHBOARD STATS
// ============================================

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

    // Stats générales
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments({ status: 'published' });
    const totalOrders = await Order.countDocuments();

    // Revenus
    const allOrders = await Order.find({ paymentStatus: 'paid' });
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);

    // Commandes du mois
    const monthlyOrders = await Order.find({
      createdAt: { $gte: startOfMonth },
      paymentStatus: 'paid'
    });
    const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + order.total, 0);

    // Commandes de la semaine
    const weeklyOrders = await Order.find({
      createdAt: { $gte: startOfWeek },
      paymentStatus: 'paid'
    });
    const weeklyRevenue = weeklyOrders.reduce((sum, order) => sum + order.total, 0);

    // Commandes en attente
    const pendingOrders = await Order.countDocuments({ status: 'pending' });

    // Produits en rupture
    const lowStockProducts = await Product.countDocuments({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    });

    // Top 5 produits vendus
    const topProducts = await Product.find({ status: 'published' })
      .sort({ sales: -1 })
      .limit(5)
      .select('title sales price images');

    // Commandes récentes
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'firstname lastname email')
      .select('orderNumber total status createdAt');

    res.status(200).json({
      success: true,
      stats: {
        overview: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalRevenue,
          pendingOrders,
          lowStockProducts
        },
        revenue: {
          total: totalRevenue,
          monthly: monthlyRevenue,
          weekly: weeklyRevenue
        },
        topProducts,
        recentOrders
      }
    });

  } catch (error) {
    console.error('❌ Erreur dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

// ============================================
// GESTION UTILISATEURS
// ============================================

exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { firstname: new RegExp(req.query.search, 'i') },
        { lastname: new RegExp(req.query.search, 'i') },
        { email: new RegExp(req.query.search, 'i') }
      ];
    }

    const users = await User.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      users
    });

  } catch (error) {
    console.error('❌ Erreur get all users:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('wishlist')
      .populate('cart.product');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Récupérer les commandes de l'utilisateur
    const orders = await Order.find({ user: req.params.id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      user,
      orders
    });

  } catch (error) {
    console.error('❌ Erreur get user:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const updates = {
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      phone: req.body.phone,
      role: req.body.role,
      isEmailVerified: req.body.isEmailVerified
    };

    // Remove undefined fields
    Object.keys(updates).forEach(key => 
      updates[key] === undefined && delete updates[key]
    );

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Utilisateur mis à jour',
      user
    });

  } catch (error) {
    console.error('❌ Erreur update user:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé'
    });

  } catch (error) {
    console.error('❌ Erreur delete user:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: error.message
    });
  }
};

// ============================================
// GESTION COMMANDES
// ============================================

exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const orders = await Order.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate('user', 'firstname lastname email');

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      orders
    });

  } catch (error) {
    console.error('❌ Erreur get all orders:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error('❌ Erreur get order:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, trackingNumber, carrier, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }

    // Mettre à jour le statut
    if (status) {
      order.status = status;
      
      // Actions selon le statut
      if (status === 'confirmed') {
        await order.confirm();
      } else if (status === 'shipped' && trackingNumber) {
        await order.markAsShipped(trackingNumber, carrier);
      } else if (status === 'delivered') {
        await order.markAsDelivered();
      }
    }

    // Ajouter une note dans l'historique
    if (note) {
      order.statusHistory.push({
        status: order.status,
        note,
        updatedBy: req.user.id
      });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Commande mise à jour',
      order
    });

  } catch (error) {
    console.error('❌ Erreur update order status:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

// ============================================
// GESTION PRODUITS
// ============================================

exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Filtres
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const products = await Product.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      products
    });

  } catch (error) {
    console.error('❌ Erreur get all products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create({
      ...req.body,
      vendor: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      product
    });

  } catch (error) {
    console.error('❌ Erreur create product:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création',
      error: error.message
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Produit mis à jour',
      product
    });

  } catch (error) {
    console.error('❌ Erreur update product:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Produit supprimé'
    });

  } catch (error) {
    console.error('❌ Erreur delete product:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: error.message
    });
  }
};

// ============================================
// PARAMÈTRES
// ============================================

exports.getSettings = async (req, res) => {
  try {
    // Vous pouvez créer un modèle Settings si nécessaire
    // Pour l'instant, retournons des paramètres par défaut
    res.status(200).json({
      success: true,
      settings: {
        storeName: 'AllStore',
        storeEmail: 'contact@allstore.com',
        storePhone: '+226 70 12 34 56',
        currency: 'FCFA',
        language: 'fr',
        shippingCost: 2500,
        freeShippingThreshold: 50000,
        taxRate: 0
      }
    });

  } catch (error) {
    console.error('❌ Erreur get settings:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    // Implémenter la logique de mise à jour des paramètres
    res.status(200).json({
      success: true,
      message: 'Paramètres mis à jour',
      settings: req.body
    });

  } catch (error) {
    console.error('❌ Erreur update settings:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

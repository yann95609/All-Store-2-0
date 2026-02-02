// ============================================
// ADMIN ROUTES - Panel d'administration
// ============================================

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getSettings,
  updateSettings
} = require('../controllers/adminController');

// Toutes les routes admin nécessitent authentification + rôle admin
const adminAuth = [protect, authorize('admin', 'super-admin')];

// ============================================
// DASHBOARD
// ============================================

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Obtenir les statistiques du dashboard
 * @access  Admin
 */
router.get('/dashboard/stats', adminAuth, getDashboardStats);

// ============================================
// GESTION UTILISATEURS
// ============================================

/**
 * @route   GET /api/admin/users
 * @desc    Obtenir tous les utilisateurs
 * @access  Admin
 */
router.get('/users', adminAuth, getAllUsers);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Obtenir un utilisateur par ID
 * @access  Admin
 */
router.get('/users/:id', adminAuth, getUserById);

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Mettre à jour un utilisateur
 * @access  Admin
 */
router.put('/users/:id', adminAuth, updateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Supprimer un utilisateur
 * @access  Admin
 */
router.delete('/users/:id', adminAuth, deleteUser);

// ============================================
// GESTION COMMANDES
// ============================================

/**
 * @route   GET /api/admin/orders
 * @desc    Obtenir toutes les commandes
 * @access  Admin
 */
router.get('/orders', adminAuth, getAllOrders);

/**
 * @route   GET /api/admin/orders/:id
 * @desc    Obtenir une commande par ID
 * @access  Admin
 */
router.get('/orders/:id', adminAuth, getOrderById);

/**
 * @route   PUT /api/admin/orders/:id/status
 * @desc    Mettre à jour le statut d'une commande
 * @access  Admin
 */
router.put('/orders/:id/status', adminAuth, updateOrderStatus);

// ============================================
// GESTION PRODUITS
// ============================================

/**
 * @route   GET /api/admin/products
 * @desc    Obtenir tous les produits (admin view)
 * @access  Admin
 */
router.get('/products', adminAuth, getAllProducts);

/**
 * @route   POST /api/admin/products
 * @desc    Créer un nouveau produit
 * @access  Admin
 */
router.post('/products', adminAuth, createProduct);

/**
 * @route   PUT /api/admin/products/:id
 * @desc    Mettre à jour un produit
 * @access  Admin
 */
router.put('/products/:id', adminAuth, updateProduct);

/**
 * @route   DELETE /api/admin/products/:id
 * @desc    Supprimer un produit
 * @access  Admin
 */
router.delete('/products/:id', adminAuth, deleteProduct);

// ============================================
// PARAMÈTRES
// ============================================

/**
 * @route   GET /api/admin/settings
 * @desc    Obtenir les paramètres de la plateforme
 * @access  Admin
 */
router.get('/settings', adminAuth, getSettings);

/**
 * @route   PUT /api/admin/settings
 * @desc    Mettre à jour les paramètres
 * @access  Admin
 */
router.put('/settings', adminAuth, updateSettings);

module.exports = router;

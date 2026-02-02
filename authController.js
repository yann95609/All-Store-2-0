// ============================================
// AUTH CONTROLLER - Authentication Logic
// ============================================

const User = require('../models/User');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const ErrorResponse = require('../utils/errorResponse');

// ============================================
// @desc    Inscription
// @route   POST /api/auth/register
// @access  Public
// ============================================
exports.register = async (req, res, next) => {
  try {
    const { firstname, lastname, email, phone, password } = req.body;

    // Validation
    if (!firstname || !lastname || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis'
      });
    }

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé'
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      firstname,
      lastname,
      email,
      phone,
      password,
      provider: 'local'
    });

    // Générer token de vérification d'email
    const verificationToken = user.getEmailVerificationToken();
    await user.save();

    // Envoyer l'email de vérification
    const verificationUrl = `${process.env.EMAIL_VERIFY_URL}/${verificationToken}`;
    
    try {
      await sendEmail({
        to: user.email,
        subject: 'Vérifiez votre email - AllStore',
        template: 'emailVerification',
        context: {
          firstname: user.firstname,
          verificationUrl,
          year: new Date().getFullYear()
        }
      });

      // Envoyer aussi l'email de bienvenue
      await sendEmail({
        to: user.email,
        subject: 'Bienvenue sur AllStore ! 🎉',
        template: 'welcome',
        context: {
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          phone: user.phone,
          promoCode: 'BIENVENUE10',
          year: new Date().getFullYear()
        }
      });

      console.log('✅ Emails envoyés avec succès');
    } catch (emailError) {
      console.error('❌ Erreur envoi email:', emailError);
      // Continue même si l'email échoue
    }

    // Générer JWT token
    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      message: 'Inscription réussie ! Veuillez vérifier votre email.',
      token,
      user: {
        id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    });

  } catch (error) {
    console.error('❌ Erreur inscription:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'inscription',
      error: error.message
    });
  }
};

// ============================================
// @desc    Connexion
// @route   POST /api/auth/login
// @access  Public
// ============================================
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      });
    }

    // Trouver l'utilisateur avec le password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier si le compte est verrouillé
    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        message: 'Compte temporairement verrouillé. Réessayez dans 15 minutes.'
      });
    }

    // Vérifier le mot de passe
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Incrémenter les tentatives échouées
      await user.incLoginAttempts();
      
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Reset des tentatives de connexion
    await user.resetLoginAttempts();

    // Générer JWT token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('❌ Erreur connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion',
      error: error.message
    });
  }
};

// ============================================
// @desc    Déconnexion
// @route   GET /api/auth/logout
// @access  Private
// ============================================
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Déconnexion réussie'
  });
};

// ============================================
// @desc    Vérifier l'email
// @route   GET /api/auth/verify-email/:token
// @access  Public
// ============================================
exports.verifyEmail = async (req, res) => {
  try {
    // Hasher le token reçu
    const emailVerificationToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Trouver l'utilisateur avec ce token
    const user = await User.findOne({
      emailVerificationToken,
      emailVerificationExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }

    // Vérifier l'email
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email vérifié avec succès !'
    });

  } catch (error) {
    console.error('❌ Erreur vérification email:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification',
      error: error.message
    });
  }
};

// ============================================
// @desc    Renvoyer email de vérification
// @route   POST /api/auth/resend-verification
// @access  Public
// ============================================
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email déjà vérifié'
      });
    }

    // Générer nouveau token
    const verificationToken = user.getEmailVerificationToken();
    await user.save();

    // Envoyer l'email
    const verificationUrl = `${process.env.EMAIL_VERIFY_URL}/${verificationToken}`;
    
    await sendEmail({
      to: user.email,
      subject: 'Vérifiez votre email - AllStore',
      template: 'emailVerification',
      context: {
        firstname: user.firstname,
        verificationUrl,
        year: new Date().getFullYear()
      }
    });

    res.status(200).json({
      success: true,
      message: 'Email de vérification renvoyé'
    });

  } catch (error) {
    console.error('❌ Erreur renvoi email:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du renvoi',
      error: error.message
    });
  }
};

// ============================================
// @desc    Mot de passe oublié
// @route   POST /api/auth/forgot-password
// @access  Public
// ============================================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Aucun compte avec cet email'
      });
    }

    // Générer token de reset
    const resetToken = user.getResetPasswordToken();
    await user.save();

    // URL de reset
    const resetUrl = `${process.env.PASSWORD_RESET_URL}/${resetToken}`;

    // Envoyer l'email
    await sendEmail({
      to: user.email,
      subject: 'Réinitialisation de mot de passe - AllStore',
      template: 'passwordReset',
      context: {
        firstname: user.firstname,
        resetUrl,
        year: new Date().getFullYear()
      }
    });

    res.status(200).json({
      success: true,
      message: 'Email de réinitialisation envoyé'
    });

  } catch (error) {
    console.error('❌ Erreur mot de passe oublié:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi',
      error: error.message
    });
  }
};

// ============================================
// @desc    Réinitialiser le mot de passe
// @route   PUT /api/auth/reset-password/:token
// @access  Public
// ============================================
exports.resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    // Hasher le token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Trouver l'utilisateur
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }

    // Définir le nouveau mot de passe
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    // Générer nouveau token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès',
      token
    });

  } catch (error) {
    console.error('❌ Erreur reset password:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réinitialisation',
      error: error.message
    });
  }
};

// ============================================
// @desc    Obtenir utilisateur connecté
// @route   GET /api/auth/me
// @access  Private
// ============================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('wishlist')
      .populate('cart.product');

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error('❌ Erreur get me:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération',
      error: error.message
    });
  }
};

// ============================================
// @desc    Mettre à jour le profil
// @route   PUT /api/auth/profile
// @access  Private
// ============================================
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      phone: req.body.phone,
      defaultAddress: req.body.defaultAddress,
      preferences: req.body.preferences
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(
      req.user.id,
      fieldsToUpdate,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profil mis à jour',
      user
    });

  } catch (error) {
    console.error('❌ Erreur update profile:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

// ============================================
// @desc    Changer le mot de passe
// @route   PUT /api/auth/change-password
// @access  Private
// ============================================
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Mots de passe requis'
      });
    }

    // Trouver l'utilisateur avec password
    const user = await User.findById(req.user.id).select('+password');

    // Vérifier le mot de passe actuel
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();

    // Générer nouveau token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Mot de passe changé avec succès',
      token
    });

  } catch (error) {
    console.error('❌ Erreur change password:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du changement',
      error: error.message
    });
  }
};

// ============================================
// SCRIPT - Créer un compte administrateur
// ============================================

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdmin = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/allstore', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✅ Connecté à MongoDB');

    // Vérifier si un admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      console.log('⚠️  Un compte admin existe déjà !');
      console.log(`   Email: ${existingAdmin.email}`);
      
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });

      readline.question('\nVoulez-vous en créer un nouveau ? (o/n): ', async (answer) => {
        if (answer.toLowerCase() !== 'o') {
          console.log('❌ Création annulée');
          process.exit(0);
        }

        readline.close();
        await createNewAdmin();
      });

      return;
    }

    await createNewAdmin();

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
};

const createNewAdmin = async () => {
  try {
    // Données de l'admin par défaut (depuis .env ou valeurs par défaut)
    const adminData = {
      firstname: process.env.ADMIN_FIRSTNAME || 'Admin',
      lastname: process.env.ADMIN_LASTNAME || 'AllStore',
      email: process.env.ADMIN_EMAIL || 'admin@allstore.com',
      phone: process.env.ADMIN_PHONE || '+22670123456',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      role: 'admin',
      isEmailVerified: true
    };

    // Créer l'admin
    const admin = await User.create(adminData);

    console.log('\n╔═══════════════════════════════════════════╗');
    console.log('║                                           ║');
    console.log('║   ✅  COMPTE ADMIN CRÉÉ AVEC SUCCÈS      ║');
    console.log('║                                           ║');
    console.log('╚═══════════════════════════════════════════╝\n');
    
    console.log('📋 Informations de connexion :');
    console.log('─'.repeat(45));
    console.log(`   Email     : ${admin.email}`);
    console.log(`   Mot de passe : ${adminData.password}`);
    console.log(`   Rôle      : ${admin.role}`);
    console.log('─'.repeat(45));
    
    console.log('\n⚠️  IMPORTANT : Changez ce mot de passe après la première connexion!\n');
    
    console.log('🌐 URLs d\'accès :');
    console.log(`   API     : http://localhost:${process.env.PORT || 5000}/api`);
    console.log(`   Admin   : http://localhost:3000/admin\n`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Erreur création admin:', error);
    process.exit(1);
  }
};

// Exécuter le script
createAdmin();

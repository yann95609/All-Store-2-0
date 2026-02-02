// ============================================
// EMAIL UTILITY - Send Emails with Templates
// ============================================

const nodemailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');

// Configuration du transporteur
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Vérifier la connexion
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Erreur configuration email:', error);
  } else {
    console.log('✅ Service email prêt');
  }
});

/**
 * Envoyer un email
 * @param {Object} options - Options d'envoi
 * @param {string} options.to - Destinataire
 * @param {string} options.subject - Sujet
 * @param {string} options.template - Nom du template EJS
 * @param {Object} options.context - Variables pour le template
 */
const sendEmail = async (options) => {
  try {
    let html;

    // Si template spécifié, utiliser EJS
    if (options.template) {
      const templatePath = path.join(
        __dirname,
        '../templates/emails',
        `${options.template}.ejs`
      );
      
      html = await ejs.renderFile(templatePath, options.context || {});
    } else {
      html = options.html || options.text;
    }

    // Options d'email
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'AllStore <noreply@allstore.com>',
      to: options.to,
      subject: options.subject,
      html,
      ...(options.text && { text: options.text })
    };

    // Envoyer l'email
    const info = await transporter.sendMail(mailOptions);

    console.log('✅ Email envoyé:', info.messageId);
    return info;

  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
    throw new Error('Échec de l\'envoi de l\'email');
  }
};

module.exports = sendEmail;

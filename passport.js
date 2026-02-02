// ============================================
// PASSPORT CONFIGURATION
// OAuth Google & Facebook
// ============================================

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const User = require('../models/User');

// ============================================
// JWT STRATEGY
// ============================================

const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET
};

passport.use(new JwtStrategy(jwtOptions, async (payload, done) => {
  try {
    const user = await User.findById(payload.id);
    
    if (user) {
      return done(null, user);
    }
    
    return done(null, false);
  } catch (error) {
    return done(error, false);
  }
}));

// ============================================
// GOOGLE OAUTH STRATEGY
// ============================================

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Vérifier si l'utilisateur existe déjà
      let user = await User.findOne({ 
        $or: [
          { providerId: profile.id, provider: 'google' },
          { email: profile.emails[0].value }
        ]
      });

      if (user) {
        // Mettre à jour les infos si nécessaire
        if (!user.providerId) {
          user.provider = 'google';
          user.providerId = profile.id;
          user.isEmailVerified = true; // Google vérifie l'email
          await user.save();
        }
        
        return done(null, user);
      }

      // Créer un nouvel utilisateur
      user = await User.create({
        firstname: profile.name.givenName,
        lastname: profile.name.familyName,
        email: profile.emails[0].value,
        phone: '+000000000000', // Téléphone par défaut (à compléter)
        provider: 'google',
        providerId: profile.id,
        isEmailVerified: true,
        avatar: profile.photos[0]?.value || undefined
      });

      return done(null, user);

    } catch (error) {
      return done(error, false);
    }
  }));
}

// ============================================
// FACEBOOK OAUTH STRATEGY
// ============================================

if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || '/api/auth/facebook/callback',
    profileFields: ['id', 'emails', 'name', 'picture.type(large)']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // Vérifier si l'utilisateur existe déjà
      let user = await User.findOne({ 
        $or: [
          { providerId: profile.id, provider: 'facebook' },
          { email: profile.emails[0].value }
        ]
      });

      if (user) {
        // Mettre à jour les infos si nécessaire
        if (!user.providerId) {
          user.provider = 'facebook';
          user.providerId = profile.id;
          user.isEmailVerified = true;
          await user.save();
        }
        
        return done(null, user);
      }

      // Créer un nouvel utilisateur
      user = await User.create({
        firstname: profile.name.givenName,
        lastname: profile.name.familyName,
        email: profile.emails[0].value,
        phone: '+000000000000', // Téléphone par défaut (à compléter)
        provider: 'facebook',
        providerId: profile.id,
        isEmailVerified: true,
        avatar: profile.photos[0]?.value || undefined
      });

      return done(null, user);

    } catch (error) {
      return done(error, false);
    }
  }));
}

// ============================================
// SERIALIZE/DESERIALIZE USER
// ============================================

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;

require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  
  db: {
    uri: process.env.MONGO_URI || 'mongodb+srv://svsaket123_db_user:UpZVFiZxkU9LzHoS@cluster0.swx7gvc.mongodb.net/',
  },

  security: {
    jwtSecret: process.env.JWT_SECRET || 'finflow_super_secret_jwt_key_2026',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    bcryptSaltRounds: 10,
  },

  cors: {
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  },

  integrations: {
    syncApiKey: process.env.EXTERNAL_SYNC_API_KEY || 'finflow_sync_token_secret',
  }
};

module.exports = config;

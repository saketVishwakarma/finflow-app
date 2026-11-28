const mongoose = require('mongoose');
const config = require('./env.config');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.db.uri);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

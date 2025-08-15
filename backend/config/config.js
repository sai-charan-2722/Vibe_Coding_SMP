const config = {
  development: {
    PORT: process.env.PORT || 5000,
    // MongoDB Connection Options:
    // Option 1: Local MongoDB (requires MongoDB installed and running)
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_management',
    
    // Option 2: MongoDB Atlas (Cloud - Recommended)
    // Replace the above line with your Atlas connection string:
    // MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/scholarship_management?retryWrites=true&w=majority',
    
    JWT_SECRET: process.env.JWT_SECRET || 'scholarship_jwt_secret_2024_change_in_production',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
    UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',
    CORS_ALLOWED_ORIGIN: process.env.CORS_ALLOWED_ORIGIN || 'http://localhost:4200'
  },
  production: {
    PORT: process.env.PORT || 5000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_management',
    JWT_SECRET: process.env.JWT_SECRET || 'scholarship_jwt_secret_2024_change_in_production',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
    UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads'
  }
};

const currentConfig = config[process.env.NODE_ENV || 'development'];

module.exports = currentConfig; 
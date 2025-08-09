#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🎓 Student Scholarship Management System Setup\n');

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function setup() {
  try {
    console.log('This script will help you set up the basic configuration for your project.\n');

    // Ask for MongoDB setup preference
    const mongoChoice = await askQuestion(
      '📊 Choose MongoDB setup:\n' +
      '1. Local MongoDB (requires MongoDB installed)\n' +
      '2. MongoDB Atlas (cloud, recommended)\n' +
      'Enter choice (1 or 2): '
    );

    let mongoUri = 'mongodb://localhost:27017/scholarship_management';
    
    if (mongoChoice === '2') {
      mongoUri = await askQuestion(
        '\n🌐 Enter your MongoDB Atlas connection string: '
      );
    }

    // Ask for JWT secret
    const jwtSecret = await askQuestion(
      '\n🔐 Enter a secure JWT secret (or press Enter for default): '
    ) || 'scholarship_jwt_secret_2024_change_in_production';

    // Ask for port
    const port = await askQuestion(
      '\n🚪 Enter backend port (or press Enter for 5000): '
    ) || '5000';

    // Create .env content
    const envContent = `# MongoDB Configuration
MONGODB_URI=${mongoUri}

# JWT Configuration
JWT_SECRET=${jwtSecret}
JWT_EXPIRE=7d

# Server Configuration
PORT=${port}
NODE_ENV=development

# File Upload Configuration
UPLOAD_PATH=./uploads

# Rate Limiting Configuration
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

    // Write .env file
    const envPath = path.join(__dirname, 'backend', '.env');
    fs.writeFileSync(envPath, envContent);
    console.log(`\n✅ Created .env file at ${envPath}`);

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, 'backend', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log(`✅ Created uploads directory at ${uploadsDir}`);
    }

    console.log('\n🎉 Setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Install dependencies: npm install');
    console.log('2. Install backend dependencies: cd backend && npm install');
    console.log('3. Install frontend dependencies: cd frontend && npm install');
    console.log('4. Start the application: npm run dev');
    console.log('\n📚 For more details, see README.md');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

// Check if script is run directly
if (require.main === module) {
  setup();
}

module.exports = setup; 
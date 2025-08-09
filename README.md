# Student Scholarship Management System

A full-stack web application built with the MEAN stack (MongoDB, Express.js, Angular, Node.js) for managing scholarship applications and approvals.

## 🌟 Features

### For Students:
- **User Registration & Login**: Secure authentication system
- **Scholarship Application**: Apply for scholarships with document upload
- **Application Status Tracking**: View real-time status of applications
- **Profile Management**: Update personal and academic information
- **Dashboard**: Overview of application statistics

### For Administrators:
- **Application Management**: View, approve, or reject scholarship applications
- **Student Management**: View and manage student profiles
- **Analytics Dashboard**: Comprehensive statistics and reports
- **Bulk Operations**: Efficiently manage multiple applications
- **Document Review**: Access and review submitted documents

## 🏗️ Project Structure

```
├── backend/                 # Node.js + Express.js API
│   ├── config/             # Configuration files
│   ├── middleware/         # Authentication & error handling
│   ├── models/            # MongoDB schemas (User, Scholarship)
│   ├── routes/            # API routes (auth, scholarship, admin)
│   ├── utils/             # Helper functions & file upload
│   ├── uploads/           # File storage directory
│   └── server.js          # Main server file
├── frontend/               # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/      # Authentication module
│   │   │   ├── student/   # Student portal module
│   │   │   ├── admin/     # Admin portal module
│   │   │   ├── shared/    # Shared components
│   │   │   └── core/      # Core services & guards
│   │   └── assets/        # Static assets
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **Angular CLI** (v17 or higher)
- **npm** or **yarn**

### Installation Steps

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd student-scholarship-management
```

#### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment configuration (copy from example)
# Create a .env file with the following variables:
# NODE_ENV=development
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/scholarship_management
# JWT_SECRET=your_jwt_secret_key_here
# JWT_EXPIRE=7d
# UPLOAD_PATH=./uploads

# Start MongoDB service (if running locally)
# mongod

# Start the backend server
npm run dev
```

The backend server will run on `http://localhost:5000`

#### 3. Frontend Setup
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Install Angular CLI globally (if not already installed)
npm install -g @angular/cli

# Start the Angular development server
npm start
```

The frontend application will run on `http://localhost:4200`

#### 4. Quick Setup (Recommended)
```bash
# Run the interactive setup script
npm run setup

# Install all dependencies
npm run install-all

# Start both servers
npm run dev
```

#### 5. Manual Setup (Alternative)
```bash
# From the root directory
npm install
npm run dev
```

This will start both backend and frontend servers simultaneously.

## 🔧 Configuration

### Backend Configuration

Create a `.env` file in the `backend` directory with the following variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/scholarship_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
UPLOAD_PATH=./uploads
```

### MongoDB Setup

1. **Local MongoDB**: Install MongoDB on your system and start the service
2. **MongoDB Atlas**: Use MongoDB cloud service
   - Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Get your connection string and update `MONGODB_URI` in `.env`

### File Upload Configuration

The application supports file uploads for scholarship documents:
- **Supported formats**: PDF, JPG, PNG, DOC, DOCX
- **Maximum file size**: 10MB per file
- **Storage location**: `backend/uploads/` directory

## 📊 Default Users

### Admin User (Create manually)
To create an admin user, use the registration API with `role: "admin"`:

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@scholarship.com",
  "password": "admin123",
  "phone": "1234567890",
  "role": "admin"
}
```

### Student User
Students can register through the frontend application or API with `role: "student"`.

## 🔑 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /me` - Get current user profile
- `PUT /profile` - Update user profile
- `PUT /change-password` - Change password
- `POST /logout` - User logout

### Scholarship Routes (`/api/scholarship`) - Student Only
- `POST /apply` - Submit scholarship application
- `GET /my-applications` - Get student's applications
- `GET /application/:id` - Get specific application
- `PUT /application/:id` - Update application (if pending)
- `DELETE /application/:id` - Withdraw application
- `GET /stats` - Get student's statistics

### Admin Routes (`/api/admin`) - Admin Only
- `GET /applications` - Get all applications (with filters)
- `GET /application/:id` - Get specific application details
- `PUT /application/:id/status` - Update application status
- `PUT /applications/bulk-update` - Bulk status update
- `GET /statistics` - Get system-wide statistics
- `GET /students` - Get all students
- `GET /student/:id` - Get student details

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Separate permissions for students and admins
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: API rate limiting to prevent abuse
- **File Upload Validation**: Secure file upload with type and size validation
- **CORS Configuration**: Cross-origin resource sharing setup

## 📱 Frontend Features

### Angular Material Design
- Modern, responsive UI components
- Consistent design language
- Mobile-friendly interface

### Key Components
- **Authentication Module**: Login, register, password management
- **Student Portal**: Dashboard, application form, status tracking
- **Admin Portal**: Application management, analytics, reports
- **Shared Components**: Reusable UI components and services

### State Management
- **RxJS**: Reactive programming for data flow
- **HTTP Interceptors**: Automatic token attachment and error handling
- **Guards**: Route protection based on authentication and roles

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📈 Performance Optimizations

- **Lazy Loading**: Angular modules loaded on demand
- **Image Optimization**: Optimized asset delivery
- **Database Indexing**: MongoDB indexes for better query performance
- **Caching**: API response caching where appropriate

## 🚀 Deployment

### Backend Deployment
1. Set environment variables for production
2. Use PM2 or similar process manager
3. Configure reverse proxy (nginx)
4. Use production MongoDB instance

### Frontend Deployment
1. Build for production: `ng build --prod`
2. Deploy to static hosting (Netlify, Vercel, AWS S3)
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add some feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error (ECONNREFUSED 127.0.0.1:27017)**
   
   This error means the application cannot connect to MongoDB. Solutions:
   
   **For Local MongoDB:**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```
   
   **For MongoDB Atlas (Recommended):**
   - Update `backend/config/config.js` line 5:
   ```javascript
   MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/scholarship_management?retryWrites=true&w=majority',
   ```
   - Replace with your actual Atlas connection string
   - Ensure IP address is whitelisted
   - Verify database user credentials

2. **General MongoDB Connection Issues**
   - Ensure MongoDB is running
   - Check connection string in `.env` or config file
   - Verify network connectivity

3. **Angular Compilation Errors**
   - Run `npm install` in frontend directory
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`

4. **File Upload Issues**
   - Check file size limits
   - Verify supported file formats
   - Ensure upload directory permissions

5. **Authentication Issues**
   - Check JWT secret configuration
   - Verify token expiration settings
   - Clear browser localStorage

### Getting Help

If you encounter any issues:
1. Check the browser console for frontend errors
2. Check server logs for backend errors
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed

## 📞 Support

For support and questions, please create an issue in the repository or contact the development team.

---

**Happy Coding! 🎓✨** 
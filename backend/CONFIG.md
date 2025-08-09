# Backend Configuration Guide

## Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

### Required Configuration

```env
# MongoDB Configuration
# Choose ONE of the following options:

# Option 1: Local MongoDB (requires MongoDB installed)
MONGODB_URI=mongodb://localhost:27017/scholarship_management

# Option 2: MongoDB Atlas (Cloud - Recommended)
# MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/scholarship_management?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development
```

### Optional Configuration

```env
# File Upload Configuration
UPLOAD_PATH=./uploads

# Rate Limiting Configuration
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
CORS_ORIGIN=http://localhost:4200
```

## MongoDB Setup Options

### Option 1: MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Create a database user
4. Whitelist your IP address
5. Get the connection string and replace in your `.env` file

### Option 2: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. Use `mongodb://localhost:27017/scholarship_management` as connection string

## Security Notes

- **Always change the JWT_SECRET in production**
- **Never commit `.env` files to version control**
- **Use strong passwords for database users**
- **Restrict IP access in production**

## Troubleshooting

### ECONNREFUSED Error
This means MongoDB is not running or accessible:

1. **For Local MongoDB**: Start MongoDB service
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

2. **For MongoDB Atlas**: Check connection string and network access

### Authentication Failed
- Verify username and password in connection string
- Check database user permissions in MongoDB Atlas

### Network Timeout
- Check firewall settings
- Verify IP whitelist in MongoDB Atlas 
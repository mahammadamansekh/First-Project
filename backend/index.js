const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();

const { connectDB } = require('./src/config/database');

const authRoutes = require('./src/routes/authRoutes');
const videoRoutes = require('./src/routes/videoRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const subscriptionRoutes = require('./src/routes/subscriptionRoutes');

// 🔍 DEBUG (VERY IMPORTANT)
console.log('authRoutes type:', typeof authRoutes);

// ✅ FIXED CORS - Allow all origins in development
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // Allow all origins in development
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // In production, check specific origins
    const allowedOrigins = [
      'http://localhost:8081', 
      'exp://localhost:8081', 
      'http://10.197.233.235',
      'http://localhost:3000',
      'http://localhost:19006'
    ];
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
const videosDir = path.join(uploadsDir, 'videos');
const thumbnailsDir = path.join(uploadsDir, 'thumbnails');

[uploadsDir, videosDir, thumbnailsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

app.use('/uploads', express.static(uploadsDir));

// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: '🎬 Video Streaming API is Running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      videos: '/api/videos',
      admin: '/api/admin',
      subscribe: '/api/subscribe'
    },
    docs: 'Coming soon...',
    uploads: `http://${req.get('host')}/uploads`,
    environment: process.env.NODE_ENV || 'development'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: '✅ Healthy',
    serverTime: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    nodeVersion: process.version,
    platform: process.platform
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subscribe', subscriptionRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    availableRoutes: {
      auth: [
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET /api/auth/profile'
      ],
      videos: [
        'GET /api/videos',
        'GET /api/videos/:id',
        'GET /api/videos/:id/stream',
        'POST /api/videos (admin)',
        'PUT /api/videos/:id (admin)',
        'DELETE /api/videos/:id (admin)'
      ],
      admin: [
        'GET /api/admin/stats',
        'GET /api/admin/users',
        'PUT /api/admin/users/:id'
      ],
      subscribe: [
        'POST /api/subscribe/create-order',
        'POST /api/subscribe/verify',
        'GET /api/subscribe/status'
      ]
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  console.error('Stack:', err.stack);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 500MB',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
  
  res.status(500).json({ 
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n========================================');
    console.log('🎬 VIDEO STREAMING BACKEND STARTED');
    console.log('========================================');
    console.log(`🚀 Server: http://localhost:${PORT}`);
    console.log(`🚀 Network: http://0.0.0.0:${PORT}`);
    console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
    console.log(`🎥 Videos API: http://localhost:${PORT}/api/videos`);
    console.log(`👑 Admin API: http://localhost:${PORT}/api/admin`);
    console.log(`💰 Subscribe API: http://localhost:${PORT}/api/subscribe`);
    console.log(`🏥 Health: http://localhost:${PORT}/health`);
    console.log(`📁 Uploads: http://localhost:${PORT}/uploads`);
    console.log('========================================');
    console.log('📱 For mobile access, use your computer\'s IP address');
    console.log('   Example: http://192.168.x.x:5000');
    console.log('========================================\n');
    
    createDefaultAdmin();
  });
}).catch((error) => {
  console.error('❌ Failed to start server:', error.message);
  process.exit(1);
});

// Create default admin user - UPDATED for phoneNumber authentication
async function createDefaultAdmin() {
  try {
    const User = require('./src/models/User');
    
    const phoneNumber = '9999999999'; // Updated to phone number
    const adminExists = await User.findOne({ phoneNumber });
    
    if (!adminExists) {
      const adminUser = new User({
        username: 'admin',
        name: 'Admin User',
        phoneNumber: phoneNumber,
        password: 'admin123', // ✅ UNHASHED password
        isAdmin: true,
        isSubscribed: true,
        subscriptionExpires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });
      
      await adminUser.save();
      console.log('✅ Default admin user created');
      console.log('📱 Phone Number: 9999999999');
      console.log('🔑 Password: admin123 (unhashed)');
      console.log('========================================\n');
    } else {
      console.log('ℹ️  Admin user already exists');
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error.message);
    console.error(error.stack);
  }
}
const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const { verifyToken, verifyAdmin, verifyTokenFast, attachUserIfExists } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); 
const Video = require('../models/Video'); // Import Video model

const UPLOAD_BASE_DIR = path.resolve(__dirname, '..', '..', 'uploads');
const VIDEO_UPLOAD_DIR = path.join(UPLOAD_BASE_DIR, 'videos');
const THUMBNAIL_UPLOAD_DIR = path.join(UPLOAD_BASE_DIR, 'thumbnails');

console.log(`[MULTER CONFIG] Video Upload Dir: ${VIDEO_UPLOAD_DIR}`);
console.log(`[MULTER CONFIG] Thumbnail Upload Dir: ${THUMBNAIL_UPLOAD_DIR}`);

// Ensure directories exist
[VIDEO_UPLOAD_DIR, THUMBNAIL_UPLOAD_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    console.log(`[MULTER SETUP] Creating directory: ${dir}`);
    fs.mkdirSync(dir, { recursive: true });
  }
});

// ✅ Multer configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    console.log(`[MULTER] Receiving file: ${file.fieldname} - ${file.originalname}`);
    
    if (file.fieldname === 'video') {
      cb(null, VIDEO_UPLOAD_DIR);
    } else if (file.fieldname === 'thumbnail') {
      cb(null, THUMBNAIL_UPLOAD_DIR);
    } else {
      cb(new Error(`Invalid field name: ${file.fieldname}`), null);
    }
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname);
    console.log(`[MULTER] Saving file as: ${filename}`);
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024 // 5GB limit
  },
  fileFilter: function(req, file, cb) {
    console.log(`[MULTER] File filter check: ${file.fieldname} - ${file.mimetype}`);
    
    if (file.fieldname === 'video') {
      // Accept video files
      if (file.mimetype.startsWith('video/')) {
        cb(null, true);
      } else {
        cb(new Error('Only video files are allowed for video field'));
      }
    } else if (file.fieldname === 'thumbnail') {
      // Accept image files
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed for thumbnail field'));
      }
    } else {
      cb(new Error(`Unknown field: ${file.fieldname}`));
    }
  }
});

// ==================== PUBLIC ROUTES ====================

// GET /api/videos - Get all videos (public access)
router.get('/', attachUserIfExists, videoController.getAllVideos);

// GET /api/videos/:id - Get single video by ID (public access)
router.get('/:id', attachUserIfExists, videoController.getVideo);

// PATCH /api/videos/:id/view - Increment view count (public access)
router.patch('/:id/view', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🔍 Incrementing view count for video: ${id}`);
    
    const video = await Video.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    ).select('views title');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    console.log(`✅ View count updated for "${video.title}": ${video.views} views`);

    res.json({
      success: true,
      data: { 
        views: video.views,
        videoId: video._id,
        title: video.title
      }
    });
  } catch (error) {
    console.error('❌ Increment views error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid video ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update views'
    });
  }
});

// ==================== PROTECTED ROUTES ====================

// GET /api/videos/:id/stream - Stream video (requires authentication)
router.get('/:id/stream', verifyToken, videoController.streamVideo);

// ==================== ADMIN ROUTES ====================

// POST /api/videos - Upload new video (requires admin)
router.post('/', 
  verifyToken, 
  verifyAdmin,
  (req, res, next) => {
    console.log('========================================');
    console.log('📥 VIDEO UPLOAD REQUEST RECEIVED');
    console.log('========================================');
    console.log('Headers:', {
      accept: req.headers.accept,
      'content-type': req.headers['content-type'],
      authorization: req.headers.authorization ? 'Bearer [token]' : 'No token',
      'content-length': req.headers['content-length']
    });
    console.log('Body fields:', Object.keys(req.body));
    console.log('Auth user:', req.user ? {
      id: req.user.id,
      username: req.user.username,
      phoneNumber: req.user.phoneNumber,
      isAdmin: req.user.isAdmin
    } : 'No user');
    console.log('========================================');
    next();
  },
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]), 
  (req, res, next) => {
    console.log('📁 Files received:');
    if (req.files) {
      Object.keys(req.files).forEach(fieldName => {
        const file = req.files[fieldName][0];
        console.log(`  ${fieldName}:`, {
          originalname: file.originalname,
          mimetype: file.mimetype,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          filename: file.filename
        });
      });
    } else {
      console.log('  No files received');
    }
    
    console.log('📝 Body after multer:', req.body);
    console.log('========================================');
    next();
  },
  videoController.createVideo
);

// PUT /api/videos/:id - Update video (requires admin)
router.put('/:id', 
  verifyToken, 
  verifyAdmin,
  (req, res, next) => {
    console.log('========================================');
    console.log('🔄 VIDEO UPDATE REQUEST');
    console.log('========================================');
    console.log('Video ID:', req.params.id);
    console.log('User:', req.user ? req.user.username : 'No user');
    console.log('Body:', req.body);
    next();
  },
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]), 
  videoController.updateVideo
);

// DELETE /api/videos/:id - Delete video (requires admin - soft delete)
router.delete('/:id', 
  verifyToken, 
  verifyAdmin,
  (req, res, next) => {
    console.log('========================================');
    console.log('🗑️ VIDEO DELETE REQUEST');
    console.log('========================================');
    console.log('Video ID:', req.params.id);
    console.log('User:', req.user ? req.user.username : 'No user');
    next();
  },
  videoController.deleteVideo
);

// GET /api/videos/admin/all - Get all videos for admin panel (including inactive)
router.get('/admin/all', 
  verifyToken, 
  verifyAdmin,
  async (req, res) => {
    try {
      const { page = 1, limit = 50, search = '', status = 'all' } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Build query
      const query = {};
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ];
      }
      
      if (status !== 'all') {
        query.isActive = status === 'active';
      }
      
      console.log(`🔍 Admin video query:`, {
        search,
        status,
        page,
        limit
      });
      
      // Get videos with pagination
      const videos = await Video.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit))
        .populate('uploadedBy', 'username phoneNumber name')
        .lean();
      
      // Get total count
      const total = await Video.countDocuments(query);
      
      // Format videos
      const formattedVideos = videos.map(video => ({
        ...video,
        formattedDuration: video.duration ? 
          `${Math.floor(video.duration / 60)}:${Math.floor(video.duration % 60).toString().padStart(2, '0')}` : 
          '0:00',
        fileSizeFormatted: video.fileSize ? 
          `${(video.fileSize / 1024 / 1024).toFixed(2)} MB` : 
          'Unknown'
      }));
      
      res.json({
        success: true,
        data: formattedVideos,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
      
    } catch (error) {
      console.error('❌ Admin video fetch error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch videos'
      });
    }
  }
);

// PATCH /api/videos/:id/status - Toggle video active status (admin only)
router.patch('/:id/status', 
  verifyToken, 
  verifyAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'isActive must be a boolean'
        });
      }
      
      const video = await Video.findByIdAndUpdate(
        id,
        { isActive },
        { new: true }
      ).select('title isActive');
      
      if (!video) {
        return res.status(404).json({
          success: false,
          message: 'Video not found'
        });
      }
      
      console.log(`✅ Video status updated: "${video.title}" is now ${video.isActive ? 'active' : 'inactive'}`);
      
      res.json({
        success: true,
        message: `Video ${video.isActive ? 'activated' : 'deactivated'} successfully`,
        data: {
          _id: video._id,
          title: video.title,
          isActive: video.isActive
        }
      });
      
    } catch (error) {
      console.error('❌ Toggle video status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update video status'
      });
    }
  }
);

// GET /api/videos/:id/analytics - Get video analytics (admin only)
router.get('/:id/analytics', 
  verifyToken, 
  verifyAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const video = await Video.findById(id)
        .select('title views duration createdAt category')
        .lean();
      
      if (!video) {
        return res.status(404).json({
          success: false,
          message: 'Video not found'
        });
      }
      
      // Calculate additional analytics (you can add more metrics)
      const daysSinceUpload = Math.floor((Date.now() - new Date(video.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      const avgViewsPerDay = daysSinceUpload > 0 ? (video.views / daysSinceUpload).toFixed(2) : video.views;
      
      res.json({
        success: true,
        data: {
          ...video,
          daysSinceUpload: Math.max(1, daysSinceUpload),
          avgViewsPerDay: parseFloat(avgViewsPerDay),
          engagementRate: video.views > 0 ? 'Good' : 'New',
          formattedDuration: video.duration ? 
            `${Math.floor(video.duration / 60)}:${Math.floor(video.duration % 60).toString().padStart(2, '0')}` : 
            '0:00'
        }
      });
      
    } catch (error) {
      console.error('❌ Video analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch video analytics'
      });
    }
  }
);

module.exports = router;
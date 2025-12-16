const Video = require('../models/Video');
const fs = require('fs').promises;
const path = require('path');

/**
 * Upload file to storage
 */
const uploadToStorage = async (file, folder) => {
  try {
    const timestamp = Date.now();
    const safeFilename = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const uniqueFilename = `${timestamp}_${safeFilename}`;
    
    const uploadDir = path.join(__dirname, '..', '..', 'uploads', folder);
    const finalPath = path.join(uploadDir, uniqueFilename);
    
    // Create directory if it doesn't exist
    await fs.mkdir(uploadDir, { recursive: true });
    
    // Move file to uploads directory
    await fs.rename(file.path, finalPath);
    
    // Return public URL path
    return `/uploads/${folder}/${uniqueFilename}`;
  } catch (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload ${folder}`);
  }
};

/**
 * Format duration helper
 */
const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Format file size helper
 */
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Create video controller
 */
exports.createVideo = async (req, res) => {
  console.log('========================================');
  console.log('🎬 CREATE VIDEO CONTROLLER STARTED');
  console.log('========================================');
  
  try {
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    console.log('Request user:', req.user);

    // Extract form data
    const { 
      title, 
      description = '', 
      category = 'other', 
      isFree = 'false', 
      isFeatured = 'false',
      duration = '0'
    } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Video title is required'
      });
    }

    if (!category || !category.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category is required'
      });
    }

    // Check if video file exists
    if (!req.files || !req.files.video || !req.files.video[0]) {
      return res.status(400).json({
        success: false,
        message: 'Video file is required'
      });
    }

    const videoFile = req.files.video[0];
    console.log('Video file info:', {
      originalname: videoFile.originalname,
      mimetype: videoFile.mimetype,
      size: videoFile.size,
      path: videoFile.path
    });

    // Validate video file
    const allowedMimeTypes = [
      'video/mp4',
      'video/mov',
      'video/avi',
      'video/mkv',
      'video/webm',
      'video/wmv',
      'video/flv',
      'video/3gp',
      'video/x-msvideo',
      'video/quicktime'
    ];

    if (!allowedMimeTypes.includes(videoFile.mimetype.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid video format. Supported formats: MP4, MOV, AVI, MKV, WEBM, WMV, FLV, 3GP'
      });
    }

    // Check file size (max 5GB)
    const maxSize = 5 * 1024 * 1024 * 1024;
    if (videoFile.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: 'Video file is too large. Maximum size is 5GB.'
      });
    }

    if (videoFile.size < 1024) {
      return res.status(400).json({
        success: false,
        message: 'Video file is too small.'
      });
    }

    // Process video duration
    let videoDuration = parseInt(duration) || 0;
    
    // If duration is 0 or not provided, estimate based on file size
    if (videoDuration <= 0) {
      // Rough estimate: 1MB = 5 seconds for average quality video
      videoDuration = Math.round(videoFile.size / (1024 * 1024 / 5));
      videoDuration = Math.max(1, Math.min(videoDuration, 3600)); // Cap between 1 sec and 1 hour
      console.log('Estimated duration:', videoDuration, 'seconds');
    } else {
      videoDuration = Math.max(1, videoDuration);
    }

    console.log('Final video duration:', videoDuration, 'seconds');

    // Process thumbnail
    let thumbnailUrl = '';

    // Check if user provided thumbnail
    if (req.files.thumbnail && req.files.thumbnail[0]) {
      const thumbnailFile = req.files.thumbnail[0];
      
      console.log('Thumbnail file info:', {
        originalname: thumbnailFile.originalname,
        mimetype: thumbnailFile.mimetype,
        size: thumbnailFile.size
      });

      // Validate thumbnail file
      const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedImageTypes.includes(thumbnailFile.mimetype.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid thumbnail format. Supported: JPG, PNG, GIF, WEBP'
        });
      }

      // Check thumbnail size (max 10MB)
      if (thumbnailFile.size > 10 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'Thumbnail is too large. Maximum size is 10MB.'
        });
      }

      thumbnailUrl = await uploadToStorage(thumbnailFile, 'thumbnails');
      console.log('User thumbnail uploaded:', thumbnailUrl);
    } else {
      // Use default thumbnail
      thumbnailUrl = '/uploads/default-thumbnail.jpg';
      console.log('Using default thumbnail');
    }

    // Upload video file
    console.log('Uploading video file...');
    const videoUrl = await uploadToStorage(videoFile, 'videos');
    console.log('Video uploaded:', videoUrl);

    // Parse boolean values
    const isFreeBool = isFree === 'true' || isFree === true;
    const isFeaturedBool = isFeatured === 'true' || isFeatured === true;

    // Format category
    const formattedCategory = category
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-');

    // Create video document
    const videoData = {
      title: title.trim(),
      description: description.trim(),
      url: videoUrl,
      thumbnailUrl,
      duration: videoDuration,
      isFree: isFreeBool,
      isFeatured: isFeaturedBool,
      category: formattedCategory,
      uploadedBy: req.user ? req.user._id : '661234567890123456789012', // Fallback for testing
      fileSize: videoFile.size,
      mimeType: videoFile.mimetype,
      isActive: true,
      views: 0
    };

    console.log('Creating video with data:', videoData);
    console.log('User ID from req.user:', req.user ? req.user.id || req.user._id : 'No user');

    const video = new Video(videoData);
    await video.save();

    console.log('Video saved to database:', video._id);

    // Clean up temporary file
    try {
      if (await fs.access(videoFile.path).then(() => true).catch(() => false)) {
        await fs.unlink(videoFile.path);
        console.log('Temporary video file cleaned up');
      }
    } catch (cleanupError) {
      console.warn('Cleanup warning:', cleanupError.message);
    }

    // Send success response
    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully!',
      data: {
        _id: video._id,
        title: video.title,
        description: video.description,
        url: video.url,
        thumbnailUrl: video.thumbnailUrl,
        duration: video.duration,
        formattedDuration: formatDuration(video.duration),
        isFree: video.isFree,
        isFeatured: video.isFeatured,
        category: video.category,
        views: video.views,
        uploadedBy: video.uploadedBy,
        createdAt: video.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Video upload error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A video with this title already exists'
      });
    }

    // Handle file system errors
    if (error.code === 'ENOENT') {
      return res.status(400).json({
        success: false,
        message: 'File not found or corrupted'
      });
    }

    // Generic error response
    res.status(500).json({
      success: false,
      message: 'An error occurred while uploading the video',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all videos controller
 */
exports.getAllVideos = async (req, res) => {
  try {
    console.log('📋 GET ALL VIDEOS REQUEST');
    
    const { category, search, sort = '-createdAt' } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build query
    const query = { isActive: true };
    
    if (category) {
      query.category = category.toLowerCase();
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    console.log('Query:', query);

    // Get videos with pagination
    const videos = await Video.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('uploadedBy', 'name phoneNumber')
      .lean();

    // Get total count
    const total = await Video.countDocuments(query);

    // Format response
    const formattedVideos = videos.map(video => ({
      ...video,
      formattedDuration: formatDuration(video.duration),
      fileSizeFormatted: formatFileSize(video.fileSize)
    }));

    console.log(`Found ${formattedVideos.length} videos out of ${total}`);

    res.json({
      success: true,
      data: formattedVideos,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos'
    });
  }
};

/**
 * Get single video by ID
 */
exports.getVideo = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🎥 GET VIDEO BY ID: ${id}`);
    
    const video = await Video.findById(id)
      .populate('uploadedBy', 'name phoneNumber avatar')
      .lean();

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Format duration and file size
    video.formattedDuration = formatDuration(video.duration);
    video.fileSizeFormatted = formatFileSize(video.fileSize);

    res.json({
      success: true,
      data: video
    });

  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video'
    });
  }
};

/**
 * Stream video (protected)
 */
exports.streamVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user; // Authenticated user
    
    console.log(`🎬 Streaming video ${id} for user:`, user?.phoneNumber);

    const video = await Video.findById(id);
    
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }
// Check if user can access the video
    const canAccessFullVideo = user && (user.isSubscribed || user.isAdmin);
    const trialDuration = 30; // 30 seconds free trial

    // Get video file path
    const videoPath = path.join(__dirname, '..', '..', video.url);
    
    // Check if file exists
    try {
      await fs.access(videoPath);
    } catch {
      return res.status(404).json({
        success: false,
        message: 'Video file not found'
      });
    }

    const stat = await fs.stat(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // If user doesn't have subscription, limit to trial duration
    if (!canAccessFullVideo && video.duration > trialDuration) {
      console.log(`🔒 User on trial - limiting to ${trialDuration} seconds`);
      
      // Calculate bytes for 30 seconds
      const bytesPerSecond = fileSize / video.duration;
      const trialBytes = Math.floor(bytesPerSecond * trialDuration);
      
      // Force range request for first 30 seconds
      const start = 0;
      const end = Math.min(trialBytes, fileSize - 1);
      const chunkSize = (end - start) + 1;

      const file = await fs.open(videoPath, 'r');
      const stream = file.createReadStream({ start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': video.mimeType || 'video/mp4',
        'X-Video-Duration': video.duration,
        'X-Trial-Length': trialDuration,
        'X-Requires-Subscription': 'true'
      });

      stream.pipe(res);
    } else {
      // Send entire file
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
        'X-Video-Duration': video.duration,
        'X-Full-Access': 'true'
      });

      const file = await fs.open(videoPath, 'r');
      const stream = file.createReadStream();
      stream.pipe(res);
    }

  } catch (error) {
    console.error('Stream video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to stream video'
    });
  }
};

/**
 * Update video controller
 */
exports.updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🔄 UPDATE VIDEO: ${id}`);
    console.log('Update body:', req.body);
    console.log('Update files:', req.files);

    const updateData = { ...req.body };

    // Remove immutable fields
    delete updateData._id;
    delete updateData.url;
    delete updateData.uploadedBy;
    delete updateData.createdAt;
    delete updateData.views;

    // Handle thumbnail update if new file provided
    if (req.files && req.files.thumbnail && req.files.thumbnail[0]) {
      const thumbnailFile = req.files.thumbnail[0];
      updateData.thumbnailUrl = await uploadToStorage(thumbnailFile, 'thumbnails');
      console.log('Updated thumbnail:', updateData.thumbnailUrl);
    }

    // Handle video update if new file provided
    if (req.files && req.files.video && req.files.video[0]) {
      const videoFile = req.files.video[0];
      updateData.url = await uploadToStorage(videoFile, 'videos');
      updateData.fileSize = videoFile.size;
      updateData.mimeType = videoFile.mimetype;
      console.log('Updated video:', updateData.url);
    }

    // Format category if provided
    if (updateData.category) {
      updateData.category = updateData.category.toLowerCase().trim().replace(/\s+/g, '-');
    }

    // Parse boolean fields
    if (updateData.isFree !== undefined) {
      updateData.isFree = updateData.isFree === 'true' || updateData.isFree === true;
    }
    
    if (updateData.isFeatured !== undefined) {
      updateData.isFeatured = updateData.isFeatured === 'true' || updateData.isFeatured === true;
    }

    const video = await Video.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Format response
    video.formattedDuration = formatDuration(video.duration);
    video.fileSizeFormatted = formatFileSize(video.fileSize);

    res.json({
      success: true,
      message: 'Video updated successfully',
      data: video
    });

  } catch (error) {
    console.error('Update video error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update video'
    });
  }
};

/**
 * Delete video (soft delete)
 */
exports.deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ DELETE VIDEO: ${id}`);

    const video = await Video.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });

  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete video'
    });
  }
};
const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  url: {
    type: String,
    required: [true, 'Video URL is required']
  },
  thumbnailUrl: {
    type: String,
    required: [true, 'Thumbnail URL is required']
  },
  duration: {  // Changed from durationSeconds to duration to match frontend
    type: Number,
    required: [true, 'Duration is required'],
    min: [0, 'Duration must be at least 0 second'],
    default: 0
  },
  isFree: {  // Changed from isPremium to isFree (reverse logic)
    type: Boolean,
    default: false
  },
  isFeatured: {  // Added isFeatured field
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    enum: [
      'action', 
      'comedy', 
      'drama', 
      'documentary', 
      'sci-fi', 
      'horror', 
      'romance', 
      'animation', 
      'education', 
      'music',
      'other'  // Keep other as fallback
    ],
    lowercase: true,  // Auto convert to lowercase
    default: 'other'
  },
  views: {
    type: Number,
    default: 0
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileSize: {
    type: Number, // in bytes
    default: 0
  },
  mimeType: {
    type: String,
    default: 'video/mp4'
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
videoSchema.index({ title: 'text', description: 'text' });
videoSchema.index({ isFree: 1, isActive: 1, isFeatured: 1 }); // Updated index
videoSchema.index({ uploadedBy: 1, createdAt: -1 });
videoSchema.index({ category: 1, isActive: 1 }); // Added category index

// Virtual for formatted duration (optional but useful)
videoSchema.virtual('formattedDuration').get(function() {
  const hours = Math.floor(this.duration / 3600);
  const minutes = Math.floor((this.duration % 3600) / 60);
  const seconds = Math.floor(this.duration % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Method to increment views
videoSchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
};

const Video = mongoose.model('Video', videoSchema);

module.exports = Video;
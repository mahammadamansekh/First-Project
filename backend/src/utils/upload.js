const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ===============================
// CREATE UPLOAD DIRECTORIES
// ===============================
const BASE_UPLOAD_PATH = path.join(__dirname, "../../uploads");
const VIDEO_UPLOAD_PATH = path.join(BASE_UPLOAD_PATH, "videos");
const THUMB_UPLOAD_PATH = path.join(BASE_UPLOAD_PATH, "thumbnails");

[BASE_UPLOAD_PATH, VIDEO_UPLOAD_PATH, THUMB_UPLOAD_PATH].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// ===============================
// VIDEO STORAGE
// ===============================
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, VIDEO_UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, video-${unique}${path.extname(file.originalname)});
  },
});

// ===============================
// THUMBNAIL STORAGE
// ===============================
const thumbnailStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, THUMB_UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, thumbnail-${unique}${path.extname(file.originalname)});
  },
});

// ===============================
// FILE FILTERS
// ===============================
const videoFileFilter = (req, file, cb) => {
  const allowed = [
    "video/mp4",
    "video/x-matroska", // MKV
    "video/x-msvideo",  // AVI
    "video/quicktime",  // MOV
    "video/x-ms-wmv",
    "video/webm",
    "video/x-flv",
    "video/3gpp",
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError(
        "LIMIT_UNEXPECTED_FILE",
        "Invalid video format"
      )
    );
  }
};

const imageFileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError(
        "LIMIT_UNEXPECTED_FILE",
        "Invalid image format"
      )
    );
  }
};

// ===============================
// MULTER INSTANCES
// ===============================
const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: videoFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024, // ✅ 5GB
  },
});

const uploadThumbnail = multer({
  storage: thumbnailStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // ✅ 10MB
  },
});

module.exports = {
  uploadVideo,
  uploadThumbnail,
};
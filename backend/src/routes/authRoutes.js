const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

// ================= AUTH ROUTES =================

// Register (phone number + password)
router.post('/register', authController.register);

// Login (phone number + password)
router.post('/login', authController.login);

// Refresh access token
router.post('/refresh-token', authController.refreshToken);

// Get user profile (JWT middleware লাগবে)
router.get('/profile', authController.getProfile);

// Update user profile
router.put('/profile', authController.updateProfile);

// Logout
router.post('/logout', authController.logout);

// 🚨 VERY IMPORTANT
// Express router সরাসরি export করতে হবে
module.exports = router;

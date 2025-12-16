const User = require('../models/User');
const { generateTokens } = require('../middleware/auth');
const jwt = require('jsonwebtoken');

// ================= REGISTER =================
const register = async (req, res) => {
  try {
    const { username, name, phoneNumber, password } = req.body;

    if (!username || !name || !phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // Clean phone number
    const cleanPhoneNumber = phoneNumber.replace(/\D/g, '');

    if (cleanPhoneNumber.length < 10 || cleanPhoneNumber.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'Phone number must be 10-15 digits',
      });
    }

    if (username.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters',
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name must be at least 2 characters',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const existingUser = await User.findOne({
      $or: [{ phoneNumber: cleanPhoneNumber }, { username: username.trim() }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.phoneNumber === cleanPhoneNumber
            ? 'Phone number already registered'
            : 'Username already taken',
      });
    }

    const user = new User({
      username: username.trim(),
      name: name.trim(),
      phoneNumber: cleanPhoneNumber,
      password, // 🔐 hashing must be in User model (pre-save)
    });

    await user.save();

    const { accessToken, refreshToken } = generateTokens(user);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
};

// ================= LOGIN =================
const login = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    if (!phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and password are required',
      });
    }

    const cleanPhoneNumber = phoneNumber.replace(/\D/g, '');
    const user = await User.findOne({ phoneNumber: cleanPhoneNumber });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone number or password',
      });
    }

    // 🔐 comparePassword must exist in User model
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone number or password',
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};

// ================= REFRESH TOKEN =================
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    const tokens = generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
    });
  }
};

// ================= GET PROFILE =================
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      '-password -refreshToken -__v'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
    });
  }
};

// ================= UPDATE PROFILE =================
const updateProfile = async (req, res) => {
  try {
    const { name, username, phoneNumber } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (username && username !== user.username) {
      const trimmed = username.trim();
      if (trimmed.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Username must be at least 3 characters',
        });
      }

      const exists = await User.findOne({ username: trimmed });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken',
        });
      }
      user.username = trimmed;
    }

    if (phoneNumber && phoneNumber !== user.phoneNumber) {
      const clean = phoneNumber.replace(/\D/g, '');
      const exists = await User.findOne({ phoneNumber: clean });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: 'Phone number already registered',
        });
      }
      user.phoneNumber = clean;
    }

    if (name) {
      const trimmed = name.trim();
      if (trimmed.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Name must be at least 2 characters',
        });
      }
      user.name = trimmed;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: user.toJSON() },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};

// ================= LOGOUT =================
const logout = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      $set: { refreshToken: null },
    });

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
    });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  getProfile,
  updateProfile,
  logout,
};

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { 
      id: user._id, 
      username: user.username,
      phoneNumber: user.phoneNumber,
      name: user.name,
      isAdmin: user.isAdmin,
      isSubscribed: user.isSubscribed
    },
    process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET,
    { expiresIn: '15m' } // Access token expires in 15 minutes
  );
  
  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' } // Refresh token expires in 7 days
  );
  
  return { accessToken, refreshToken };
};

// Refresh access token using refresh token
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }
    
    // Verify the refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Find user
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Generate new access token
    const newAccessToken = jwt.sign(
      { 
        id: user._id, 
        username: user.username,
        phoneNumber: user.phoneNumber,
        name: user.name,
        isAdmin: user.isAdmin,
        isSubscribed: user.isSubscribed
      },
      process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    
    return res.json({
      success: true,
      accessToken: newAccessToken,
      expiresIn: 15 * 60 * 1000 // 15 minutes in milliseconds
    });
    
  } catch (error) {
    console.error('Token refresh error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Refresh token has expired. Please login again.'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Token refresh failed'
    });
  }
};

// Verify access token with auto-refresh capability (for API calls)
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      // Try to verify the token
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET);
      
      // Fetch user from database
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found or account deleted'
        });
      }
      
      if (user.isActive === false) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated'
        });
      }
      
      // Attach user to request
      req.user = {
        _id: user._id,
        id: user._id,
        username: user.username,
        phoneNumber: user.phoneNumber,
        name: user.name,
        isAdmin: user.isAdmin,
        isSubscribed: user.isSubscribed
      };
      
      req.userId = user._id;
      req.isAdmin = user.isAdmin;
      
      next();
      
    } catch (verifyError) {
      // If token is expired, check if we should auto-refresh
      if (verifyError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Access token has expired',
          code: 'TOKEN_EXPIRED',
          requiresRefresh: true
        });
      }
      
      // For other JWT errors, return generic error
      if (verifyError.name === 'JsonWebTokenError') {
        return res.status(403).json({
          success: false,
          message: 'Invalid access token'
        });
      }
      
      throw verifyError;
    }
    
  } catch (error) {
    console.error('Token verification error:', error.message);
    
    // Handle database errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Middleware that tries to refresh token automatically if expired
const verifyTokenWithAutoRefresh = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const refreshToken = req.headers['x-refresh-token'];
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      // Try to verify the token
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET);
      
      // Token is valid, proceed normally
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }
      
      req.user = {
        _id: user._id,
        id: user._id,
        username: user.username,
        phoneNumber: user.phoneNumber,
        name: user.name,
        isAdmin: user.isAdmin,
        isSubscribed: user.isSubscribed
      };
      
      req.userId = user._id;
      req.isAdmin = user.isAdmin;
      
      next();
      
    } catch (verifyError) {
      // If token is expired AND we have a refresh token, try to refresh
      if (verifyError.name === 'TokenExpiredError' && refreshToken) {
        try {
          // Verify refresh token
          const refreshDecoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
          
          // Find user
          const user = await User.findById(refreshDecoded.id).select('-password');
          
          if (!user) {
            return res.status(401).json({
              success: false,
              message: 'User not found'
            });
          }
          
          // Generate new access token
          const newAccessToken = jwt.sign(
            { 
              id: user._id, 
              username: user.username,
              phoneNumber: user.phoneNumber,
              name: user.name,
              isAdmin: user.isAdmin,
              isSubscribed: user.isSubscribed
            },
            process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET,
            { expiresIn: '15m' }
          );
          
          // Attach user to request
          req.user = {
            _id: user._id,
            id: user._id,
            username: user.username,
            phoneNumber: user.phoneNumber,
            name: user.name,
            isAdmin: user.isAdmin,
            isSubscribed: user.isSubscribed
          };
          
          req.userId = user._id;
          req.isAdmin = user.isAdmin;
          
          // Set new access token in response header
          res.set('X-New-Access-Token', newAccessToken);
          res.set('Access-Control-Expose-Headers', 'X-New-Access-Token');
          
          next();
          
        } catch (refreshError) {
          console.error('Auto-refresh failed:', refreshError.message);
          return res.status(401).json({
            success: false,
            message: 'Session expired. Please login again.',
            code: 'SESSION_EXPIRED'
          });
        }
      } else if (verifyError.name === 'TokenExpiredError') {
        // Token expired but no refresh token provided
        return res.status(401).json({
          success: false,
          message: 'Access token has expired. Please refresh your token.',
          code: 'TOKEN_EXPIRED'
        });
      } else {
        // Other JWT errors
        return res.status(403).json({
          success: false,
          message: 'Invalid access token'
        });
      }
    }
    
  } catch (error) {
    console.error('Token verification error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Verify admin - UPDATED to use database user
const verifyAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }
    
    req.user.isAdmin = user.isAdmin;
    req.user.isSubscribed = user.isSubscribed;
    req.isAdmin = user.isAdmin;
    
    next();
  } catch (error) {
    console.error('Admin verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Admin verification failed'
    });
  }
};

// Verify subscription - UPDATED to use database user
const verifySubscription = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.isSubscribed && !user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Subscription required to access this content'
      });
    }
    
    req.user.isSubscribed = user.isSubscribed;
    req.user.isAdmin = user.isAdmin;
    
    next();
  } catch (error) {
    console.error('Subscription verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Subscription verification failed'
    });
  }
};

// Optional: Verify token without database fetch (faster for non-critical routes)
const verifyTokenFast = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access token is required'
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET);
    req.user = decoded;
    req.userId = decoded.id;
    req.isAdmin = decoded.isAdmin;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access token has expired'
      });
    }
    return res.status(403).json({
      success: false,
      message: 'Invalid access token'
    });
  }
};

// Middleware to attach user to request without verification (for optional auth)
const attachUserIfExists = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          req.user = {
            _id: user._id,
            id: user._id,
            username: user.username,
            phoneNumber: user.phoneNumber,
            name: user.name,
            isAdmin: user.isAdmin,
            isSubscribed: user.isSubscribed
          };
          req.userId = user._id;
          req.isAdmin = user.isAdmin;
        }
      } catch (error) {
        // Ignore token errors for optional auth
      }
    }
    
    next();
  } catch (error) {
    next();
  }
};

// Middleware to check if user owns a resource
const verifyOwnership = (Model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[paramName];
      const userId = req.user.id;
      
      const resource = await Model.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
      }
      
      if (resource.uploadedBy && resource.uploadedBy.toString() !== userId.toString() && !req.user.isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to modify this resource'
        });
      }
      
      if (resource.userId && resource.userId.toString() !== userId.toString() && !req.user.isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to modify this resource'
        });
      }
      
      next();
    } catch (error) {
      console.error('Ownership verification error:', error);
      res.status(500).json({
        success: false,
        message: 'Ownership verification failed'
      });
    }
  };
};

// Check if user exists
const checkUserExists = async (req, res, next) => {
  try {
    const userId = req.userId || (req.user && req.user.id);
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User ID not found in request'
      });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    req.userData = user;
    next();
  } catch (error) {
    console.error('User existence check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  generateTokens,
  refreshAccessToken,          // New: Refresh token endpoint
  verifyToken,                // Full verification with DB fetch
  verifyTokenWithAutoRefresh, // New: Auto-refresh if token expired
  verifyTokenFast,            // Fast verification without DB fetch
  verifyAdmin,                // Admin check with DB fetch
  verifySubscription,         // Subscription check with DB fetch
  attachUserIfExists,         // Optional auth
  verifyOwnership,            // Resource ownership check
  checkUserExists             // Backward compatibility
};
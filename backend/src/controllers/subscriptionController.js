const User = require('../models/User');

// Subscribe user (mock payment)
exports.subscribe = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (user.isSubscribed) {
      return res.status(400).json({
        success: false,
        message: 'User already subscribed'
      });
    }
    
    // Mock payment successful
    // Set subscription to expire in 30 days
    const subscriptionExpires = new Date();
    subscriptionExpires.setDate(subscriptionExpires.getDate() + 30);
    
    user.isSubscribed = true;
    user.subscriptionExpires = subscriptionExpires;
    
    await user.save();
    
    // Remove sensitive data
    const userResponse = user.toJSON();
    
    res.status(200).json({
      success: true,
      message: 'Subscription successful!',
      data: {
        user: userResponse,
        subscriptionExpires: user.subscriptionExpires,
        daysRemaining: Math.ceil((user.subscriptionExpires - new Date()) / (1000 * 60 * 60 * 24))
      }
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Subscription failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Check subscription status
exports.checkSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if subscription is expired
    let isExpired = false;
    if (user.isSubscribed && user.subscriptionExpires && new Date() > user.subscriptionExpires) {
      user.isSubscribed = false;
      user.subscriptionExpires = null;
      await user.save();
      isExpired = true;
    }
    
    const userResponse = user.toJSON();
    
    res.json({
      success: true,
      data: {
        isSubscribed: user.isSubscribed,
        subscriptionExpires: user.subscriptionExpires,
        isExpired,
        daysRemaining: user.isSubscribed && user.subscriptionExpires 
          ? Math.ceil((user.subscriptionExpires - new Date()) / (1000 * 60 * 60 * 24))
          : 0
      }
    });
  } catch (error) {
    console.error('Check subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check subscription',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Cancel subscription (optional)
exports.cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.isSubscribed) {
      return res.status(400).json({
        success: false,
        message: 'User is not subscribed'
      });
    }
    
    // Cancel subscription
    user.isSubscribed = false;
    user.subscriptionExpires = null;
    await user.save();
    
    const userResponse = user.toJSON();
    
    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: {
        user: userResponse
      }
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel subscription',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
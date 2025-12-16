const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/SubscriptionController');
const { verifyToken } = require('../middleware/auth');

// Subscribe user (mock payment)
router.post('/', verifyToken, subscriptionController.subscribe);

// Check subscription status
router.get('/status', verifyToken, subscriptionController.checkSubscription);

// Cancel subscription (optional)
router.post('/cancel', verifyToken, subscriptionController.cancelSubscription);

module.exports = router;
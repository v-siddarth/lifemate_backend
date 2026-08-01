const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { authenticate, requireAdmin } = require('../middlewares/auth');

// Admin CRUD routes
router.get('/', authenticate, requireAdmin, couponController.getAllCoupons);
router.post('/', authenticate, requireAdmin, couponController.createCoupon);
router.put('/:id', authenticate, requireAdmin, couponController.updateCoupon);
router.delete('/:id', authenticate, requireAdmin, couponController.deleteCoupon);

// Public validation route (could be protected based on requirement)
router.post('/validate', authenticate, couponController.validateCouponCode);

module.exports = router;

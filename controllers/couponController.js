const Coupon = require('../models/Coupon');
const { successResponse, errorResponse, validationErrorResponse, notFoundResponse } = require('../utils/response');

exports.createCoupon = async (req, res) => {
  try {
    const { code, discountPercentage, isActive, usageLimit, expiresAt, applicablePlans } = req.body;

    if (!code || discountPercentage === undefined) {
      return validationErrorResponse(res, [{ field: 'code', message: 'Code and discount percentage are required' }]);
    }

    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return errorResponse(res, 400, 'Coupon code already exists');
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountPercentage,
      isActive: isActive !== undefined ? isActive : true,
      usageLimit: usageLimit || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      applicablePlans: applicablePlans || [],
    });

    return successResponse(res, 201, 'Coupon created successfully', { coupon });
  } catch (err) {
    console.error('Error creating coupon:', err);
    return errorResponse(res, 500, 'Failed to create coupon');
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return successResponse(res, 200, 'Coupons fetched', { coupons });
  } catch (err) {
    console.error('Error fetching coupons:', err);
    return errorResponse(res, 500, 'Failed to fetch coupons');
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.code) {
      updates.code = updates.code.toUpperCase();
      const existing = await Coupon.findOne({ code: updates.code, _id: { $ne: id } });
      if (existing) {
        return errorResponse(res, 400, 'Another coupon with this code already exists');
      }
    }

    const coupon = await Coupon.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!coupon) {
      return notFoundResponse(res, 'Coupon not found');
    }

    return successResponse(res, 200, 'Coupon updated successfully', { coupon });
  } catch (err) {
    console.error('Error updating coupon:', err);
    return errorResponse(res, 500, 'Failed to update coupon');
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return notFoundResponse(res, 'Coupon not found');
    }
    return successResponse(res, 200, 'Coupon deleted successfully');
  } catch (err) {
    console.error('Error deleting coupon:', err);
    return errorResponse(res, 500, 'Failed to delete coupon');
  }
};

exports.validateCouponCode = async (req, res) => {
  try {
    const { code, planId } = req.body;
    if (!code) {
      return validationErrorResponse(res, [{ field: 'code', message: 'Coupon code is required' }]);
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) {
      return errorResponse(res, 404, 'Invalid coupon code');
    }

    if (!coupon.isActive) {
      return errorResponse(res, 400, 'This coupon is no longer active');
    }

    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return errorResponse(res, 400, 'This coupon has expired');
    }

    if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
      return errorResponse(res, 400, 'This coupon usage limit has been reached');
    }

    if (planId && coupon.applicablePlans && coupon.applicablePlans.length > 0) {
      if (!coupon.applicablePlans.includes(planId)) {
        return errorResponse(res, 400, 'This coupon is not applicable for the selected plan');
      }
    }

    return successResponse(res, 200, 'Coupon is valid', { coupon });
  } catch (err) {
    console.error('Error validating coupon:', err);
    return errorResponse(res, 500, 'Failed to validate coupon');
  }
};

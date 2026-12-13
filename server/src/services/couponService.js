import { AppError } from '../utils/AppError.js';
import { computeDiscountPaise } from './pricingService.js';

export function createCouponService({ couponRepository }) {
  return {
    async validateCoupon({ code, userId, subtotalPaise }) {
      if (!code || typeof code !== 'string' || !code.trim()) {
        throw new AppError('Coupon code is required', 400);
      }

      const coupon = await couponRepository.findByCode(code.trim());
      if (!coupon) {
        throw new AppError('Invalid coupon code', 404);
      }
      if (!coupon.active) {
        throw new AppError('This coupon is no longer active', 400);
      }

      const now = Date.now();
      if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
        throw new AppError('This coupon is not active yet', 400);
      }
      if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
        throw new AppError('This coupon has expired', 400);
      }

      if (subtotalPaise < coupon.minimum_order_paise) {
        const minRupees = Math.round(coupon.minimum_order_paise / 100);
        throw new AppError(
          `Minimum order value of ₹${minRupees} is required for this coupon`,
          400
        );
      }

      if (coupon.usage_limit !== null && coupon.usage_limit !== undefined) {
        const totalUsed = await couponRepository.countRedemptions(coupon.coupon_id);
        if (totalUsed >= coupon.usage_limit) {
          throw new AppError('Coupon usage limit has been reached', 400);
        }
      }

      const userUsed = await couponRepository.countUserRedemptions(
        coupon.coupon_id,
        userId
      );
      if (userUsed >= coupon.per_user_limit) {
        throw new AppError(
          'You have already used this coupon the maximum number of times',
          400
        );
      }

      const discountPaise = computeDiscountPaise({
        subtotalPaise,
        discountType: coupon.discount_type,
        discountValue: coupon.discount_value,
        maxDiscountPaise: coupon.max_discount_paise,
      });

      return {
        coupon,
        discountPaise,
      };
    },

    async listCoupons() {
      return couponRepository.findAll();
    },

    async createCoupon(data) {
      const existing = await couponRepository.findByCode(data.code);
      if (existing) {
        throw new AppError('A coupon with this code already exists', 409);
      }
      return couponRepository.createCoupon(data);
    },

    async updateCoupon(couponId, updates) {
      const updated = await couponRepository.updateCoupon(couponId, updates);
      if (!updated) {
        throw new AppError('Coupon not found', 404);
      }
      return updated;
    },
  };
}

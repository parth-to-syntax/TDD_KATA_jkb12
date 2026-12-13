import { AppError } from '../utils/AppError.js';
import { computeDiscountPaise } from './pricingService.js';

export function createPaymentOfferService({ paymentOfferRepository }) {
  return {
    async listEligibleOffers(subtotalPaise) {
      const offers = await paymentOfferRepository.findActiveEligible(subtotalPaise);
      return offers.map((offer) => ({
        ...offer,
        computed_discount_paise: computeDiscountPaise({
          subtotalPaise,
          discountType: offer.discount_type,
          discountValue: offer.discount_value,
          maxDiscountPaise: offer.max_discount_paise,
        }),
      }));
    },

    async validateOffer({ offerCode, subtotalPaise }) {
      if (!offerCode) return { offer: null, discountPaise: 0 };

      const offer = await paymentOfferRepository.findByCode(offerCode.trim());
      if (!offer || !offer.active) {
        throw new AppError('Selected payment offer is not available', 400);
      }

      const now = Date.now();
      if (offer.starts_at && new Date(offer.starts_at).getTime() > now) {
        throw new AppError('Selected payment offer is not active yet', 400);
      }
      if (offer.expires_at && new Date(offer.expires_at).getTime() < now) {
        throw new AppError('Selected payment offer has expired', 400);
      }
      if (subtotalPaise < offer.minimum_order_paise) {
        const minRupees = Math.round(offer.minimum_order_paise / 100);
        throw new AppError(
          `Minimum order value of ₹${minRupees} is required for ${offer.bank_name} offer`,
          400
        );
      }

      const discountPaise = computeDiscountPaise({
        subtotalPaise,
        discountType: offer.discount_type,
        discountValue: offer.discount_value,
        maxDiscountPaise: offer.max_discount_paise,
      });

      return { offer, discountPaise };
    },

    async listAllOffers() {
      return paymentOfferRepository.findAll();
    },

    async createOffer(data) {
      const existing = await paymentOfferRepository.findByCode(data.offer_code);
      if (existing) {
        throw new AppError('A payment offer with this code already exists', 409);
      }
      return paymentOfferRepository.createOffer(data);
    },

    async updateOffer(offerId, updates) {
      const updated = await paymentOfferRepository.updateOffer(offerId, updates);
      if (!updated) {
        throw new AppError('Payment offer not found', 404);
      }
      return updated;
    },
  };
}

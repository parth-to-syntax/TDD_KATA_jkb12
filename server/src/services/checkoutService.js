import crypto from 'node:crypto';
import { AppError } from '../utils/AppError.js';
import {
  calculateCheckoutQuote,
  computeDiscountPaise,
  rupeesToPaise,
} from './pricingService.js';

function generateBookingReference() {
  return `KATA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function createCheckoutService({
  pool,
  seatHoldRepository,
  couponService,
  paymentOfferService,
  taxRepository,
}) {
  return {
    async getQuote({ userId, eventId, couponCode, offerCode }) {
      const activeHolds = await seatHoldRepository.findActiveByUser(userId);
      const eventHolds = eventId
        ? activeHolds.filter((h) => String(h.event_id) === String(eventId))
        : activeHolds;

      if (eventHolds.length === 0) {
        throw new AppError(
          'No active seat holds found. Please select seats first.',
          400
        );
      }

      const seatPricesPaise = eventHolds.map((h) => rupeesToPaise(h.seat_price));
      const preliminarySubtotal = seatPricesPaise.reduce((s, p) => s + p, 0);

      let couponDiscountPaise = 0;
      let appliedCoupon = null;
      if (couponCode) {
        const validated = await couponService.validateCoupon({
          code: couponCode,
          userId,
          subtotalPaise: preliminarySubtotal,
        });
        couponDiscountPaise = validated.discountPaise;
        appliedCoupon = {
          code: validated.coupon.code,
          description: validated.coupon.description,
          discount_paise: couponDiscountPaise,
        };
      }

      let paymentDiscountPaise = 0;
      let appliedOffer = null;
      if (offerCode) {
        const validatedOffer = await paymentOfferService.validateOffer({
          offerCode,
          subtotalPaise: preliminarySubtotal,
        });
        paymentDiscountPaise = validatedOffer.discountPaise;
        appliedOffer = validatedOffer.offer
          ? {
              offer_code: validatedOffer.offer.offer_code,
              bank_name: validatedOffer.offer.bank_name,
              discount_paise: paymentDiscountPaise,
            }
          : null;
      }

      const taxSettings = await taxRepository.getDefaultSettings();
      const quote = calculateCheckoutQuote({
        seatPricesPaise,
        convenienceFeePaise: taxSettings.convenience_fee_paise,
        taxRateBps: taxSettings.tax_rate_bps,
        couponDiscountPaise,
        paymentDiscountPaise,
      });

      const eligibleOffers = await paymentOfferService.listEligibleOffers(
        preliminarySubtotal
      );

      return {
        holds: eventHolds,
        quote,
        appliedCoupon,
        appliedOffer,
        eligibleOffers,
        taxBasis: taxSettings.tax_basis,
      };
    },

    async confirmCheckout({ userId, eventId, couponCode, offerCode }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // 1. Fetch & lock user's active holds for this event
        const holdsRes = await client.query(
          `SELECT sh.hold_id, sh.event_seat_id, sh.expires_at,
                  es.seat_code, es.price AS seat_price, es.status AS seat_status
           FROM seat_holds sh
           JOIN event_seats es ON es.seat_id = sh.event_seat_id
           WHERE sh.user_id = $1 AND sh.event_id = $2
           FOR UPDATE OF es`,
          [userId, eventId]
        );

        const holds = holdsRes.rows;
        if (holds.length === 0) {
          throw new AppError(
            'Your seat holds have expired or were released. Please select seats again.',
            409
          );
        }

        const now = Date.now();
        if (holds.some((h) => new Date(h.expires_at).getTime() <= now)) {
          throw new AppError(
            'One or more seat holds have expired. Please re-select your seats.',
            409
          );
        }

        if (holds.some((h) => h.seat_status !== 'AVAILABLE')) {
          throw new AppError(
            'One or more selected seats are no longer available.',
            409
          );
        }

        // 2. Lock event & verify it has not started
        const eventRes = await client.query(
          `SELECT event_id, name, venue, city, event_datetime, status
           FROM events
           WHERE event_id = $1
           FOR UPDATE`,
          [eventId]
        );
        const event = eventRes.rows[0];
        if (!event || event.status !== 'ACTIVE') {
          throw new AppError('Event not found', 404);
        }
        if (new Date(event.event_datetime).getTime() <= now) {
          throw new AppError('Cannot book seats after the event has started', 400);
        }

        // 3. Revalidate coupon inside transaction
        const seatPricesPaise = holds.map((h) => rupeesToPaise(h.seat_price));
        const subtotalPaise = seatPricesPaise.reduce((s, p) => s + p, 0);

        let couponDiscountPaise = 0;
        let couponRow = null;
        if (couponCode) {
          const couponRes = await client.query(
            `SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) FOR UPDATE`,
            [couponCode.trim()]
          );
          couponRow = couponRes.rows[0];
          if (!couponRow || !couponRow.active) {
            throw new AppError('Coupon is invalid or inactive', 400);
          }
          if (couponRow.starts_at && new Date(couponRow.starts_at).getTime() > now) {
            throw new AppError('Coupon is not active yet', 400);
          }
          if (couponRow.expires_at && new Date(couponRow.expires_at).getTime() < now) {
            throw new AppError('Coupon has expired', 400);
          }
          if (subtotalPaise < couponRow.minimum_order_paise) {
            throw new AppError('Order does not meet coupon minimum', 400);
          }
          if (couponRow.usage_limit !== null) {
            const totalUsedRes = await client.query(
              `SELECT COUNT(*)::int AS cnt FROM coupon_redemptions WHERE coupon_id = $1`,
              [couponRow.coupon_id]
            );
            if (totalUsedRes.rows[0].cnt >= couponRow.usage_limit) {
              throw new AppError('Coupon usage limit reached', 400);
            }
          }
          const userUsedRes = await client.query(
            `SELECT COUNT(*)::int AS cnt FROM coupon_redemptions WHERE coupon_id = $1 AND user_id = $2`,
            [couponRow.coupon_id, userId]
          );
          if (userUsedRes.rows[0].cnt >= couponRow.per_user_limit) {
            throw new AppError('You have already redeemed this coupon', 400);
          }

          couponDiscountPaise = computeDiscountPaise({
            subtotalPaise,
            discountType: couponRow.discount_type,
            discountValue: couponRow.discount_value,
            maxDiscountPaise: couponRow.max_discount_paise,
          });
        }

        // 4. Revalidate payment offer inside transaction
        let paymentDiscountPaise = 0;
        let offerRow = null;
        if (offerCode) {
          const offerRes = await client.query(
            `SELECT * FROM payment_offers WHERE UPPER(offer_code) = UPPER($1) LIMIT 1`,
            [offerCode.trim()]
          );
          offerRow = offerRes.rows[0];
          if (!offerRow || !offerRow.active) {
            throw new AppError('Selected payment offer is no longer valid', 400);
          }
          if (subtotalPaise < offerRow.minimum_order_paise) {
            throw new AppError('Order does not meet payment offer minimum', 400);
          }
          paymentDiscountPaise = computeDiscountPaise({
            subtotalPaise,
            discountType: offerRow.discount_type,
            discountValue: offerRow.discount_value,
            maxDiscountPaise: offerRow.max_discount_paise,
          });
        }

        // 5. Authoritative backend price calculation
        const taxSettings = await taxRepository.getDefaultSettings();
        const quote = calculateCheckoutQuote({
          seatPricesPaise,
          convenienceFeePaise: taxSettings.convenience_fee_paise,
          taxRateBps: taxSettings.tax_rate_bps,
          couponDiscountPaise,
          paymentDiscountPaise,
        });

        const bookingReference = generateBookingReference();
        const perTicketFinalRupees = (quote.finalAmountPaise / holds.length / 100).toFixed(2);
        const totalRupees = (Number(perTicketFinalRupees) * holds.length).toFixed(2);

        // 6. Insert booking with full price snapshot
        const bookingRes = await client.query(
          `INSERT INTO bookings
            (user_id, event_id, ticket_count, price_per_ticket, total_price, status,
             booking_reference, subtotal_paise, convenience_fee_paise, tax_rate_bps,
             tax_amount_paise, coupon_discount_paise, payment_discount_paise,
             final_amount_paise, currency, payment_status, applied_coupon_code, applied_offer_code)
           VALUES ($1,$2,$3,$4,$5,'CONFIRMED',$6,$7,$8,$9,$10,$11,$12,$13,'INR','SIMULATED_PAID',$14,$15)
           RETURNING *`,
          [
            userId,
            eventId,
            holds.length,
            perTicketFinalRupees,
            totalRupees,
            bookingReference,
            quote.subtotalPaise,
            quote.convenienceFeePaise,
            quote.taxRateBps,
            quote.taxAmountPaise,
            quote.couponDiscountPaise,
            quote.paymentDiscountPaise,
            quote.finalAmountPaise,
            couponRow ? couponRow.code : null,
            offerRow ? offerRow.offer_code : null,
          ]
        );
        const booking = bookingRes.rows[0];

        // 7. Associate seats, mark BOOKED, decrement event available_seats
        const seatIds = holds.map((h) => h.event_seat_id);
        for (const h of holds) {
          await client.query(
            `INSERT INTO booking_seats (booking_id, event_seat_id, price_at_booking)
             VALUES ($1, $2, $3)`,
            [booking.booking_id, h.event_seat_id, h.seat_price]
          );
        }

        await client.query(
          `UPDATE event_seats SET status = 'BOOKED' WHERE seat_id = ANY($1::bigint[])`,
          [seatIds]
        );

        await client.query(
          `UPDATE events SET available_seats = available_seats - $1 WHERE event_id = $2`,
          [seatIds.length, eventId]
        );

        // 8. Record coupon redemption if applied
        if (couponRow) {
          await client.query(
            `INSERT INTO coupon_redemptions (coupon_id, user_id, booking_id, discount_amount_paise)
             VALUES ($1, $2, $3, $4)`,
            [couponRow.coupon_id, userId, booking.booking_id, couponDiscountPaise]
          );
        }

        // 9. Release user's holds
        await client.query(
          `DELETE FROM seat_holds WHERE user_id = $1 AND event_id = $2`,
          [userId, eventId]
        );

        await client.query('COMMIT');
        return {
          booking: {
            ...booking,
            event_name: event.name,
            event_venue: event.venue,
            event_city: event.city,
            event_datetime: event.event_datetime,
            seats: holds.map((h) => ({
              seat_id: h.event_seat_id,
              seat_code: h.seat_code,
              price: h.seat_price,
            })),
          },
          quote,
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

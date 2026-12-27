import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { createBookingSchema } from '../schemas/booking.schema.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';
import { detectAdmin, requireAdmin } from '../middleware/auth.js';
import { getAllBookings, createBooking, cancelBooking } from '../controllers/bookings.controller.js';

export const bookingsRouter = Router();

// GET /api/bookings — list bookings; names and emails are masked unless logged in as admin
bookingsRouter.get('/', detectAdmin, getAllBookings);

// POST /api/bookings — create booking with conflict check inside a transaction
bookingsRouter.post(
  '/',
  bookingLimiter,
  validate(createBookingSchema),
  createBooking
);

// DELETE /api/bookings/:id — soft cancel, admin only
bookingsRouter.delete('/:id', requireAdmin, cancelBooking);

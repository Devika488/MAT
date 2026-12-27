import { Request, Response } from 'express';
import { BookingsService } from '../services/bookings.service.js';
import { maskEmail, maskName } from '../utils/text.js';

const toPositiveInt = (value: unknown): number | undefined => {
  const parsed = parseInt(String(value), 10);
  return parsed > 0 ? parsed : undefined;
};

export const getAllBookings = async (req: Request, res: Response): Promise<void> => {
  const { retreat_id, status, page, limit } = req.query;
  
  const result = await BookingsService.getAllBookings({
    retreat_id: toPositiveInt(retreat_id),
    status: status as string,
    page: toPositiveInt(page),
    limit: Math.min(toPositiveInt(limit) ?? 10, 50)
  });

  if (res.locals.isAdmin) {
    res.json(result);
    return;
  }

  // Public demo view: never send guests' personal details to the browser
  res.json({
    ...result,
    data: result.data.map((booking) => ({
      ...booking,
      traveller_name: maskName(booking.traveller_name),
      email: maskEmail(booking.email)
    }))
  });
};

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await BookingsService.createBooking(req.body);
    res.status(201).json(result);
  } catch (err: any) {
    if (err.httpStatus) {
      res.status(err.httpStatus).json({ error: err.error });
      return;
    }
    console.error('Booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const result = await BookingsService.cancelBooking(id);

  if (!result) {
    res.status(404).json({ error: 'Booking not found or already cancelled' });
    return;
  }

  res.json(result);
};

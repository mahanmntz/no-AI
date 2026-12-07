import { Request, Response } from 'express';
import { BookingStatus } from '../models/booking.model';
import { BookingService } from '../services/booking.service';
import { sendSuccess } from '../utils/response';

// [Step 14: Layered Architecture] Thin HTTP controller — delegates all business logic to BookingService
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingService.createBooking(req.user!.userId, {
      resourceId: req.body.resourceId,
      slotStart: new Date(req.body.slotStart),
      amount: req.body.amount,
    });
    sendSuccess(res, booking, 201);
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as {
      page: number;
      limit: number;
      status?: BookingStatus;
      resourceId?: string;
      sortBy: 'createdAt' | 'slotStart';
      sortOrder: 'asc' | 'desc';
    };

    const result = await this.bookingService.listBookings({
      userId: req.user!.userId,
      page: query.page,
      limit: query.limit,
      status: query.status,
      resourceId: query.resourceId,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });

    sendSuccess(res, result.items, 200, result.meta);
  };

  listAll = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as {
      page: number;
      limit: number;
      status?: BookingStatus;
      resourceId?: string;
      sortBy: 'createdAt' | 'slotStart';
      sortOrder: 'asc' | 'desc';
    };

    const result = await this.bookingService.listBookings({
      page: query.page,
      limit: query.limit,
      status: query.status,
      resourceId: query.resourceId,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });

    sendSuccess(res, result.items, 200, result.meta);
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const cancelled = await this.bookingService.cancelBooking(
      req.params.id,
      req.user!
    );
    sendSuccess(res, cancelled, 200);
  };
}

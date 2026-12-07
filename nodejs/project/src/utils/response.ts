import { Response } from 'express';
import { ApiSuccessResponse, PaginationMeta } from '../types/api';

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
): Response<ApiSuccessResponse<T>> {
  const body: ApiSuccessResponse<T> = meta
    ? { success: true, data, meta }
    : { success: true, data };

  return res.status(statusCode).json(body);
}

import { Response } from 'express';
import { ApiSuccessResponse, PaginationMeta } from '../types/api';

// [Step 03: REST API Design] Consistent JSON success envelope with optional pagination meta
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

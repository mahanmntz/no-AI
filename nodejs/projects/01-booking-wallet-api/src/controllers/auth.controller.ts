import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { sendSuccess } from '../utils/response';

// [Step 14: Layered Architecture] Thin HTTP controller for /api/v1/auth
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.register(req.body);
    sendSuccess(res, result, 201);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.login(req.body);
    sendSuccess(res, result, 200);
  };

  me = async (req: Request, res: Response): Promise<void> => {
    sendSuccess(res, { user: req.user }, 200);
  };
}

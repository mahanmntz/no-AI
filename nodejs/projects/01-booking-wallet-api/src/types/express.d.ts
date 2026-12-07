// [Step 01: JS & TS Essentials] Module augmentation to attach req.user safely
import { AuthUser } from './api';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};

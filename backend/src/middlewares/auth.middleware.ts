import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config/env';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
      };
    }
  }
}

export const authenticate: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Brak tokena autoryzacyjnego' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || typeof decoded.userId !== 'number') {
      res.status(401).json({ message: 'Nieprawidłowy token' });
      return;
    }
    req.user = { userId: decoded.userId };
    next();
  } catch {
    res.status(401).json({ message: 'Nieprawidłowy lub wygasły token' });
  }
};

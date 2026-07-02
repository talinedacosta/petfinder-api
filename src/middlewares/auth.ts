import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'segredo_super_secreto_do_petfinder_123!';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: 'CLIENT' | 'BUSINESS';
  };
}

interface JwtPayload {
  userId: string;
  role: 'CLIENT' | 'BUSINESS';
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  // Ler o token do cookie HttpOnly
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({
      status: 'error',
      message: 'Acesso negado. Token não fornecido.'
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = {
      id: decoded.userId,
      role: decoded.role
    };
    next();
  } catch (error) {
    res.status(401).json({
      status: 'error',
      message: 'Token inválido ou expirado.'
    });
  }
};

export const requireRole = (role: 'CLIENT' | 'BUSINESS') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        status: 'error',
        message: 'Não autenticado.'
      });
      return;
    }

    if (req.user.role !== role) {
      res.status(403).json({
        status: 'error',
        message: `Acesso proibido. Requer nível de permissão: ${role}.`
      });
      return;
    }

    next();
  };
};

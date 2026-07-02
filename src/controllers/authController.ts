import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { AuthenticatedRequest } from '../middlewares/auth';

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const user = await AuthService.register(req.body);

      res.status(201).json({
        status: 'success',
        message: 'Usuário cadastrado com sucesso!',
        data: { user }
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'EMAIL_ALREADY_EXISTS') {
          res.status(400).json({
            status: 'error',
            message: 'Este e-mail já está sendo utilizado.'
          });
          return;
        }
      }
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao realizar o cadastro.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { token, user } = await AuthService.login(req.body);

      // Envia o cookie HttpOnly contendo o token JWT assinado
      res.cookie('token', token, {
        httpOnly: true,
        secure: false, // Permitir HTTP local para desenvolvimento
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });

      res.json({
        status: 'success',
        message: 'Login realizado com sucesso!',
        data: { user }
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'INVALID_CREDENTIALS') {
          res.status(400).json({
            status: 'error',
            message: 'Credenciais inválidas (e-mail ou senha incorretos).'
          });
          return;
        }
      }
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao realizar login.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  static logout(req: Request, res: Response): void {
    res.clearCookie('token');
    res.json({
      status: 'success',
      message: 'Logout realizado com sucesso!'
    });
  }

  static async me(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({
          status: 'error',
          message: 'Não autenticado.'
        });
        return;
      }

      const user = await AuthService.getUserById(userId);
      res.json({
        status: 'success',
        data: { user }
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'USER_NOT_FOUND') {
          res.status(404).json({
            status: 'error',
            message: 'Usuário não encontrado.'
          });
          return;
        }
      }
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao obter dados do usuário.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

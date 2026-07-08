import { Response } from 'express';
import { CouponService } from '../services/couponService';
import { AuthenticatedRequest } from '../middlewares/auth';

export class CouponController {
  static async save(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id!;
      const couponId = req.params.couponId as string;

      const userCoupon = await CouponService.saveCouponToWallet(userId, couponId);
      res.status(201).json({
        status: 'success',
        message: 'Cupom salvo na carteira com sucesso!',
        data: { userCoupon }
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'COUPON_NOT_FOUND') {
          res.status(404).json({ status: 'error', message: 'Cupom não encontrado.' });
          return;
        }
        if (error.message === 'COUPON_INACTIVE') {
          res.status(400).json({ status: 'error', message: 'Este cupom não está mais ativo.' });
          return;
        }
        if (error.message === 'COUPON_EXPIRED') {
          res.status(400).json({ status: 'error', message: 'Este cupom já expirou.' });
          return;
        }
        if (error.message === 'COUPON_LIMIT_REACHED') {
          res.status(400).json({ status: 'error', message: 'Este cupom já atingiu o limite de usos.' });
          return;
        }
        if (error.message === 'COUPON_ALREADY_SAVED') {
          res.status(400).json({ status: 'error', message: 'Você já salvou este cupom na sua carteira.' });
          return;
        }
      }
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao salvar cupom.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  static async getWallet(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id!;
      const wallet = await CouponService.getWallet(userId);
      res.json({
        status: 'success',
        data: { wallet }
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao buscar carteira de cupons.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  static async activate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id!;
      const id = req.params.id as string;

      const activated = await CouponService.activateCoupon(userId, id);
      res.json({
        status: 'success',
        message: 'Código de validação gerado com sucesso!',
        data: {
          id: activated.id,
          validationCode: activated.validationCode,
          validationExpiresAt: activated.validationExpiresAt
        }
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'WALLET_ITEM_NOT_FOUND') {
          res.status(404).json({ status: 'error', message: 'Registro de cupom não encontrado.' });
          return;
        }
        if (error.message === 'FORBIDDEN_OWNERSHIP') {
          res.status(403).json({ status: 'error', message: 'Acesso negado. Este cupom pertence a outro usuário.' });
          return;
        }
        if (error.message === 'COUPON_ALREADY_USED') {
          res.status(400).json({ status: 'error', message: 'Este cupom já foi utilizado.' });
          return;
        }
        if (error.message === 'COUPON_INACTIVE') {
          res.status(400).json({ status: 'error', message: 'O cupom original foi desativado.' });
          return;
        }
        if (error.message === 'COUPON_EXPIRED') {
          res.status(400).json({ status: 'error', message: 'Este cupom já expirou.' });
          return;
        }
      }
      res.status(500).json({
        status: 'error',
        message: 'Erro interno ao ativar cupom.',
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

import { z } from 'zod';

export const validateCouponCodeSchema = z.object({
  code: z.string().min(1, 'Código de validação é obrigatório.')
});

export const couponIdParamSchema = z.object({
  couponId: z.string().min(1, 'ID do cupom é obrigatório.')
});

export const walletIdParamSchema = z.object({
  id: z.string().min(1, 'ID do resgate é obrigatório.')
});

import { Router } from 'express';
import { CouponController } from '../controllers/couponController';
import { authMiddleware } from '../middlewares/auth';
import { validateParams } from '../validators/validateMiddleware';
import { couponIdParamSchema, walletIdParamSchema } from '../validators/couponValidator';

const router = Router();

router.post('/:couponId/save', authMiddleware, validateParams(couponIdParamSchema), CouponController.save);
router.get('/my-wallet', authMiddleware, CouponController.getWallet);
router.post('/my-wallet/:id/activate', authMiddleware, validateParams(walletIdParamSchema), CouponController.activate);

export default router;

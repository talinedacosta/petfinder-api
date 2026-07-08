import { Router } from 'express';
import { BusinessController } from '../controllers/businessController';
import { validate } from '../validators/validateMiddleware';
import { authMiddleware, requireRole } from '../middlewares/auth';
import {
  createBusinessSchema,
  updateProfileSchema,
  createServiceSchema,
  createCouponSchema
} from '../validators/businessValidator';
import { validateCouponCodeSchema } from '../validators/couponValidator';

const router = Router();

router.get('/', BusinessController.list);
router.get('/:id', BusinessController.getById);

router.post(
  '/',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(createBusinessSchema),
  BusinessController.create
);

router.put(
  '/:id/profile',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(updateProfileSchema),
  BusinessController.updateProfile
);

router.post(
  '/:businessId/services',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(createServiceSchema),
  BusinessController.createService
);
router.put(
  '/:businessId/services/:id',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(createServiceSchema.partial()),
  BusinessController.updateService
);
router.delete(
  '/:businessId/services/:id',
  authMiddleware,
  requireRole('BUSINESS'),
  BusinessController.deleteService
);

router.post(
  '/:businessId/coupons',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(createCouponSchema),
  BusinessController.createCoupon
);
router.put(
  '/:businessId/coupons/:id',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(createCouponSchema.partial()),
  BusinessController.updateCoupon
);
router.delete(
  '/:businessId/coupons/:id',
  authMiddleware,
  requireRole('BUSINESS'),
  BusinessController.deleteCoupon
);

router.post(
  '/:businessId/coupons/validate',
  authMiddleware,
  requireRole('BUSINESS'),
  validate(validateCouponCodeSchema),
  BusinessController.validateCoupon
);

export default router;

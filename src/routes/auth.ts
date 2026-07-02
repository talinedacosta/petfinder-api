import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validate } from '../validators/validateMiddleware';
import { registerSchema, loginSchema } from '../validators/authValidator';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);

router.post('/logout', AuthController.logout);
router.get('/me', authMiddleware, AuthController.me);

export default router;

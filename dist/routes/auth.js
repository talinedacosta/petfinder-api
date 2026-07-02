"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const validateMiddleware_1 = require("../validators/validateMiddleware");
const authValidator_1 = require("../validators/authValidator");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Rotas públicas com validação de esquema Zod
router.post('/register', (0, validateMiddleware_1.validate)(authValidator_1.registerSchema), authController_1.AuthController.register);
router.post('/login', (0, validateMiddleware_1.validate)(authValidator_1.loginSchema), authController_1.AuthController.login);
// Rota de encerramento de sessão
router.post('/logout', authController_1.AuthController.logout);
// Rota privada de consulta de perfil (exige autenticação ativa)
router.get('/me', auth_1.authMiddleware, authController_1.AuthController.me);
exports.default = router;

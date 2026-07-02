"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'segredo_super_secreto_do_petfinder_123!';
const authMiddleware = (req, res, next) => {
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
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = {
            id: decoded.userId,
            role: decoded.role
        };
        next();
    }
    catch (error) {
        res.status(401).json({
            status: 'error',
            message: 'Token inválido ou expirado.'
        });
    }
};
exports.authMiddleware = authMiddleware;
const requireRole = (role) => {
    return (req, res, next) => {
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
exports.requireRole = requireRole;

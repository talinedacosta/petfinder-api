"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../lib/prisma");
const JWT_SECRET = process.env.JWT_SECRET || 'segredo_super_secreto_do_petfinder_123!';
class AuthService {
    static async register(payload) {
        const { email, password, role, businessName, phone, address } = payload;
        const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error('EMAIL_ALREADY_EXISTS');
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        let user;
        if (role === 'BUSINESS') {
            user = await prisma_1.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    role,
                    businesses: {
                        create: {
                            name: businessName,
                            phone: phone,
                            address: address,
                            images: []
                        }
                    }
                },
                include: {
                    businesses: true
                }
            });
        }
        else {
            user = await prisma_1.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    role
                },
                include: {
                    businesses: true
                }
            });
        }
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    static async login(payload) {
        const { email, password } = payload;
        const user = await prisma_1.prisma.user.findUnique({
            where: { email },
            include: { businesses: true }
        });
        if (!user) {
            throw new Error('INVALID_CREDENTIALS');
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            throw new Error('INVALID_CREDENTIALS');
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        const { password: _, ...userWithoutPassword } = user;
        return { token, user: userWithoutPassword };
    }
    static async getUserById(userId) {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            include: { businesses: true }
        });
        if (!user) {
            throw new Error('USER_NOT_FOUND');
        }
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
}
exports.AuthService = AuthService;

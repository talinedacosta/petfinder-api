"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponService = void 0;
const prisma_1 = require("../lib/prisma");
const client_1 = require("@prisma/client");
class CouponService {
    static async saveCouponToWallet(userId, couponId) {
        const coupon = await prisma_1.prisma.coupon.findUnique({
            where: { id: couponId }
        });
        if (!coupon) {
            throw new Error('COUPON_NOT_FOUND');
        }
        if (!coupon.isActive) {
            throw new Error('COUPON_INACTIVE');
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
            throw new Error('COUPON_EXPIRED');
        }
        if (coupon.limitUses !== null && coupon.usedCount >= coupon.limitUses) {
            throw new Error('COUPON_LIMIT_REACHED');
        }
        const existingWallet = await prisma_1.prisma.userCoupon.findUnique({
            where: {
                userId_couponId: {
                    userId,
                    couponId
                }
            }
        });
        if (existingWallet) {
            throw new Error('COUPON_ALREADY_SAVED');
        }
        return prisma_1.prisma.userCoupon.create({
            data: {
                userId,
                couponId,
                status: client_1.CouponStatus.SAVED
            },
            include: {
                coupon: true
            }
        });
    }
    static async getWallet(userId) {
        return prisma_1.prisma.userCoupon.findMany({
            where: { userId },
            include: {
                coupon: {
                    include: {
                        business: true
                    }
                }
            },
            orderBy: { savedAt: 'desc' }
        });
    }
    static async activateCoupon(userId, userCouponId) {
        const userCoupon = await prisma_1.prisma.userCoupon.findUnique({
            where: { id: userCouponId },
            include: { coupon: true }
        });
        if (!userCoupon) {
            throw new Error('WALLET_ITEM_NOT_FOUND');
        }
        if (userCoupon.userId !== userId) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        if (userCoupon.status !== client_1.CouponStatus.SAVED) {
            throw new Error('COUPON_ALREADY_USED');
        }
        if (!userCoupon.coupon.isActive) {
            throw new Error('COUPON_INACTIVE');
        }
        if (userCoupon.coupon.expiresAt && userCoupon.coupon.expiresAt < new Date()) {
            throw new Error('COUPON_EXPIRED');
        }
        // Gerar um código numérico de 6 dígitos aleatório
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // Válido por 10 minutos
        return prisma_1.prisma.userCoupon.update({
            where: { id: userCouponId },
            data: {
                validationCode: code,
                validationExpiresAt: expiresAt
            }
        });
    }
}
exports.CouponService = CouponService;

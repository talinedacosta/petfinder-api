"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessService = void 0;
const prisma_1 = require("../lib/prisma");
const client_1 = require("@prisma/client");
/*
 * Calcula a distância Haversine em Km entre duas coordenadas geográficas.
 * Utilizado para ordenar estabelecimentos a partir da localização do usuário no frontend.
 */
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(2));
}
class BusinessService {
    static async listBusinesses(userLat, userLng) {
        const businesses = await prisma_1.prisma.business.findMany({
            include: {
                services: true,
                coupons: {
                    where: { isActive: true }
                }
            }
        });
        const mapped = businesses.map(b => {
            let distanceKm = null;
            if (userLat !== undefined && userLng !== undefined && b.latitude !== null && b.longitude !== null) {
                distanceKm = getDistance(userLat, userLng, b.latitude, b.longitude);
            }
            return { ...b, distanceKm };
        });
        if (userLat !== undefined && userLng !== undefined) {
            return mapped.sort((a, b) => {
                if (a.distanceKm === null)
                    return 1;
                if (b.distanceKm === null)
                    return -1;
                return a.distanceKm - b.distanceKm;
            });
        }
        return mapped;
    }
    static async getBusinessById(id, userLat, userLng) {
        const business = await prisma_1.prisma.business.findUnique({
            where: { id },
            include: {
                services: true,
                coupons: {
                    where: { isActive: true }
                }
            }
        });
        if (!business) {
            throw new Error('BUSINESS_NOT_FOUND');
        }
        let distanceKm = null;
        if (userLat !== undefined && userLng !== undefined && business.latitude !== null && business.longitude !== null) {
            distanceKm = getDistance(userLat, userLng, business.latitude, business.longitude);
        }
        return { ...business, distanceKm };
    }
    /*
     * Validação anti-IDOR: garante que a empresa autenticada é de fato proprietária do estabelecimento que tenta manipular.
     */
    static async verifyBusinessOwnership(userId, businessId) {
        const business = await prisma_1.prisma.business.findUnique({
            where: { id: businessId }
        });
        if (!business) {
            throw new Error('BUSINESS_NOT_FOUND');
        }
        if (business.userId !== userId) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        return business;
    }
    static async createBusiness(userId, data) {
        return prisma_1.prisma.business.create({
            data: {
                ...data,
                userId,
                images: data.images || []
            }
        });
    }
    static async updateProfile(userId, businessId, data) {
        await this.verifyBusinessOwnership(userId, businessId);
        return prisma_1.prisma.business.update({
            where: { id: businessId },
            data
        });
    }
    static async createService(userId, businessId, data) {
        await this.verifyBusinessOwnership(userId, businessId);
        return prisma_1.prisma.service.create({
            data: {
                ...data,
                businessId
            }
        });
    }
    static async updateService(userId, businessId, serviceId, data) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const service = await prisma_1.prisma.service.findUnique({ where: { id: serviceId } });
        if (!service) {
            throw new Error('SERVICE_NOT_FOUND');
        }
        if (service.businessId !== business.id) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        return prisma_1.prisma.service.update({
            where: { id: serviceId },
            data
        });
    }
    static async deleteService(userId, businessId, serviceId) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const service = await prisma_1.prisma.service.findUnique({ where: { id: serviceId } });
        if (!service) {
            throw new Error('SERVICE_NOT_FOUND');
        }
        if (service.businessId !== business.id) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        return prisma_1.prisma.service.delete({
            where: { id: serviceId }
        });
    }
    static async createCoupon(userId, businessId, data) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const existingCoupon = await prisma_1.prisma.coupon.findUnique({
            where: {
                businessId_code: {
                    businessId: business.id,
                    code: data.code
                }
            }
        });
        if (existingCoupon) {
            throw new Error('COUPON_CODE_ALREADY_EXISTS');
        }
        return prisma_1.prisma.coupon.create({
            data: {
                ...data,
                businessId: business.id,
                usedCount: 0
            }
        });
    }
    static async updateCoupon(userId, businessId, couponId, data) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const coupon = await prisma_1.prisma.coupon.findUnique({ where: { id: couponId } });
        if (!coupon) {
            throw new Error('COUPON_NOT_FOUND');
        }
        if (coupon.businessId !== business.id) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        if (data.code && data.code !== coupon.code) {
            const existingCoupon = await prisma_1.prisma.coupon.findUnique({
                where: {
                    businessId_code: {
                        businessId: business.id,
                        code: data.code
                    }
                }
            });
            if (existingCoupon) {
                throw new Error('COUPON_CODE_ALREADY_EXISTS');
            }
        }
        return prisma_1.prisma.coupon.update({
            where: { id: couponId },
            data
        });
    }
    static async deleteCoupon(userId, businessId, couponId) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const coupon = await prisma_1.prisma.coupon.findUnique({ where: { id: couponId } });
        if (!coupon) {
            throw new Error('COUPON_NOT_FOUND');
        }
        if (coupon.businessId !== business.id) {
            throw new Error('FORBIDDEN_OWNERSHIP');
        }
        return prisma_1.prisma.coupon.delete({
            where: { id: couponId }
        });
    }
    /*
     * Valida o código de 6 dígitos e dá baixa do cupom no balcão (empresa)
     */
    static async validateAndRedeemCoupon(userId, businessId, validationCode) {
        const business = await this.verifyBusinessOwnership(userId, businessId);
        const userCoupon = await prisma_1.prisma.userCoupon.findUnique({
            where: { validationCode },
            include: { coupon: true }
        });
        if (!userCoupon) {
            throw new Error('INVALID_VALIDATION_CODE');
        }
        if (userCoupon.status === client_1.CouponStatus.USED) {
            throw new Error('COUPON_ALREADY_USED');
        }
        if (userCoupon.validationExpiresAt && userCoupon.validationExpiresAt < new Date()) {
            throw new Error('VALIDATION_CODE_EXPIRED');
        }
        if (userCoupon.coupon.businessId !== business.id) {
            throw new Error('COUPON_BELONGS_TO_OTHER_BUSINESS');
        }
        // Executa em transação para garantir atomicidade (baixa na carteira + incremento no cupom principal)
        return prisma_1.prisma.$transaction(async (tx) => {
            // 1. Marca o cupom como usado na carteira do cliente
            const updatedUserCoupon = await tx.userCoupon.update({
                where: { id: userCoupon.id },
                data: {
                    status: client_1.CouponStatus.USED,
                    usedAt: new Date(),
                    validationCode: null,
                    validationExpiresAt: null
                },
                include: {
                    coupon: true
                }
            });
            // 2. Incrementa o total de usos do cupom da empresa
            await tx.coupon.update({
                where: { id: userCoupon.couponId },
                data: {
                    usedCount: {
                        increment: 1
                    }
                }
            });
            return updatedUserCoupon;
        });
    }
}
exports.BusinessService = BusinessService;

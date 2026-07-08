import { prisma } from '../lib/prisma';
import { Business, Service, Coupon, UserCoupon, CouponStatus } from '@prisma/client';

/* 
 * Calcula a distância Haversine em Km entre duas coordenadas geográficas.
 * Utilizado para ordenar estabelecimentos a partir da localização do usuário no frontend.
 */
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

export type BusinessWithDistance = Business & {
  services: Service[];
  coupons: Coupon[];
  distanceKm: number | null;
};

export class BusinessService {
  static async listBusinesses(userLat?: number, userLng?: number): Promise<BusinessWithDistance[]> {
    const businesses = await prisma.business.findMany({
      include: {
        services: true,
        coupons: {
          where: { isActive: true }
        }
      }
    });

    const mapped = businesses.map(b => {
      let distanceKm: number | null = null;
      if (userLat !== undefined && userLng !== undefined && b.latitude !== null && b.longitude !== null) {
        distanceKm = getDistance(userLat, userLng, b.latitude, b.longitude);
      }
      return { ...b, distanceKm } as BusinessWithDistance;
    });

    if (userLat !== undefined && userLng !== undefined) {
      return mapped.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    return mapped;
  }

  static async getBusinessById(id: string, userLat?: number, userLng?: number): Promise<BusinessWithDistance> {
    const business = await prisma.business.findUnique({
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

    let distanceKm: number | null = null;
    if (userLat !== undefined && userLng !== undefined && business.latitude !== null && business.longitude !== null) {
      distanceKm = getDistance(userLat, userLng, business.latitude, business.longitude);
    }

    return { ...business, distanceKm } as BusinessWithDistance;
  }

  static async verifyBusinessOwnership(userId: string, businessId: string): Promise<Business> {
    const business = await prisma.business.findUnique({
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

  static async createBusiness(userId: string, data: Omit<Business, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Business> {
    return prisma.business.create({
      data: {
        ...data,
        userId,
        images: data.images || []
      }
    });
  }

  static async updateProfile(
    userId: string,
    businessId: string,
    data: Partial<Omit<Business, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<Business> {
    await this.verifyBusinessOwnership(userId, businessId);

    return prisma.business.update({
      where: { id: businessId },
      data
    });
  }

  static async createService(
    userId: string,
    businessId: string,
    data: Omit<Service, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>
  ): Promise<Service> {
    await this.verifyBusinessOwnership(userId, businessId);

    return prisma.service.create({
      data: {
        ...data,
        businessId
      }
    });
  }

  static async updateService(
    userId: string,
    businessId: string,
    serviceId: string,
    data: Partial<Omit<Service, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>>
  ): Promise<Service> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      throw new Error('SERVICE_NOT_FOUND');
    }

    if (service.businessId !== business.id) {
      throw new Error('FORBIDDEN_OWNERSHIP');
    }

    return prisma.service.update({
      where: { id: serviceId },
      data
    });
  }

  static async deleteService(userId: string, businessId: string, serviceId: string): Promise<Service> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      throw new Error('SERVICE_NOT_FOUND');
    }

    if (service.businessId !== business.id) {
      throw new Error('FORBIDDEN_OWNERSHIP');
    }

    return prisma.service.delete({
      where: { id: serviceId }
    });
  }

  static async createCoupon(
    userId: string,
    businessId: string,
    data: Omit<Coupon, 'id' | 'businessId' | 'usedCount' | 'createdAt' | 'updatedAt'>
  ): Promise<Coupon> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const existingCoupon = await prisma.coupon.findUnique({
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

    return prisma.coupon.create({
      data: {
        ...data,
        businessId: business.id,
        usedCount: 0
      }
    });
  }

  static async updateCoupon(
    userId: string,
    businessId: string,
    couponId: string,
    data: Partial<Omit<Coupon, 'id' | 'businessId' | 'usedCount' | 'createdAt' | 'updatedAt'>>
  ): Promise<Coupon> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
    if (!coupon) {
      throw new Error('COUPON_NOT_FOUND');
    }

    if (coupon.businessId !== business.id) {
      throw new Error('FORBIDDEN_OWNERSHIP');
    }

    if (data.code && data.code !== coupon.code) {
      const existingCoupon = await prisma.coupon.findUnique({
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

    return prisma.coupon.update({
      where: { id: couponId },
      data
    });
  }

  static async deleteCoupon(userId: string, businessId: string, couponId: string): Promise<Coupon> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
    if (!coupon) {
      throw new Error('COUPON_NOT_FOUND');
    }

    if (coupon.businessId !== business.id) {
      throw new Error('FORBIDDEN_OWNERSHIP');
    }

    return prisma.coupon.delete({
      where: { id: couponId }
    });
  }

  static async validateAndRedeemCoupon(
    userId: string,
    businessId: string,
    validationCode: string
  ): Promise<UserCoupon & { coupon: Coupon }> {
    const business = await this.verifyBusinessOwnership(userId, businessId);

    const userCoupon = await prisma.userCoupon.findUnique({
      where: { validationCode },
      include: { coupon: true }
    });

    if (!userCoupon) {
      throw new Error('INVALID_VALIDATION_CODE');
    }

    if (userCoupon.status === CouponStatus.USED) {
      throw new Error('COUPON_ALREADY_USED');
    }

    if (userCoupon.validationExpiresAt && userCoupon.validationExpiresAt < new Date()) {
      throw new Error('VALIDATION_CODE_EXPIRED');
    }

    if (userCoupon.coupon.businessId !== business.id) {
      throw new Error('COUPON_BELONGS_TO_OTHER_BUSINESS');
    }

    return prisma.$transaction(async (tx) => {
      const updatedUserCoupon = await tx.userCoupon.update({
        where: { id: userCoupon.id },
        data: {
          status: CouponStatus.USED,
          usedAt: new Date(),
          validationCode: null,
          validationExpiresAt: null
        },
        include: {
          coupon: true
        }
      });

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


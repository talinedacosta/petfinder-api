import { prisma } from '../lib/prisma';
import { UserCoupon, CouponStatus } from '@prisma/client';

export class CouponService {
  static async saveCouponToWallet(userId: string, couponId: string): Promise<UserCoupon> {
    const coupon = await prisma.coupon.findUnique({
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

    const existingWallet = await prisma.userCoupon.findUnique({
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

    return prisma.userCoupon.create({
      data: {
        userId,
        couponId,
        status: CouponStatus.SAVED
      },
      include: {
        coupon: true
      }
    });
  }

  static async getWallet(userId: string): Promise<UserCoupon[]> {
    return prisma.userCoupon.findMany({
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

  static async activateCoupon(userId: string, userCouponId: string): Promise<UserCoupon> {
    const userCoupon = await prisma.userCoupon.findUnique({
      where: { id: userCouponId },
      include: { coupon: true }
    });

    if (!userCoupon) {
      throw new Error('WALLET_ITEM_NOT_FOUND');
    }

    if (userCoupon.userId !== userId) {
      throw new Error('FORBIDDEN_OWNERSHIP');
    }

    if (userCoupon.status !== CouponStatus.SAVED) {
      throw new Error('COUPON_ALREADY_USED');
    }

    if (!userCoupon.coupon.isActive) {
      throw new Error('COUPON_INACTIVE');
    }

    if (userCoupon.coupon.expiresAt && userCoupon.coupon.expiresAt < new Date()) {
      throw new Error('COUPON_EXPIRED');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    return prisma.userCoupon.update({
      where: { id: userCouponId },
      data: {
        validationCode: code,
        validationExpiresAt: expiresAt
      }
    });
  }
}

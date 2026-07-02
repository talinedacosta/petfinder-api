import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { User, Business } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'segredo_super_secreto_do_petfinder_123!';

export type UserProfile = Omit<User, 'password'> & {
  businesses?: Business[];
};

export class AuthService {
  static async register(payload: {
    email: string;
    password: string;
    role: 'CLIENT' | 'BUSINESS';
    businessName?: string;
    phone?: string;
    address?: string;
  }): Promise<UserProfile> {
    const { email, password, role, businessName, phone, address } = payload;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error('EMAIL_ALREADY_EXISTS');
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    let user;

    if (role === 'BUSINESS') {
      user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          role,
          businesses: {
            create: {
              name: businessName!,
              phone: phone!,
              address: address!,
              images: []
            }
          }
        },
        include: {
          businesses: true
        }
      });
    } else {
      user = await prisma.user.create({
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

  static async login(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: UserProfile }> {
    const { email, password } = payload;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { businesses: true }
    });

    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  static async getUserById(userId: string): Promise<UserProfile> {
    const user = await prisma.user.findUnique({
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

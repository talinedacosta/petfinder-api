import { z } from 'zod';

export const createBusinessSchema = z.object({
  name: z.string().min(1, 'Nome do estabelecimento é obrigatório.'),
  description: z.string().optional(),
  phone: z.string().min(1, 'Telefone é obrigatório.'),
  address: z.string().min(1, 'Endereço é obrigatório.'),
  logoUrl: z.string().url('Formato de URL do logotipo inválido.').optional().nullable(),
  images: z.array(z.string().url('Formato de URL de imagem inválido.')).optional(),
  openingHours: z.string().optional(),
  latitude: z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.').optional().nullable(),
  longitude: z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.').optional().nullable()
});

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Nome do estabelecimento não pode estar em branco.').optional(),
  description: z.string().optional(),
  phone: z.string().min(1, 'Telefone não pode estar em branco.').optional(),
  address: z.string().min(1, 'Endereço não pode estar em branco.').optional(),
  logoUrl: z.string().url('Formato de URL do logotipo inválido.').nullable().optional(),
  images: z.array(z.string().url('Formato de URL de imagem inválido.')).optional(),
  openingHours: z.string().optional(),
  latitude: z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.').optional().nullable(),
  longitude: z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.').optional().nullable()
});

export const createServiceSchema = z.object({
  name: z.string().min(1, 'Nome do serviço é obrigatório.'),
  description: z.string().optional(),
  price: z.number().nonnegative('O preço deve ser um valor positivo ou zero.').optional().nullable(),
  duration: z.number().int().positive('A duração deve ser maior que zero.').optional().nullable()
});

export const createCouponSchema = z.object({
  code: z
    .string()
    .min(1, 'Código do cupom é obrigatório.')
    .transform(val => val.toUpperCase().trim()),
  description: z.string().min(1, 'Descrição do cupom é obrigatória.'),
  discount: z.string().min(1, 'Informação de desconto é obrigatória.'),
  isActive: z.boolean().optional(),
  expiresAt: z.coerce.date().optional().nullable(),
  limitUses: z.number().int().positive('O limite de usos deve ser maior que zero.').optional().nullable()
});

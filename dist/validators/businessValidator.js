"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCouponSchema = exports.createServiceSchema = exports.updateProfileSchema = exports.createBusinessSchema = void 0;
const zod_1 = require("zod");
exports.createBusinessSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome do estabelecimento é obrigatório.'),
    description: zod_1.z.string().optional(),
    phone: zod_1.z.string().min(1, 'Telefone é obrigatório.'),
    address: zod_1.z.string().min(1, 'Endereço é obrigatório.'),
    logoUrl: zod_1.z.string().url('Formato de URL do logotipo inválido.').optional().nullable(),
    images: zod_1.z.array(zod_1.z.string().url('Formato de URL de imagem inválido.')).optional(),
    openingHours: zod_1.z.string().optional(),
    latitude: zod_1.z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.').optional().nullable(),
    longitude: zod_1.z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.').optional().nullable()
});
exports.updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome do estabelecimento não pode estar em branco.').optional(),
    description: zod_1.z.string().optional(),
    phone: zod_1.z.string().min(1, 'Telefone não pode estar em branco.').optional(),
    address: zod_1.z.string().min(1, 'Endereço não pode estar em branco.').optional(),
    logoUrl: zod_1.z.string().url('Formato de URL do logotipo inválido.').nullable().optional(),
    images: zod_1.z.array(zod_1.z.string().url('Formato de URL de imagem inválido.')).optional(),
    openingHours: zod_1.z.string().optional(),
    latitude: zod_1.z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.').optional().nullable(),
    longitude: zod_1.z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.').optional().nullable()
});
exports.createServiceSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Nome do serviço é obrigatório.'),
    description: zod_1.z.string().optional(),
    price: zod_1.z.number().nonnegative('O preço deve ser um valor positivo ou zero.').optional().nullable(),
    duration: zod_1.z.number().int().positive('A duração deve ser maior que zero.').optional().nullable()
});
exports.createCouponSchema = zod_1.z.object({
    code: zod_1.z
        .string()
        .min(1, 'Código do cupom é obrigatório.')
        .transform(val => val.toUpperCase().trim()),
    description: zod_1.z.string().min(1, 'Descrição do cupom é obrigatória.'),
    discount: zod_1.z.string().min(1, 'Informação de desconto é obrigatória.'),
    isActive: zod_1.z.boolean().optional(),
    expiresAt: zod_1.z.coerce.date().optional().nullable(),
    limitUses: zod_1.z.number().int().positive('O limite de usos deve ser maior que zero.').optional().nullable()
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .min(1, 'E-mail é obrigatório.')
        .email('Formato de e-mail inválido.'),
    password: zod_1.z
        .string()
        .min(6, 'A senha deve conter pelo menos 6 caracteres.'),
    role: zod_1.z.enum(['CLIENT', 'BUSINESS'], {
        message: 'O tipo de conta (role) deve ser CLIENT ou BUSINESS.'
    }),
    businessName: zod_1.z.string().optional(),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional()
}).refine(data => {
    // Se for BUSINESS, exige os campos obrigatórios da empresa
    if (data.role === 'BUSINESS') {
        return !!data.businessName && !!data.phone && !!data.address;
    }
    return true;
}, {
    message: 'Nome do estabelecimento, telefone e endereço são obrigatórios para contas de empresas.',
    path: ['businessName'] // Onde o erro será reportado
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .min(1, 'E-mail é obrigatório.')
        .email('Formato de e-mail inválido.'),
    password: zod_1.z
        .string()
        .min(1, 'A senha não pode estar em branco.')
});

import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .min(1, 'E-mail é obrigatório.')
    .email('Formato de e-mail inválido.'),
  password: z
    .string()
    .min(6, 'A senha deve conter pelo menos 6 caracteres.'),
  role: z.enum(['CLIENT', 'BUSINESS'], {
    message: 'O tipo de conta (role) deve ser CLIENT ou BUSINESS.'
  }),
  businessName: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional()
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

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'E-mail é obrigatório.')
    .email('Formato de e-mail inválido.'),
  password: z
    .string()
    .min(1, 'A senha não pode estar em branco.')
});

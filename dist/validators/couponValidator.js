"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.walletIdParamSchema = exports.couponIdParamSchema = exports.validateCouponCodeSchema = void 0;
const zod_1 = require("zod");
exports.validateCouponCodeSchema = zod_1.z.object({
    code: zod_1.z.string().min(1, 'Código de validação é obrigatório.')
});
exports.couponIdParamSchema = zod_1.z.object({
    couponId: zod_1.z.string().min(1, 'ID do cupom é obrigatório.')
});
exports.walletIdParamSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID do resgate é obrigatório.')
});

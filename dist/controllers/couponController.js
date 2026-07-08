"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponController = void 0;
const couponService_1 = require("../services/couponService");
class CouponController {
    static async save(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({ status: 'error', message: 'Não autenticado.' });
                return;
            }
            const couponId = req.params.couponId;
            const userCoupon = await couponService_1.CouponService.saveCouponToWallet(userId, couponId);
            res.status(201).json({
                status: 'success',
                message: 'Cupom salvo na carteira com sucesso!',
                data: { userCoupon }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'COUPON_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Cupom não encontrado.' });
                    return;
                }
                if (error.message === 'COUPON_INACTIVE') {
                    res.status(400).json({ status: 'error', message: 'Este cupom não está mais ativo.' });
                    return;
                }
                if (error.message === 'COUPON_EXPIRED') {
                    res.status(400).json({ status: 'error', message: 'Este cupom já expirou.' });
                    return;
                }
                if (error.message === 'COUPON_LIMIT_REACHED') {
                    res.status(400).json({ status: 'error', message: 'Este cupom já atingiu o limite de usos.' });
                    return;
                }
                if (error.message === 'COUPON_ALREADY_SAVED') {
                    res.status(400).json({ status: 'error', message: 'Você já salvou este cupom na sua carteira.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao salvar cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async getWallet(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({ status: 'error', message: 'Não autenticado.' });
                return;
            }
            const wallet = await couponService_1.CouponService.getWallet(userId);
            res.json({
                status: 'success',
                data: { wallet }
            });
        }
        catch (error) {
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao buscar carteira de cupons.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async activate(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({ status: 'error', message: 'Não autenticado.' });
                return;
            }
            const id = req.params.id;
            const activated = await couponService_1.CouponService.activateCoupon(userId, id);
            res.json({
                status: 'success',
                message: 'Código de validação gerado com sucesso!',
                data: {
                    id: activated.id,
                    validationCode: activated.validationCode,
                    validationExpiresAt: activated.validationExpiresAt
                }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'WALLET_ITEM_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Registro de cupom não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. Este cupom pertence a outro usuário.' });
                    return;
                }
                if (error.message === 'COUPON_ALREADY_USED') {
                    res.status(400).json({ status: 'error', message: 'Este cupom já foi utilizado.' });
                    return;
                }
                if (error.message === 'COUPON_INACTIVE') {
                    res.status(400).json({ status: 'error', message: 'O cupom original foi desativado.' });
                    return;
                }
                if (error.message === 'COUPON_EXPIRED') {
                    res.status(400).json({ status: 'error', message: 'Este cupom já expirou.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao ativar cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
}
exports.CouponController = CouponController;

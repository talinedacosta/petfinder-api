"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessController = void 0;
const businessService_1 = require("../services/businessService");
class BusinessController {
    static async list(req, res) {
        try {
            const lat = req.query.lat ? parseFloat(req.query.lat) : undefined;
            const lng = req.query.lng ? parseFloat(req.query.lng) : undefined;
            const businesses = await businessService_1.BusinessService.listBusinesses(lat, lng);
            res.json({
                status: 'success',
                data: { businesses }
            });
        }
        catch (error) {
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao listar estabelecimentos.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async getById(req, res) {
        try {
            const id = req.params.id;
            const lat = req.query.lat ? parseFloat(req.query.lat) : undefined;
            const lng = req.query.lng ? parseFloat(req.query.lng) : undefined;
            const business = await businessService_1.BusinessService.getBusinessById(id, lat, lng);
            res.json({
                status: 'success',
                data: { business }
            });
        }
        catch (error) {
            if (error instanceof Error && error.message === 'BUSINESS_NOT_FOUND') {
                res.status(404).json({
                    status: 'error',
                    message: 'Estabelecimento não encontrado.'
                });
                return;
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao obter detalhes do estabelecimento.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async create(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({ status: 'error', message: 'Não autenticado.' });
                return;
            }
            const business = await businessService_1.BusinessService.createBusiness(userId, req.body);
            res.status(201).json({
                status: 'success',
                message: 'Estabelecimento cadastrado com sucesso!',
                data: { business }
            });
        }
        catch (error) {
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao cadastrar estabelecimento.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async updateProfile(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.id;
            const business = await businessService_1.BusinessService.updateProfile(userId, businessId, req.body);
            res.json({
                status: 'success',
                message: 'Perfil do estabelecimento atualizado com sucesso!',
                data: { business }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. Este estabelecimento pertence a outro usuário.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao atualizar perfil do estabelecimento.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async createService(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const service = await businessService_1.BusinessService.createService(userId, businessId, req.body);
            res.status(201).json({
                status: 'success',
                message: 'Serviço cadastrado com sucesso!',
                data: { service }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. Este estabelecimento pertence a outro usuário.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao cadastrar serviço.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async updateService(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const serviceId = req.params.id;
            const service = await businessService_1.BusinessService.updateService(userId, businessId, serviceId, req.body);
            res.json({
                status: 'success',
                message: 'Serviço atualizado com sucesso!',
                data: { service }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND' || error.message === 'SERVICE_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento ou serviço não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. O recurso especificado pertence a outro usuário.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao atualizar serviço.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async deleteService(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const serviceId = req.params.id;
            await businessService_1.BusinessService.deleteService(userId, businessId, serviceId);
            res.json({
                status: 'success',
                message: 'Serviço removido com sucesso!'
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND' || error.message === 'SERVICE_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento ou serviço não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. O recurso especificado pertence a outro usuário.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao remover serviço.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async createCoupon(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const coupon = await businessService_1.BusinessService.createCoupon(userId, businessId, req.body);
            res.status(201).json({
                status: 'success',
                message: 'Cupom de desconto criado com sucesso!',
                data: { coupon }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. Este estabelecimento pertence a outro usuário.' });
                    return;
                }
                if (error.message === 'COUPON_CODE_ALREADY_EXISTS') {
                    res.status(400).json({
                        status: 'error',
                        message: 'Você já possui um cupom cadastrado com este mesmo código neste estabelecimento.'
                    });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao criar cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async updateCoupon(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const couponId = req.params.id;
            const coupon = await businessService_1.BusinessService.updateCoupon(userId, businessId, couponId, req.body);
            res.json({
                status: 'success',
                message: 'Cupom atualizado com sucesso!',
                data: { coupon }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND' || error.message === 'COUPON_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento ou cupom não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. O recurso especificado pertence a outro usuário.' });
                    return;
                }
                if (error.message === 'COUPON_CODE_ALREADY_EXISTS') {
                    res.status(400).json({ status: 'error', message: 'Você já possui um cupom cadastrado com este novo código neste estabelecimento.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao atualizar cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async deleteCoupon(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const couponId = req.params.id;
            await businessService_1.BusinessService.deleteCoupon(userId, businessId, couponId);
            res.json({
                status: 'success',
                message: 'Cupom removido com sucesso!'
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND' || error.message === 'COUPON_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento ou cupom não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. O recurso especificado pertence a outro usuário.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao remover cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
    static async validateCoupon(req, res) {
        try {
            const userId = req.user?.id;
            const businessId = req.params.businessId;
            const { code } = req.body;
            const redeemed = await businessService_1.BusinessService.validateAndRedeemCoupon(userId, businessId, code);
            res.json({
                status: 'success',
                message: 'Cupom validado e resgatado com sucesso!',
                data: {
                    id: redeemed.id,
                    status: redeemed.status,
                    usedAt: redeemed.usedAt,
                    coupon: {
                        code: redeemed.coupon.code,
                        description: redeemed.coupon.description,
                        discount: redeemed.coupon.discount
                    }
                }
            });
        }
        catch (error) {
            if (error instanceof Error) {
                if (error.message === 'BUSINESS_NOT_FOUND') {
                    res.status(404).json({ status: 'error', message: 'Estabelecimento não encontrado.' });
                    return;
                }
                if (error.message === 'FORBIDDEN_OWNERSHIP') {
                    res.status(403).json({ status: 'error', message: 'Acesso negado. Este estabelecimento pertence a outro usuário.' });
                    return;
                }
                if (error.message === 'INVALID_VALIDATION_CODE') {
                    res.status(400).json({ status: 'error', message: 'Código de validação inválido.' });
                    return;
                }
                if (error.message === 'COUPON_ALREADY_USED') {
                    res.status(400).json({ status: 'error', message: 'Este cupom já foi utilizado pelo cliente.' });
                    return;
                }
                if (error.message === 'VALIDATION_CODE_EXPIRED') {
                    res.status(400).json({ status: 'error', message: 'O código de validação expirou. Solicite um novo código ao cliente.' });
                    return;
                }
                if (error.message === 'COUPON_BELONGS_TO_OTHER_BUSINESS') {
                    res.status(400).json({ status: 'error', message: 'Este cupom pertence a outro estabelecimento.' });
                    return;
                }
            }
            res.status(500).json({
                status: 'error',
                message: 'Erro interno ao validar cupom.',
                error: error instanceof Error ? error.message : String(error)
            });
        }
    }
}
exports.BusinessController = BusinessController;

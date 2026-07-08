"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateParams = exports.validate = void 0;
const zod_1 = require("zod");
const validate = (schema) => {
    return async (req, res, next) => {
        try {
            const parsed = await schema.parseAsync(req.body);
            req.body = parsed;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({
                    status: 'error',
                    message: 'Erro de validação nos dados enviados.',
                    errors: error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message
                    }))
                });
                return;
            }
            next(error);
        }
    };
};
exports.validate = validate;
const validateParams = (schema) => {
    return async (req, res, next) => {
        try {
            const parsed = await schema.parseAsync(req.params);
            req.params = parsed;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                res.status(400).json({
                    status: 'error',
                    message: 'Erro de validação nos parâmetros da rota.',
                    errors: error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message
                    }))
                });
                return;
            }
            next(error);
        }
    };
};
exports.validateParams = validateParams;

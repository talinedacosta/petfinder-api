"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const prisma_1 = require("./lib/prisma");
const auth_1 = __importDefault(require("./routes/auth"));
const businessRoutes_1 = __importDefault(require("./routes/businessRoutes"));
const coupon_1 = __importDefault(require("./routes/coupon"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
// Roteamento
app.use('/api/auth', auth_1.default);
app.use('/api/business', businessRoutes_1.default);
app.use('/api/coupon', coupon_1.default);
// Rota de teste inicial para garantir o funcionamento
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Backend do Petfinder está ativo e rodando!'
    });
});
// Rota de teste de conexão com o banco de dados
app.get('/api/test-db', async (req, res) => {
    try {
        const userCount = await prisma_1.prisma.user.count();
        res.json({
            status: 'success',
            message: 'Conexão com o banco de dados PostgreSQL ativa!',
            data: { userCount }
        });
    }
    catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Falha ao conectar no banco de dados',
            error: error instanceof Error ? error.message : String(error)
        });
    }
});
app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso na porta ${PORT}`);
});

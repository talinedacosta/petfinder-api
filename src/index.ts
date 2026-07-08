import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { prisma } from './lib/prisma';
import authRoutes from './routes/authRoutes';
import businessRoutes from './routes/businessRoutes';
import couponRoutes from './routes/couponRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Roteamento
app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/coupon', couponRoutes);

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
    const userCount = await prisma.user.count();
    res.json({
      status: 'success',
      message: 'Conexão com o banco de dados PostgreSQL ativa!',
      data: { userCount }
    });
  } catch (error) {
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

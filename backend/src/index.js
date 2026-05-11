import './bootstrap.js'; // doit rester en TÊTE — charge .env avant les autres imports
import express from 'express';
import cors from 'cors';
import { solveRouter } from './routes/solve.js';
import { generateRouter } from './routes/generate.js';
import { verifyRouter } from './routes/verify.js';
import { errorHandler } from './middleware/errorHandler.js';

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY manquante. Créez un fichier .env basé sur .env.example');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5177'
}));
app.use(express.json({ limit: '200kb' }));

// Routes — 3 modes
app.use('/api', solveRouter);
app.use('/api', generateRouter);
app.use('/api', verifyRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🧪 Químia IA backend rodando na porta ${PORT}`);
  console.log(`   Modes: /api/solve | /api/generate | /api/verify`);
});

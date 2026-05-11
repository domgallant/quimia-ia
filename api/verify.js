import Anthropic from '@anthropic-ai/sdk';
import { buildVerifyPrompt, VALID_CATEGORIES } from './prompts.js';

const client = new Anthropic();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const start = Date.now();

  try {
    const { code, context, category } = req.body;

    if (!code || typeof code !== 'string' || code.trim().length === 0) {
      return res.status(400).json({ error: 'O campo "code" é obrigatório.', code: 'INVALID_CODE' });
    }
    if (code.length > 10000) {
      return res.status(400).json({ error: 'O código é muito longo. Máximo 10000 caracteres.', code: 'CODE_TOO_LONG' });
    }

    const selectedCategory = VALID_CATEGORIES.includes(category) ? category : 'Problema Livre';
    const selectedContext = (typeof context === 'string' && context.trim().length > 0 && context.length < 2000)
      ? context.trim()
      : null;

    const systemPrompt = buildVerifyPrompt(selectedCategory, selectedContext);

    const userMessage = `Analise este código Python:\n\n\`\`\`python\n${code}\n\`\`\`${
      selectedContext ? `\n\nContexto: ${selectedContext}` : ''
    }`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }, { signal: AbortSignal.timeout(55000) });

    if (response.stop_reason === 'max_tokens') {
      console.warn(`[${new Date().toISOString()}] VERIFY TRUNCATED | ${selectedCategory} | ${Date.now() - start}ms`);
      return res.status(422).json({
        error: 'A resposta foi truncada. Tente um código mais curto ou divida em partes.',
        code: 'RESPONSE_TRUNCATED',
      });
    }

    const content = response.content[0]?.text || '';
    console.log(`[${new Date().toISOString()}] VERIFY | ${selectedCategory} | ${Date.now() - start}ms`);
    res.json({ content });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] VERIFY ERROR | ${Date.now() - start}ms |`, error.message);
    if (error.status === 401) return res.status(401).json({ error: 'Chave API inválida.', code: 'AUTH_ERROR' });
    if (error.status === 429) return res.status(429).json({ error: 'Muitas requisições. Tente novamente em alguns segundos.', code: 'RATE_LIMIT' });
    if (error.status === 529 || error.code === 'ETIMEDOUT' || error.name === 'AbortError' || error.name === 'TimeoutError') {
      return res.status(504).json({ error: 'O modelo demorou muito. Tente novamente.', code: 'TIMEOUT' });
    }
    res.status(500).json({ error: 'Erro interno do servidor.', code: 'INTERNAL_ERROR' });
  }
}

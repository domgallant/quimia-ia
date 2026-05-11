import Anthropic from '@anthropic-ai/sdk';
import { buildSolvePrompt, VALID_CATEGORIES } from './prompts.js';

const client = new Anthropic();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const start = Date.now();

  try {
    const { problem, category, history } = req.body;

    if (!problem || typeof problem !== 'string' || problem.trim().length === 0) {
      return res.status(400).json({ error: 'O campo "problem" é obrigatório.', code: 'INVALID_PROBLEM' });
    }
    if (problem.length > 5000) {
      return res.status(400).json({ error: 'O enunciado é muito longo. Máximo 5000 caracteres.', code: 'PROBLEM_TOO_LONG' });
    }

    const selectedCategory = VALID_CATEGORIES.includes(category) ? category : 'Problema Livre';
    const systemPrompt = buildSolvePrompt(selectedCategory);

    const messages = [];
    if (Array.isArray(history)) {
      for (const msg of history.slice(-20)) {
        if (msg.role === 'user' || msg.role === 'assistant') {
          messages.push({ role: msg.role, content: msg.content });
        }
      }
    }
    messages.push({ role: 'user', content: problem });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: systemPrompt,
      messages,
    }, { signal: AbortSignal.timeout(55000) });

    if (response.stop_reason === 'max_tokens') {
      console.warn(`[${new Date().toISOString()}] SOLVE TRUNCATED | ${selectedCategory} | ${Date.now() - start}ms`);
      return res.status(422).json({
        error: 'A resposta foi truncada. Tente um problema mais simples ou divida em etapas.',
        code: 'RESPONSE_TRUNCATED',
      });
    }

    const content = response.content[0]?.text || '';
    console.log(`[${new Date().toISOString()}] SOLVE | ${selectedCategory} | ${Date.now() - start}ms`);
    res.json({ content });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] SOLVE ERROR | ${Date.now() - start}ms |`, error.message);
    if (error.status === 401) return res.status(401).json({ error: 'Chave API inválida.', code: 'AUTH_ERROR' });
    if (error.status === 429) return res.status(429).json({ error: 'Muitas requisições. Tente novamente em alguns segundos.', code: 'RATE_LIMIT' });
    if (error.status === 529 || error.code === 'ETIMEDOUT' || error.name === 'AbortError' || error.name === 'TimeoutError') {
      return res.status(504).json({ error: 'O modelo demorou muito. Tente novamente.', code: 'TIMEOUT' });
    }
    res.status(500).json({ error: 'Erro interno do servidor.', code: 'INTERNAL_ERROR' });
  }
}

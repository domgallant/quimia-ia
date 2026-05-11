import Anthropic from '@anthropic-ai/sdk';
import { buildGeneratePrompt, VALID_CATEGORIES } from './prompts.js';

const client = new Anthropic();

const VALID_DIFFICULTIES = ['Básico', 'Intermediário', 'Avançado', 'Nível concurso'];
const VALID_EXAM_STYLES = ['none', 'UNICAMP', 'USP', 'ITA', 'ENEM', 'Concurso público'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const start = Date.now();

  try {
    const { category, difficulty, topic, examStyle } = req.body;

    const selectedCategory = VALID_CATEGORIES.includes(category) ? category : 'Problema Livre';
    const selectedDifficulty = VALID_DIFFICULTIES.includes(difficulty) ? difficulty : 'Intermediário';
    const selectedExamStyle = VALID_EXAM_STYLES.includes(examStyle) ? examStyle : 'none';
    const selectedTopic = (typeof topic === 'string' && topic.trim().length > 0 && topic.length < 200)
      ? topic.trim()
      : null;

    const systemPrompt = buildGeneratePrompt(selectedCategory, selectedDifficulty, selectedExamStyle, selectedTopic);

    const userMessage = `Gere um problema de ${selectedCategory} no nível ${selectedDifficulty}.${
      selectedTopic ? ` Subtema: ${selectedTopic}.` : ''
    }${
      selectedExamStyle !== 'none' ? ` Estilo: ${selectedExamStyle}.` : ''
    }`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }, { signal: AbortSignal.timeout(55000) });

    if (response.stop_reason === 'max_tokens') {
      console.warn(`[${new Date().toISOString()}] GENERATE TRUNCATED | ${selectedCategory} | ${selectedDifficulty} | ${Date.now() - start}ms`);
      return res.status(422).json({
        error: 'A resposta foi truncada. Tente um problema mais simples ou divida em etapas.',
        code: 'RESPONSE_TRUNCATED',
      });
    }

    const content = response.content[0]?.text || '';
    console.log(`[${new Date().toISOString()}] GENERATE | ${selectedCategory} | ${selectedDifficulty} | ${Date.now() - start}ms`);
    res.json({ content });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] GENERATE ERROR | ${Date.now() - start}ms |`, error.message);
    if (error.status === 401) return res.status(401).json({ error: 'Chave API inválida.', code: 'AUTH_ERROR' });
    if (error.status === 429) return res.status(429).json({ error: 'Muitas requisições. Tente novamente em alguns segundos.', code: 'RATE_LIMIT' });
    if (error.status === 529 || error.code === 'ETIMEDOUT' || error.name === 'AbortError' || error.name === 'TimeoutError') {
      return res.status(504).json({ error: 'O modelo demorou muito. Tente novamente.', code: 'TIMEOUT' });
    }
    res.status(500).json({ error: 'Erro interno do servidor.', code: 'INTERNAL_ERROR' });
  }
}

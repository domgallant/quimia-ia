// Parse la réponse Claude en sections basées sur les marqueurs.
// Les marqueurs DOIVENT être en début de ligne (ou début de texte) pour
// éviter de matcher accidentellement un marqueur dans un commentaire Python.
const ALL_MARKERS = [
  'CONCEITO', 'ABORDAGEM', 'CODIGO', 'INTERPRETACAO',
  'ENUNCIADO', 'DADOS', 'DICA',
  'ANALISE', 'ERROS', 'CORRECAO', 'MELHORIAS',
];

function findMarkerOccurrences(text, marker) {
  const re = new RegExp(`(^|\\n)\\[${marker}\\]`, 'g');
  const matches = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    matches.push(m.index + (m[1] ? 1 : 0));
  }
  return matches;
}

export function parseResponse(text) {
  if (!text) return [{ type: 'TEXT', content: '' }];

  const found = [];
  for (const marker of ALL_MARKERS) {
    const positions = findMarkerOccurrences(text, marker);
    if (positions.length > 1 && import.meta.env.DEV) {
      console.warn(`[parseResponse] Marqueur [${marker}] trouvé ${positions.length} fois — utilisation de la 1ère occurrence`);
    }
    if (positions.length > 0) {
      found.push({ marker, idx: positions[0] });
    }
  }

  if (found.length === 0) {
    return [{ type: 'TEXT', content: text }];
  }

  found.sort((a, b) => a.idx - b.idx);

  const sections = [];

  if (found[0].idx > 0) {
    const preamble = text.slice(0, found[0].idx).trim();
    if (preamble) {
      sections.push({ type: 'TEXT', content: preamble });
    }
  }

  for (let i = 0; i < found.length; i++) {
    const { marker, idx } = found[i];
    const contentStart = idx + marker.length + 2; // +2 pour [ ]
    const contentEnd = i + 1 < found.length ? found[i + 1].idx : text.length;
    const content = text.slice(contentStart, contentEnd).trim();
    if (content) {
      sections.push({ type: marker, content });
    }
  }

  return sections.length > 0 ? sections : [{ type: 'TEXT', content: text }];
}

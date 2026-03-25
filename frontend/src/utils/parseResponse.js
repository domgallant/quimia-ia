// Parse la réponse Claude en sections basées sur les marqueurs
const ALL_MARKERS = [
  'CONCEITO', 'ABORDAGEM', 'CODIGO', 'INTERPRETACAO',
  'ENUNCIADO', 'DADOS', 'DICA',
  'ANALISE', 'ERROS', 'CORRECAO', 'MELHORIAS',
];

export function parseResponse(text) {
  if (!text) return [{ type: 'TEXT', content: '' }];

  const hasMarkers = ALL_MARKERS.some(m => text.includes(`[${m}]`));

  if (!hasMarkers) {
    return [{ type: 'TEXT', content: text }];
  }

  const sections = [];

  // Texte avant le premier marqueur
  const firstMarkerIndex = Math.min(
    ...ALL_MARKERS.map(m => {
      const idx = text.indexOf(`[${m}]`);
      return idx === -1 ? Infinity : idx;
    })
  );

  if (firstMarkerIndex > 0) {
    const preamble = text.slice(0, firstMarkerIndex).trim();
    if (preamble) {
      sections.push({ type: 'TEXT', content: preamble });
    }
  }

  // Trouver tous les marqueurs présents et leur position
  const found = [];
  for (const marker of ALL_MARKERS) {
    const idx = text.indexOf(`[${marker}]`);
    if (idx !== -1) {
      found.push({ marker, idx });
    }
  }
  found.sort((a, b) => a.idx - b.idx);

  // Extraire le contenu entre les marqueurs
  for (let i = 0; i < found.length; i++) {
    const { marker, idx } = found[i];
    const contentStart = idx + marker.length + 2; // +2 for [ ]
    const contentEnd = i + 1 < found.length ? found[i + 1].idx : text.length;
    const content = text.slice(contentStart, contentEnd).trim();

    if (content) {
      sections.push({ type: marker, content });
    }
  }

  return sections.length > 0 ? sections : [{ type: 'TEXT', content: text }];
}

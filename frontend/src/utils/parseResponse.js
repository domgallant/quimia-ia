// Parse la réponse Claude en sections basées sur les marqueurs.
// Les marqueurs DOIVENT être en début de ligne (ou début de texte) pour
// éviter de matcher accidentellement un marqueur dans un commentaire Python.
const ALL_MARKERS = [
  'CONCEITO', 'ABORDAGEM', 'CODIGO', 'INTERPRETACAO',
  'ENUNCIADO', 'DADOS', 'DICA',
  'ANALISE', 'ERROS', 'CORRECAO', 'MELHORIAS',
];

// Matche le marqueur en début de ligne, en tolérant un préfixe markdown
// optionnel (ex: "## [ENUNCIADO]" ou "### [CODIGO]") fréquemment ajouté par
// le modèle. Retourne pour chaque occurrence à la fois la position du `[`
// (pour extraire le contenu) et la position du début du match (pour borner
// le contenu de la section précédente, sans inclure le préfixe markdown).
function findMarkerOccurrences(text, marker) {
  const re = new RegExp(`(?:^|\\n)[ \\t]*#{0,6}[ \\t]*(\\[${marker}\\])`, 'g');
  const matches = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    const matchStart = m.index === 0 ? 0 : m.index + 1; // skip leading \n
    const bracketPos = m.index + m[0].length - m[1].length;
    matches.push({ matchStart, bracketPos });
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
      found.push({ marker, ...positions[0] });
    }
  }

  if (found.length === 0) {
    return [{ type: 'TEXT', content: text }];
  }

  found.sort((a, b) => a.bracketPos - b.bracketPos);

  const sections = [];

  if (found[0].matchStart > 0) {
    const preamble = text.slice(0, found[0].matchStart).trim();
    if (preamble) {
      sections.push({ type: 'TEXT', content: preamble });
    }
  }

  for (let i = 0; i < found.length; i++) {
    const { marker, bracketPos } = found[i];
    const contentStart = bracketPos + marker.length + 2; // +2 pour [ ]
    const contentEnd = i + 1 < found.length ? found[i + 1].matchStart : text.length;
    const content = text.slice(contentStart, contentEnd).trim();
    if (content) {
      sections.push({ type: marker, content });
    }
  }

  return sections.length > 0 ? sections : [{ type: 'TEXT', content: text }];
}

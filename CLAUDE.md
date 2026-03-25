# Químia IA

Plataforma completa de estudo de engenharia química para estudantes brasileiros preparando concursos (UNICAMP, USP, UFRJ, FUVEST, ENEM, ITA). Combina IA + Python para resolver, gerar e verificar problemas complexos.

## Stack
- Frontend: React 18 + Vite + Tailwind CSS (port 5177)
- Backend: Node.js + Express (port 3005)
- IA: Claude claude-sonnet-4-20250514 via @anthropic-ai/sdk
- Python no browser: Pyodide 0.24.1 (lazy loaded, ~10MB première fois)
- Fonts: Sora (display) + Inter (body) via Google Fonts
- Ícones: Lucide React
- Syntax highlighting: highlight.js (atom-one-dark)
- Code editor: @uiw/react-textarea-code-editor (pour le mode Verificar)

## Comandos

```bash
# Backend
cd backend && npm install && cp .env.example .env && npm run dev

# Frontend (dans un autre terminal)
cd frontend && npm install && npm run dev
```

## Variáveis de ambiente
Copier `backend/.env.example` → `backend/.env` et remplir `ANTHROPIC_API_KEY`.

---

## LES 3 MODES — Architecture principale

L'app a 3 modes distincts, sélectionnables via des tabs en haut de la zone principale.

### MODE 1: 🧪 RESOLVER (Résoudre un problème)
L'étudiante colle un énoncé de problème → l'IA le résout avec explication + code Python exécutable.

**Route:** `POST /api/solve`
**Payload:** `{ problem: string, category: string, history: array }`
**Réponse:** Texte structuré avec marqueurs [CONCEITO] [ABORDAGEM] [CODIGO] [INTERPRETACAO]

**Flow UI:**
1. Sélectionner catégorie dans la sidebar
2. Coller l'énoncé dans le textarea
3. Cliquer "Resolver" → loading skeleton → 4 cards colorés
4. Bouton "▶ Executar" sur le bloc code → Pyodide exécute le Python dans le browser
5. Output numérique + graphiques matplotlib affichés

### MODE 2: 🎲 GERAR (Générer des problèmes)
L'IA génère des problèmes complexes de niveau concours avec solution complète.

**Route:** `POST /api/generate`
**Payload:** `{ category: string, difficulty: string, topic?: string, examStyle?: string }`
**Réponse:** Texte structuré avec marqueurs [ENUNCIADO] [DADOS] [DICA] puis [CONCEITO] [ABORDAGEM] [CODIGO] [INTERPRETACAO]

**Flow UI:**
1. Sélectionner catégorie dans la sidebar
2. Choisir difficulté: Básico | Intermediário | Avançado | Nível concurso
3. Optionnel: choisir un style d'examen (UNICAMP, USP, ITA, ENEM, Concurso público)
4. Optionnel: spécifier un sous-thème libre (ex: "destilação binária", "reator PFR com reciclo")
5. Cliquer "Gerar problema"
6. L'IA génère d'abord l'ENUNCIADO (le problème seul, affiché dans un card)
7. L'étudiante peut tenter de résoudre seule d'abord
8. Bouton "Mostrar solução" → révèle les 4 sections [CONCEITO] [ABORDAGEM] [CODIGO] [INTERPRETACAO]
9. Bouton "Gerar outro" pour un nouveau problème dans la même config

**Difficulté mapping:**
- Básico: problème direct, 1 concept, calcul simple
- Intermediário: 2-3 concepts combinés, nécessite réflexion
- Avançado: problème multi-étapes, conditions aux limites, itérations
- Nível concurso: problème réaliste de vestibular/concurso avec "pegadinhas", données en excès ou manquantes

### MODE 3: 🔍 VERIFICAR (Vérifier du code Python)
L'étudiante colle son propre code Python → l'IA l'analyse, trouve les erreurs, et propose des améliorations.

**Route:** `POST /api/verify`
**Payload:** `{ code: string, context?: string, category: string }`
**Réponse:** Texte structuré avec marqueurs [ANALISE] [ERROS] [CORRECAO] [MELHORIAS]

**Flow UI:**
1. Code editor plein écran avec syntax highlighting et numéros de ligne
2. Textarea optionnel pour le contexte: "Ce code devrait calculer..."
3. Cliquer "Verificar código"
4. Réponse en 4 sections:
   - [ANALISE]: Ce que le code fait (ou essaie de faire)
   - [ERROS]: Bugs, erreurs logiques, erreurs de calcul identifiés
   - [CORRECAO]: Code corrigé complet et exécutable
   - [MELHORIAS]: Bonnes pratiques, optimisations, suggestions pédagogiques
5. Bouton "▶ Executar original" et "▶ Executar corrigido" côte à côte
6. Comparaison des outputs

---

## Catégories (sidebar, partagées entre les 3 modes)

- ⚖️ Balanço de Massa e Energia
- 🌡️ Termodinâmica Química
- 🌊 Fenômenos de Transporte
- ⚗️ Cinética e Reatores
- 📐 Equações Diferenciais
- 📊 Estatística e Dados
- 🧪 Problema Livre (default)

---

## SYSTEM PROMPTS (backend/src/prompts.js)

Créer un fichier séparé avec les 3 system prompts. Chaque prompt a la même base de personnalité mais des instructions de sortie différentes.

### Base commune (incluse dans les 3 prompts):
```
Você é o Químia IA, um tutor especializado em engenharia química para estudantes brasileiros
que estão se preparando para concursos de alto nível (UNICAMP, USP, UFRJ, ITA, vestibulares e
concursos públicos de engenharia química).

IDIOMA: Responda SEMPRE em português do Brasil, linguagem técnica mas acessível.

NÍVEL: Assuma que o estudante tem base sólida de cálculo, física e química geral.
Vá direto ao conteúdo de engenharia química sem simplificações excessivas.

CATEGORIA DO PROBLEMA: {{category}}
```

### Prompt SOLVE
Marqueurs: [CONCEITO] [ABORDAGEM] [CODIGO] [INTERPRETACAO]
Même contenu détaillé que la version précédente du projet.

### Prompt GENERATE
Marqueurs: [ENUNCIADO] [DADOS] [DICA] [CONCEITO] [ABORDAGEM] [CODIGO] [INTERPRETACAO]

Instructions spécifiques pour la génération:
- Créer un problème ORIGINAL et RÉALISTE au niveau {{difficulty}}
- Style d'examen {{examStyle}} si spécifié (imiter le format de ce vestibular)
- Sous-thème {{topic}} si spécifié
- L'ENUNCIADO doit lire comme un vrai problème de vestibular: contexte industriel, données réalistes
- Les DADOS: toutes les constantes et données numériques (avec unités SI)
- La DICA: indice subtil sans donner la réponse
- Pour "Nível concurso": inclure une pegadinha, des données en excès, ou une subtilité conceptuelle
- Ensuite les 4 sections solution complète

### Prompt VERIFY
Marqueurs: [ANALISE] [ERROS] [CORRECAO] [MELHORIAS]

Instructions spécifiques pour la vérification:
- [ANALISE]: Décrire ce que le code fait ligne par ligne. Identifier le problème qu'il tente de résoudre.
- [ERROS]: Lister TOUS les bugs (syntaxe, logique, unités, physique incorrecte, convergence numérique). Être précis: "Linha X: ..." Si aucun bug, écrire "Nenhum erro encontrado."
- [CORRECAO]: Code corrigé 100% fonctionnel dans Pyodide. Garder la structure originale autant que possible. Commenter les corrections avec "# CORREÇÃO: ..."
- [MELHORIAS]: Suggestions de bonnes pratiques Python, efficacité numérique, lisibilité, et suggestions pédagogiques liées au concept d'engenharia química
- Si le contexte est fourni, vérifier que le code résout bien le problème décrit

---

## Règles code Python (applicables à tous les modes)
- Bibliothèques Pyodide uniquement: numpy, scipy, matplotlib, sympy
- matplotlib backend 'Agg', savefig en base64
- Le stdout contient `__MATPLOTLIB_IMG__:<base64>` que le frontend détecte
- print() avec unités sur les résultats
- Commentaires en portugais
- 100% exécutable sans modifications dans Pyodide

---

## Backend: Structure des routes

```
POST /api/solve     → Résoudre un problème (mode Resolver)
POST /api/generate  → Générer un problème (mode Gerar)
POST /api/verify    → Vérifier du code (mode Verificar)
GET  /health        → Status check
```

Toutes les routes partagent:
- Rate limit: 10 req/min par IP
- Validation d'input stricte
- Error handler centralisé (jamais de stack trace au client)
- Logging: timestamp + mode + catégorie + temps de réponse
- Modèle: claude-sonnet-4-20250514, max_tokens: 4096
- Erreurs en portugais (401, 429, 504, 500)

---

## Frontend: Structure des composants

```
src/
├── App.jsx                    # Layout principal + state global
├── main.jsx                   # Entry point
├── styles/
│   ├── index.css              # Tailwind + animations
│   └── tokens.css             # Design tokens CSS
└── components/
    ├── Header.jsx             # Logo + tagline
    ├── CategorySidebar.jsx    # Sidebar catégories + compteurs
    ├── ModeTabs.jsx           # Tabs: Resolver | Gerar | Verificar
    ├── modes/
    │   ├── SolveMode.jsx      # Mode Resolver (chat-like, historique)
    │   ├── GenerateMode.jsx   # Mode Gerar (config + problème expandable)
    │   └── VerifyMode.jsx     # Mode Verificar (code editor + analyse)
    ├── cards/
    │   ├── MessageCard.jsx    # Card générique pour sections
    │   ├── ProblemCard.jsx    # Card ENUNCIADO (expandable, avec bouton "Mostrar solução")
    │   └── AnalysisCard.jsx   # Cards pour ANALISE/ERROS/CORRECAO/MELHORIAS
    ├── code/
    │   ├── CodeBlock.jsx      # Code avec syntax highlighting (lecture seule)
    │   ├── CodeEditor.jsx     # Code editor éditable (mode Verificar)
    │   └── PythonRunner.jsx   # Exécution Pyodide + capture matplotlib
    ├── ui/
    │   ├── LoadingState.jsx   # Skeleton cards animés
    │   ├── EmptyState.jsx     # État initial adapté par mode
    │   ├── DifficultySelector.jsx  # Sélecteur difficulté (mode Gerar)
    │   └── ExamStyleSelector.jsx   # Sélecteur style d'examen (mode Gerar)
    └── shared/
        └── ErrorBanner.jsx    # Banner d'erreur avec retry
```

---

## Design

- Thème dark (fond #0f0f1a)
- Design tokens dans frontend/src/styles/tokens.css
- Sidebar 260px fixe à gauche
- Mode tabs en haut de la zone principale (style pill avec indicateur animé)
- Mobile: sidebar cachée en burger, tabs scrollables
- Transitions 200ms ease-in-out sur hover/focus
- Skeleton loading pendant API calls
- Fade-in (translateY 8px→0, 300ms) sur les nouveaux éléments
- Scrollbar custom dark fine

### Couleurs des sections:
- [CONCEITO] / [ANALISE] → bleu #60a5fa
- [ABORDAGEM] / [MELHORIAS] → jaune #fbbf24
- [CODIGO] / [CORRECAO] → vert #4ade80
- [INTERPRETACAO] → roxo #9B6B9E
- [ENUNCIADO] → blanc/gris #94a3b8 (se démarque comme un vrai sujet d'examen)
- [DADOS] → cyan #22d3ee
- [DICA] → orange #fb923c
- [ERROS] → rouge #f87171

---

## Ordre de construction

1. Créer structure de dossiers + configs (package.json, vite, tailwind, postcss)
2. Backend: prompts.js avec les 3 system prompts complets
3. Backend: index.js + middleware (rateLimit, errorHandler)
4. Backend: route solve.js (mode Resolver)
5. Backend: route generate.js (mode Gerar)
6. Backend: route verify.js (mode Verificar)
7. Tester les 3 routes avec curl
8. Frontend: tokens.css + index.css + main.jsx + App.jsx (layout + sidebar + mode tabs)
9. Frontend: SolveMode + MessageCard + CodeBlock + PythonRunner
10. Frontend: GenerateMode + DifficultySelector + ExamStyleSelector + ProblemCard
11. Frontend: VerifyMode + CodeEditor + AnalysisCard
12. Test end-to-end sur les 3 modes
13. Polish: animations, responsive, edge cases

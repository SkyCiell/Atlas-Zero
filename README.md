# ATLAS ZERO

An interactive knowledge universe shaped like a human brain, where neural pathways connect curated ideas across seven disciplines. Explore the procedural 3D brain, switch to a synchronized 2D D3 connectome without losing your active topic, read structured reference essays, follow guided learning paths, and ask **Atlas AI** questions by text or voice.

<table align="center">
  <tr>
    <td align="center">
      <img src="https://i.pinimg.com/736x/5f/50/32/5f50327173a7894eef51a3f1beba3a3a.jpg" alt="ATLAS ZERO visual reference: human brain" width="380" />
      <br />
      <sub><strong>Brain</strong> (<a href="https://pin.it/6yWKI9866">Pinterest source</a>)</sub>
    </td>
    <td align="center">
      <img src="https://i.pinimg.com/736x/43/e4/db/43e4db1c48a0821b91f337e7fbad1db7.jpg" alt="ATLAS ZERO visual reference: universe" width="380" />
      <br />
      <sub><strong>Universe</strong> (<a href="https://pin.it/2mi2G9TRc">Pinterest source</a>)</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Procedural 3D Human Brain Universe** (`Three.js` + `React Three Fiber` + `Drei`)
  - Bilateral cerebral hemispheres with ridged gyri/sulci folding, longitudinal and Sylvian fissures, translucent Fresnel cortical membrane, and filament contours.
  - Striped twin cerebellum lobes, arched corpus callosum fiber bridge, descending brainstem neural roots, ~2,600 seeded internal micro-neurons, 480 distant wisps, and axonal white-matter tractography.
  - Animated synaptic energy pulses streaming continuously along curved pathways, lighting up brightly along the selected topic and Atlas AI recommendations.
  - Distinct geometric-organic 3D formation per knowledge region (zero repetitive spheres), free orbit/zoom/pan camera, preset views (`3/4`, `Side`, `Top`, `Core`), scroll-driven tour on the landing page, `prefers-reduced-motion` support, and a WebGL fallback guard.
- **Synchronized 2D Knowledge Map** (`D3.js`)
  - Force-directed neural connectome arranged anatomically inside a lateral brain silhouette, sharing selected topic, region filter, and Atlas AI highlights with the 3D view.
  - Drag nodes, zoom/pan, and jump between 2D and 3D while preserving context.
- **Seven Brain Regions, 20 Curated Topics & 6 Learning Paths**
  - All visual views, search, paths, and AI retrieval share one structured dataset in `src/data/`.
- **Atlas AI Companion (Server-Side LLM + Grounded Retrieval)**
  - Express backend retrieves relevant ATLAS ZERO entries and primary citations before calling your configured LLM, so answers stay grounded in the catalog.
  - Automatic provider failover across **OpenRouter** (`openrouter/free`), **BazaarLink** (`qwen/qwen3.7-flash:free`), and **OpenAI** (plus **Gemini** support when `GEMINI_API_KEY` is set).
  - If no API server or key is available, Atlas AI clearly labels replies as `Catalog lookup` instead of faking LLM output.
  - Supports spatial navigation commands such as `"Take me to philosophy"` or `"Focus artificial intelligence"`.
- **Voice Input, Narration & Optional Soundscape**
  - Browser SpeechRecognition (speech-to-text) and SpeechSynthesis (play, pause, stop, voice selection, narration volume) with full text fallbacks.
  - Optional procedural Web Audio ambience tuned subtly to each brain region. Audio starts off and never autoplays.
- **Local Workspace Tools**
  - Save bookmarks, create/edit/delete study sets, track completed path steps, and export collections as JSON. Stored in browser `localStorage` by default.

---

## Seven Brain Regions

| Subject | Anatomical Zone | Region Accent | 3D Node Formation | Curated Topics |
| --- | --- | --- | --- | --- |
| **Technology** | Frontal Lobe (anterior prefrontal) | `#D97A54` | Dendrite lattice | Artificial Intelligence, Machine Learning, Robotics, Computer Science |
| **Science** | Parietal Crown (dorsal superior) | `#5AB8A4` | Wave shell | Astronomy, Physics, Biology, Chemistry |
| **Psychology** | Temporal Lobes & Limbic Core | `#D8C39E` | Limbic ring | Human Behavior, Cognitive Science, Memory, Decision Making |
| **Mathematics** | Intraparietal Bridge (posterior parietal) | `#7EB2C4` | Geodesic polytope | Information Theory, Topology |
| **Philosophy** | Callosal Core (corpus callosum axis) | `#CBB078` | Callosum arch | Epistemology, Ethics |
| **Art** | Visual Cortex (right occipito-temporal) | `#CF6E57` | Ribbon spline | Visual Composition, Generative Aesthetics |
| **History** | Memory Stem (occipital & cerebellar root) | `#8CA397` | Memory strata | Writing and Archives, Scientific Revolutions |

---

## Architecture Overview

```text
Browser (React 19 + Vite + TypeScript)
  |-- 3D Brain Scene (Three.js / React Three Fiber / Drei / custom GLSL)
  |-- 2D Connectome  (D3.js force simulation + zoom/drag)
  |-- Zustand Store  (shared topic/region context + localStorage persistence)
  |-- Voice & Audio  (Web Speech API + non-autoplay Web Audio engine)
  |
  |  POST /api/ai/chat  (proxied by Vite dev & preview to 127.0.0.1:8787)
  v
Express 5 API Server (server/index.ts + server/llm.ts)
  |-- Helmet headers, CORS origin allowlist, rate limiting, input validation
  |-- Grounded corpus retrieval (src/data/knowledgeEngine.ts)
  |-- LLM provider routing (API keys stay strictly server-side in .env):
        1. GEMINI_API_KEY      -> Google Gemini REST API
        2. OPENROUTER_API_KEY  -> OpenRouter (/api/v1/chat/completions)
        3. BAZAARLINK_API_KEY  -> BazaarLink (/v1/chat/completions)
        4. OPENAI_API_KEY      -> OpenAI / compatible endpoint
      (Automatic failover across configured OpenAI-compatible gateways)
```

---

## Prerequisites

- **Node.js `22.6+`** (tested on Node `v26.12.1`; `npm run server` executes `server/index.ts` directly via Node's native TypeScript support).
- **npm** (bundled with Node.js).
- Optional: An API key from **OpenRouter**, **BazaarLink**, **Google Gemini**, or **OpenAI** for live Atlas AI generation.
- Optional: A WebGL-capable browser (Chrome, Edge, Firefox, Safari) for the 3D brain view. If WebGL is unavailable, `/universe` offers a fallback to the 2D neural map.

---

## Quick Start (Local Development)

### 1. Clone and install dependencies

```bash
git clone https://github.com/SkyCiell/Atlas-Zero.git
cd Atlas-Zero
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Edit `.env` and add at least one server-side API key (never prefix secret keys with `VITE_`):

```env
API_PORT=8787
CLIENT_ORIGIN=http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4173,http://localhost:4173

# Recommended free-tier setup (OpenRouter primary + optional BazaarLink fallback)
OPENROUTER_API_KEY=your_openrouter_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=openrouter/free

BAZAARLINK_API_KEY=
BAZAARLINK_BASE_URL=https://api.bazaarlink.ai/v1
BAZAARLINK_MODEL=qwen/qwen3.7-flash:free
```

> **Note:** Real `.env` files are gitignored. Never commit API keys to source control.

### 3. Start both the API server and frontend

Run these in **two separate terminals** from the project root:

**Terminal 1 (Express API server on `http://127.0.0.1:8787`):**

```bash
npm run server
```

Expected log:

```text
ATLAS ZERO API listening on http://127.0.0.1:8787 (AI configured: openrouter)
```

**Terminal 2 (Vite frontend on `http://localhost:5173`):**

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Both `vite dev` and `vite preview` automatically proxy `/api/*` requests to `http://127.0.0.1:8787`.

> If you only run `npm run dev` without `npm run server`, the entire 3D/2D platform still works, and Atlas AI transparently falls back to direct local `Catalog lookup`.

---

## Available npm Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start the frontend dev server with HMR and `/api` proxy |
| `npm run server` | `node server/index.ts` | Start the Express API server for Atlas AI & corpus endpoints |
| `npm run build` | `tsc -b && vite build` | Type-check with TypeScript and build production assets to `dist/` |
| `npm run preview` | `vite preview` | Preview the built `dist/` bundle locally (includes `/api` proxy) |
| `npm run lint` | `oxlint` | Run static analysis across the codebase |

---

## Environment Variables Reference

| Variable | Default | Required | Description |
| --- | --- | --- | --- |
| `API_PORT` | `8787` | No | Local port for the Express server |
| `CLIENT_ORIGIN` | `http://127.0.0.1:5173,http://localhost:5173` | No | Comma-separated CORS origin allowlist |
| `GEMINI_API_KEY` | empty | No | Google Gemini API key (highest priority when set) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | No | Gemini model identifier |
| `OPENROUTER_API_KEY` | empty | No | OpenRouter API key (`sk-or-v1-...`) |
| `OPENROUTER_BASE_URL` | `https://openrouter.ai/api/v1` | No | OpenRouter OpenAI-compatible base URL |
| `OPENROUTER_MODEL` | `openrouter/free` | No | OpenRouter model ID (supports free auto-routing) |
| `BAZAARLINK_API_KEY` | empty | No | BazaarLink API key (`sk-bl-...`), also used as automatic fallback |
| `BAZAARLINK_BASE_URL` | `https://api.bazaarlink.ai/v1` | No | BazaarLink OpenAI-compatible base URL |
| `BAZAARLINK_MODEL` | `qwen/qwen3.7-flash:free` | No | BazaarLink model ID |
| `OPENAI_API_KEY` | empty | No | OpenAI or compatible gateway API key |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | No | Base URL for OpenAI-compatible provider |
| `OPENAI_MODEL` | `gpt-4o-mini` | No | OpenAI model ID |
| `DATABASE_URL` | empty | No | Optional PostgreSQL connection string for `prisma/schema.prisma` |

Provider selection order in `server/llm.ts`:
1. `GEMINI_API_KEY` (if set, calls Gemini directly).
2. Otherwise, builds an ordered failover chain from every set key in: `OPENROUTER_API_KEY` -> `BAZAARLINK_API_KEY` -> `OPENAI_API_KEY`. OpenRouter requests time out after `12s` so slow upstream reasoning models fail over quickly to the next configured provider.

---

## Application Routes

| Route | View | Description |
| --- | --- | --- |
| `/` | Discover | Scroll-driven 3D brain tour, seven region portals, orbit toggle, narration |
| `/universe` | 3D Brain / 2D Map | Interactive full-screen neural universe (`?mode=3d` or `?mode=2d`, `?domain=`, `?topic=`) |
| `/explore` | Explore | Sticky 3D formation preview, region/tag/sort filters, alternating topic bands |
| `/topic/:slug` | Topic Detail | Split hero with rotating 3D node, reading spread, equations, citations, D3 neighbors |
| `/paths` | Knowledge Paths | 6 cross-brain guided sequences with cortical elevation D3 trajectory & progress |
| `/collections` | Collections | Bookmarks, custom study sets (CRUD), recent visits, JSON export |
| `/search` | Search | Scoped search across topics, paths, and references with 7-region D3 bar chart |
| `/auth` | Account | Local browser profile form and study progress summary |

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check, topic count, database status, active AI provider |
| `GET` | `/api/ai/status` | Active LLM provider/model metadata and configuration message |
| `GET` | `/api/corpus` | Structured list of the 7 domains, 6 paths, and 20 topic summaries |
| `POST` | `/api/ai/chat` | Grounded AI Q&A with optional conversation `history` and spatial `context` |

Example `POST /api/ai/chat` request:

```bash
curl -X POST http://127.0.0.1:8787/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How is machine learning related to information theory?",
    "context": {
      "mode": "3d",
      "activeDomain": "technology",
      "selectedSlug": "machine-learning"
    }
  }'
```

When configured providers succeed, the API returns HTTP `200` with `mode: "llm"`, `provider`, `model`, `reply`, `navigation`, `recommendedSlugs`, `recommendedDomain`, and `citations`. When unconfigured it returns HTTP `503` (`mode: "unconfigured"`) with a grounded `corpusLookup` payload.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` or `/` | Open quick search palette |
| `Ctrl+J` / `Cmd+J` | Toggle Atlas AI companion drawer |
| `O` (on Discover) | Toggle free 3D orbit mode |
| `H` (on Discover) | Hide/show tour overlays |
| `Escape` | Close active overlay, modal, inspector, or AI drawer |

---

## Project Structure

```text
Atlas-Zero/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig*.json
├── .env.example
├── DESIGN.md
├── prisma/
│   └── schema.prisma            # Optional PostgreSQL schema (not yet wired to live DB queries)
├── server/
│   ├── index.ts                 # Express 5 API server, CORS, Helmet, rate limiting, .env loader
│   └── llm.ts                   # Gemini / OpenRouter / BazaarLink / OpenAI routing & failover
└── src/
    ├── index.css                # Tailwind v4 tokens & computational-neuroscience palette
    ├── main.tsx
    ├── app/
    │   ├── router.tsx           # React Router v7 lazy routes
    │   └── ShellLayout.tsx      # Top bar, bottom dock, overlays, Atlas AI mount
    ├── data/
    │   ├── types.ts             # Shared domain, topic, view, and path TypeScript types
    │   ├── domains.ts           # 7 brain regions, anatomical metadata, colors, focus cameras
    │   ├── topics.ts            # 20 curated topics with brain positions, connections, citations
    │   ├── paths.ts             # 6 cross-brain learning paths
    │   ├── brainAtlas.ts        # Parametric hemisphere, cerebellum & fold-field math
    │   └── knowledgeEngine.ts   # Shared retrieval & navigation intent parser (UI + server)
    ├── store/
    │   └── useAtlasStore.ts     # Zustand state + localStorage persistence
    ├── lib/
    │   ├── aiClient.ts          # Frontend API client + honest offline catalog fallback
    │   ├── voice.ts             # Browser SpeechRecognition & SpeechSynthesis wrappers
    │   ├── audioEngine.ts       # Optional non-autoplay procedural Web Audio ambience
    │   ├── search.ts            # Filtering, tag extraction, and sorting
    │   └── cn.ts
    ├── hooks/                   # Document title, Lenis smooth scroll, GSAP reveal, reduced motion
    ├── components/
    │   ├── brain3d/             # Procedural brain geometry, GLSL shaders, formations, minimap
    │   ├── graph2d/             # D3 connectome, neighborhood, path trajectory, distribution bar
    │   ├── ai/                  # Atlas AI contextual slide-over panel
    │   ├── shell/               # Header, bottom dock, footer, quick search, audio mixer
    │   ├── visuals/             # SVG SpecimenPlate diagrams for all 20 topics
    │   ├── universe3d/          # WebGLGuard error boundary & fallback UI
    │   ├── shared/              # Collection assignment modal
    │   └── primitives/          # Actions, fields, icons, overlays, empty/error states
    └── pages/
        ├── DiscoverPage.tsx
        ├── UniversePage.tsx
        ├── ExplorePage.tsx
        ├── TopicDetailPage.tsx
        ├── KnowledgePathsPage.tsx
        ├── CollectionsPage.tsx
        ├── SearchPage.tsx
        ├── AuthPage.tsx
        └── NotFoundPage.tsx
```

---

## Troubleshooting

- **`API server is offline` in Atlas AI**: Make sure `npm run server` is running alongside `npm run dev` (or `npm run preview`), and check `http://localhost:5173/api/ai/status` returns HTTP `200`.
- **Rate limits (`429`) or empty balance (`402`)**: Free-tier models enforce daily/upstream limits. Add a second provider key (for example both `OPENROUTER_API_KEY` and `BAZAARLINK_API_KEY`) in `.env` so failover engages automatically, or point `OPENROUTER_MODEL` / `BAZAARLINK_MODEL` to another active model ID.
- **Blank 3D canvas on software rendering**: The app enables `preserveDrawingBuffer: true` and uses `WebGLGuard`. If your GPU or browser blocks WebGL, switch to the synchronized **2D Map** view on `/universe?mode=2d`.
- **Microphone unavailable**: Speech-to-text relies on the browser `SpeechRecognition` API (best supported in Chromium browsers). Text input works everywhere.

---

## Current Scope & Security Notes

- **API Key Safety**: API keys stay strictly inside `.env` on the Express server. They are never read from `import.meta.env` or bundled into client JavaScript.
- **Database Status**: `prisma/schema.prisma` defines the schema for PostgreSQL persistence when `DATABASE_URL` is configured, while active reads/writes for bookmarks, study sets, path progress, and local profiles currently persist in browser `localStorage`. Remote authentication and password hashing are not yet implemented.
- **Audio & Voice**: Soundscape and narration never autoplay and begin strictly after explicit user action.

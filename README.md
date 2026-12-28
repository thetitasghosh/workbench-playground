# Workbench

**Workbench** is a node-based AI product photography and 1:1 catalog asset generator built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **shadcn/ui (`@base-ui/react`)**.

It turns a single product photo and metadata into four 1:1 catalog-ready assets across a visual node graph, 4-up grid view, and mobile pipeline:

1. **Background Removed Asset** (transparent PNG cutout)
2. **Studio White Shot** (`#FFFFFF` commercial product shot)
3. **Catalog Spec Sheet Overlay** (product typography & attribute card)
4. **Contextual Environment Scene** (lifestyle placement)

---

## Features

- **Visual Node Graph & 4-Up Grid**: Interactive pan/zoom canvas (`+`/`-`, `0` to fit view, arrow keys to pan), node inspector sidebar, prompt variation snapshots, and responsive mobile pipeline.
- **Simulation & Live API Modes**:
  - **Simulation Mode**: Runs offline using sample product assets in `public/`.
  - **Live API Mode**: Proxies requests through Next.js Route Handlers (`/api/generate`) with CORS-safe base64 `data:` image responses for 1:1 PNG export.
- **Multi-Provider AI Support** (`src/lib/ai-providers.ts`):
  - **Pollinations.ai** *(default)* — Free, zero-account, keyless image generation (`flux`, `turbo`, `kontext`).
  - **Cloudflare Workers AI** — Free tier (`10,000 Neurons/day`), supporting `multipart/form-data` source-image editing (`@cf/black-forest-labs/flux-2-klein-4b`, `@cf/black-forest-labs/flux-2-dev`) and text-to-image (`flux-1-schnell`, `lucid-origin`, `phoenix-1.0`).
  - **Google Gemini** & **OpenAI** — Bring-your-own-key support.
  - **Custom Add-On** — Connect any `http://` or `https://` endpoint using `openai-images`, `openai-chat`, or `generic-json` schemas without code changes.
- **Quota & Request History Sheet**: Tracks local Live API requests (`Today`, `Success / Errors`, `Total logged`, last 100 entries in `localStorage`) and syncs daily Cloudflare Neuron consumption via `/api/quota`.
- **Settings & Persistence (`/settings`)**: Light/Dark/System theme switcher, default provider/model/resolution (`512px` / `1024px` / `2048px`), per-category system prompt overrides, JSON backup export/import, and local storage reset controls.

---

## Prerequisites

- **Node.js** `20+`
- **npm** (or `pnpm` / `yarn`)

No `.env` file is required to run locally — provider keys and preferences are managed in the UI (stored in browser `localStorage` when persistence is enabled).

---

## Installation & Scripts

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd ai-catalog-canvas-playground
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Other available scripts**

   ```bash
   npm run lint    # Run ESLint across the repository
   npm run build   # Create production Next.js build
   npm run start   # Serve the production build
   ```

---

## Folder Structure

```text
.
├── public/
│   ├── workbench-logo.png              # Header brand mark
│   ├── raw_*.jpg / env_*.jpg           # Sample product & scene assets (smartwatch, plant, clothes, watch)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── generate/route.ts       # Multi-provider AI generation proxy (POST /api/generate)
│   │   │   └── quota/route.ts          # Cloudflare GraphQL Neuron quota endpoint (POST /api/quota)
│   │   ├── settings/page.tsx           # Settings route (/settings)
│   │   ├── globals.css                 # Tailwind v4 theme & utility styles
│   │   ├── tokens.css                  # Light/Dark 3-palette color & typography tokens
│   │   ├── layout.tsx                  # Root layout + Theme, Preferences & UsageHistory providers
│   │   └── page.tsx                    # Main Workbench workspace (/)
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── canvas-header.tsx       # Icon-first header, ContextSwitcher, Quota & History trigger
│   │   │   ├── canvas-nodes.tsx        # Draggable Settings, Product Input & 4 Output nodes
│   │   │   ├── canvas-toolbar.tsx      # Zoom in/out, fit view, grid toggle
│   │   │   ├── catalog-grid-view.tsx   # 4-up 1:1 asset grid & batch export
│   │   │   ├── connection-lines.tsx    # SVG bezier connectors between nodes
│   │   │   ├── context-switcher.tsx    # Searchable category & quick-preset popover
│   │   │   ├── export-utils.ts         # Image base64 resizing (<=768px) & 1:1 PNG canvas exporter
│   │   │   ├── inspector-sidebar.tsx   # Right-side inspector & saved prompt variations
│   │   │   ├── mobile-pipeline-view.tsx# Responsive stacked pipeline for tablet/mobile
│   │   │   ├── node-details-dialog.tsx # Fullscreen 1:1 preview, prompts & API log modal
│   │   │   ├── provider-config-fields.tsx # Progressive-disclosure provider/model/key form
│   │   │   ├── types.ts                # Node types, Category presets, Catalog presets
│   │   │   ├── usage-history-sheet.tsx # Slide-over Quota & Request History sheet
│   │   │   └── use-canvas-viewport.ts  # Pan, zoom, drag & keyboard shortcuts hook
│   │   ├── providers/
│   │   │   ├── preferences-provider.tsx# Studio preferences & per-provider keys (localStorage)
│   │   │   ├── theme-provider.tsx      # Light / Dark / System theme state
│   │   │   └── usage-history-provider.tsx # Request log & Cloudflare quota sync state
│   │   ├── settings/
│   │   │   └── settings-view.tsx       # Multi-section /settings UI
│   │   ├── canvas-playground.tsx       # Main workspace orchestrator
│   │   ├── theme-toggle.tsx            # Header theme dropdown
│   │   └── ui/                         # shadcn/ui (@base-ui/react) primitives
│   └── lib/
│       ├── ai-providers.ts             # Provider registry, model presets & validation flags
│       └── utils.ts                    # Classname helper (cn)
├── package.json
└── README.md
```

---

## API Reference

All upstream AI and quota calls are proxied server-side through Next.js Route Handlers so browser credentials and binary image fetches avoid CORS canvas tainting.

### `POST /api/generate`

Generates an image or text response from the selected provider.

**Request Body (`application/json`)**:

```json
{
  "provider": "pollinations | cloudflare | gemini | openai | custom",
  "model": "flux",
  "apiKey": "optional-or-provider-token",
  "accountId": "cloudflare-32-char-account-id",
  "prompt": "Full system + task + product prompt",
  "imgData": {
    "mimeType": "image/jpeg",
    "data": "<base64-encoded-source-image>"
  },
  "imgStrength": 0.65,
  "referenceImageUrl": "https://example.com/product.jpg",
  "customEndpoint": "https://api.example.com/v1/images/generations",
  "customFormat": "openai-images | openai-chat | generic-json"
}
```

**Normalized Success Response (`200 OK`)**:

```json
{
  "provider": "cloudflare",
  "model": "@cf/black-forest-labs/flux-2-klein-4b",
  "imageDataUrl": "data:image/jpeg;base64,...",
  "text": "[Cloudflare Workers AI Successful]\nModel: ..."
}
```

*(Note: Raw Gemini / OpenAI JSON responses are also supported by the client parser.)*

**Error Response (`4xx` / `5xx`)**:

```json
{
  "error": {
    "message": "Human-readable error reason",
    "provider": "cloudflare",
    "model": "@cf/black-forest-labs/flux-2-klein-4b",
    "status": 400
  }
}
```

Errors are simultaneously logged to the Next.js server terminal (`[Workbench /api/generate ERROR] ...`).

---

### `POST /api/quota`

Queries Cloudflare's GraphQL Analytics API (`https://api.cloudflare.com/client/v4/graphql`, dataset `aiInferenceAdaptiveGroups`) for today's UTC Neuron consumption against the `10,000 Neurons/day` free allowance.

**Request Body (`application/json`)**:

```json
{
  "provider": "cloudflare",
  "accountId": "cloudflare-32-char-account-id",
  "apiKey": "cloudflare-api-token"
}
```

**Response (`200 OK`)**:

```json
{
  "provider": "cloudflare",
  "dailyLimit": 10000,
  "usedNeurons": 420,
  "remainingNeurons": 9580,
  "cfRequestCount": 6,
  "dateUtc": "2026-12-28",
  "resetAtUtc": "2026-12-29T00:00:00.000Z",
  "syncedAt": "2026-12-28T06:30:00.000Z",
  "permissionMissing": false
}
```

> **Note:** Syncing live Neuron usage requires a Cloudflare API token with **Account → Account Analytics → Read** in addition to **Workers AI → Read**. If `Account Analytics` permission is absent, the endpoint returns `permissionMissing: true` and Workbench falls back gracefully to local request tracking.

---

## How to Use

### 1. Test Offline (Simulation Mode)
1. Open `http://localhost:3000`.
2. Choose a sample product (Smartwatch, Snake Plant, Denim Jacket, Chronograph Watch) from the top-left **Context Switcher** dropdown, or upload your own photo in the **Product Source Input** node.
3. Ensure **Execution mode** is set to **Simulation** in **Model & API Configuration** (or the right Inspector).
4. Click **Play (Generate all)** in the header, then switch to **Grid view** or click **Download** on any card for a `1024×1024` (or configured resolution) 1:1 PNG.

### 2. Run Free Live Image Generation

#### Option A: Pollinations.ai (No Account / No Key Required)
1. Set **Execution mode** to **Live API**.
2. Leave **AI provider** on **Pollinations.ai** and **Model** on `flux` (or `turbo` / `kontext`).
3. Click **Generate node** on any output card.

#### Option B: Cloudflare Workers AI (Free `10,000 Neurons/day`)
1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com/) → **AI** → **Workers AI**.
2. Copy your **32-character Account ID** and create an **API Token** with **Workers AI → Read** (plus **Account Analytics → Read** if you want live Neuron quota sync).
3. In Workbench, set **Execution mode** to **Live API** and **AI provider** to **Cloudflare Workers AI**.
4. Select **`@cf/black-forest-labs/flux-2-klein-4b`** (or `flux-2-dev`) to edit your local product photo via `multipart/form-data`, paste your **Account ID** and **API Token**, and run any node.

#### Option C: Custom Add-On Endpoint
1. Select **Custom Add-On** as the provider.
2. Enter your `http://` or `https://` endpoint URL, select **Request schema** (`openai-images`, `openai-chat`, or `generic-json`), and optionally enter your model ID and Bearer token.

### 3. Monitor Quota, Errors & Request History
- Click the **History** icon in the top header to open the **Quota & Request History** sheet (`All`, `Cloudflare`, `Errors`), check remaining daily Cloudflare Neurons, and inspect request durations.
- Toggle **API Log** on any output node (or click the expand icon for **Node Details**) to inspect full request diagnostics and errors.

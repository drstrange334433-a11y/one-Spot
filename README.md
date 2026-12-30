# OneSpot Tools

One clean place for everyday **Links**, **PDF**, **Image**, **Text**, **Utilities**, and **AI** tools — fast, private, and free to use.

## Included Tools (22)
- **Links**: Link Shortener, QR Code Generator, WhatsApp Link Generator, Social Link Builder (Instagram, Messenger, Facebook, TikTok, YouTube, Telegram, LinkedIn)
- **PDF** (browser-local): Merge PDF, Split PDF, Compress PDF, Rotate PDF, Images to PDF, PDF to Images
- **Image**: Background Remover, Passport Photo Maker, Image to URL
- **Text**: Word Counter, Case Converter, JSON Formatter
- **Utilities**: Unit Converter, Password Generator, BMI Calculator
- **AI** (server-side Gemini): AI Summarizer, AI Translator, Grammar Fix
- Plus the global **AI Assistant** tool finder (supports optional **High Thinking** mode with `gemini-4-carbon`)

## Install on Mobile
OneSpot Tools is a Progressive Web App (PWA). Open the deployed site in a supported browser and choose **Install app** (Android/Chrome) or **Add to Home Screen** (iPhone Safari) to add it to your device.

## Running Locally
1. Copy `.env.example` to `.env` and configure `GEMINI_API_KEY`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev` (serves Express API + Vite on port `3000`).
4. Run unit tests: `npx --yes tsx --test shared/validation.test.ts src/utils/tools.test.ts`.
5. Build for production: `npm run build`.

## Environment Variables
- `GEMINI_API_KEY` — Server-side Gemini API key (configured via Secrets in AI Studio).
- `APP_URL` — Public base URL for short links and metadata.
- `IP_HASH_SALT` — Salt for brief abuse-prevention IP hashing (auto-generated in dev if omitted).
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_ID` — Optional variables when deploying to Cloudflare Workers + Supabase (`supabase/schema.sql`, `wrangler.jsonc`, `worker/index.ts`).

## Key Libraries & Licences
- React, React Router DOM (MIT)
- Tailwind CSS v4 (MIT)
- `pdf-lib` (MIT)
- `pdfjs-dist` (Apache-2.0)
- `qrcode` (MIT)
- `@google/genai` (Apache-2.0)
- Express (MIT)
- Inter Font & Material Symbols Outlined (OFL / Apache-2.0)

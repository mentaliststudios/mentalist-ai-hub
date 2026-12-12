# Deployment

## Target
Cloudflare Workers with Static Assets and Workers Builds (GitHub integration). This hosts the Vite frontend and the private AI API in one Worker.

## Repository configuration
The repository contains `wrangler.toml`:
- Worker name: `mentalist-ai-hub`
- Entry point: `worker/index.js`
- Static assets: `dist/`
- Workers AI binding: `AI`
- SPA fallback enabled
- API routes execute in the Worker before static asset fallback

## Cloudflare Workers Builds settings
- Repository: `mentaliststudios/mentalist-ai-hub`
- Production branch: `main`
- Root directory: repository root
- Build command: `npm install && npm run typecheck && npm run test && npm run build`
- Deploy command: `npx --yes wrangler@4 deploy`

Cloudflare Workers Builds performs the build command and then deploys with Wrangler. The repository's Worker name must match the Cloudflare Worker name.

## User setup required
1. Open Cloudflare Dashboard → Workers & Pages → Create application → GitHub.
2. Authorize Cloudflare to access the GitHub account/repository.
3. Select `mentaliststudios/mentalist-ai-hub` and branch `main`.
4. Set the Worker name to `mentalist-ai-hub` (must match `wrangler.toml`).
5. Use the build and deploy commands above, then save/deploy.
6. In the deployed Worker settings, add a secret named `HUB_ACCESS_KEY`. Choose a unique passphrase of at least 32 characters yourself and enter it directly in Cloudflare; do not paste it into GitHub, source code, or ChatGPT.
7. Confirm the AI binding named `AI` appears in the Worker settings. It is declared in `wrangler.toml`.
8. Open the deployed `workers.dev` URL and choose AI Chat. Enter the same passphrase in the app. The app keeps it in sessionStorage for that browser tab/session only.

Do not enable a paid plan, add a payment method, or create paid resources. Workers AI currently includes 10,000 Neurons/day on the free plan; requests may fail after the quota is exhausted. If Cloudflare presents a billing requirement, stop and ask before proceeding.

## Secrets and security
- `HUB_ACCESS_KEY` is a Worker runtime secret, not a build variable.
- Provider keys are not required for the native Workers AI binding.
- Never put secrets in `VITE_*` variables, source files, commits, or chat messages.
- The chat API rejects requests without the access secret, limits message count/size, and rejects cross-origin browser requests.
- The secret is a shared personal access phrase, not full account authentication. Keep the deployed URL private and rotate the secret if exposed.

## Operational note
Workers Builds automatically builds and deploys pushes to the configured production branch. Cloudflare's dashboard is the only remaining external authorization step; no paid service should be used.

## Module runtime boundaries
- Chat, Coding Lab, Video pre-production, Automation planning, image generation and audio transcription share the same Workers AI daily free allocation.
- Voice text-to-speech is local browser functionality and depends on an installed Portuguese voice.
- Video rendering is not included; do not enable a paid GPU service.
- Automations can export n8n JSON, but a separate n8n runtime and credentials are required to execute it.

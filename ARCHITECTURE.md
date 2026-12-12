# Architecture

## Current baseline
- React + TypeScript + Vite single-page application.
- Custom CSS design system; avoid unnecessary UI dependencies.
- Static frontend deployable to Cloudflare Pages or Workers Static Assets.
- Integrations are added behind explicit adapters rather than coupling UI directly to providers.

## Target logical layers
1. **Presentation:** dashboard, module views, settings, responsive navigation.
2. **Application:** module registry, provider selection, conversation/session state.
3. **Provider adapters:** normalized interfaces for chat, speech, image, video, coding, and automation.
4. **Execution/infrastructure:** serverless endpoints or approved hosted providers; secrets stored only in platform environment variables/secrets.
5. **Persistence:** choose minimal storage only when a feature requires it; document retention and privacy before storing user content.

## Security principles
- Never expose provider secrets in Vite client environment variables. Anything prefixed with `VITE_` is public in the built bundle.
- Do not proxy arbitrary user-supplied URLs or provide unrestricted server-side execution.
- Validate inputs and impose request/time/token limits on server-side integrations.
- Avoid storing prompts/files unless the feature requires it and retention is clear.
- Keep integrations disabled until their credentials and terms are configured.

## Deployment
Vite production build: `npm run build`; output directory: `dist`.
Cloudflare's Git integration can build from GitHub on pushes. Deployment configuration is documented separately.

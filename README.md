# MENTALIST AI HUB

Personal AI ecosystem by Mentalist Studios.

A private, modular dashboard for discovering and using free and open-source AI tools, prioritizing cloud execution, low operational overhead, and transparent usage limits.

## Project principles
- Personal use; not a commercial SaaS.
- Free/open-source options first. No paid service or expense without explicit approval.
- Cloud-first where practical; do not depend on the user's computer being online.
- Keep provider credentials out of source code and chat. Use platform secrets.
- Verify each project's license, model license, quotas, and hosting restrictions.
- Colab and Kaggle are experimental/interactive environments, not permanent hosting.

## Development
- Frontend: React + TypeScript + Vite.
- Styling: custom responsive CSS.
- Runtime: Cloudflare Worker + Static Assets + Workers AI binding.
- Build: `npm install` then `npm run build`.
- Deploy: Cloudflare Workers Builds, using `npx wrangler deploy`.
- Static assets: `dist/`.

## Modules
| Module | Current implementation |
|---|---|
| AI Chat | Protected GLM-4.7-Flash endpoint and conversation UI; deployment test pending |
| Coding Lab | Specialized code generation/review assistant; no execution or repo writes |
| Voice Studio | Whisper transcription (cloud) and browser-native text-to-speech |
| Image Studio | Protected FLUX.1 Schnell generation endpoint |
| Video Studio | Storyboard and video-prompt pre-production; no video rendering |
| Automations | n8n workflow JSON builder/export; no workflow runtime included |

## Project status
See [PROGRESS.md](./PROGRESS.md) and [PROJECT_PLAN.md](./PROJECT_PLAN.md).

## Documentation
- [Project plan](./PROJECT_PLAN.md)
- [Architecture](./ARCHITECTURE.md)
- [Decisions](./DECISIONS.md)
- [Integrations](./INTEGRATIONS.md)
- [Deployment](./DEPLOYMENT.md)
- [User guide](./USER_GUIDE.md)
- [Security notes](./SECURITY.md)

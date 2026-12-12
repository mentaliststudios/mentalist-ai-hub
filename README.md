# MENTALIST AI HUB

Personal AI ecosystem by Mentalist Studios.

A private, modular dashboard for discovering and using free and open-source AI tools, prioritizing cloud execution where practical, low operational overhead, and transparent usage limits.

## Project principles
- Personal use; not a commercial SaaS.
- Free/open-source options first. No paid service or expense without explicit approval.
- Cloud-first where practical; on-device inference is preferred when it avoids recurring hosting costs.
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
| Voice Studio | Kokoro-82M neural pt-BR TTS with WAV export (on-device), Whisper transcription (cloud) |
| Image Studio | Protected FLUX.1 Schnell generation endpoint |
| Video Studio | Storyboard and video-prompt pre-production; no video rendering |
| Automations | n8n workflow JSON builder/export; no workflow runtime included |

## Workspace and personal library
- The visual dashboard uses a refined dark interface, larger readable typography, responsive cards, and subtle motion with reduced-motion support.
- The Library stores conversations, generated audio, images, video storyboards/prompts, and transcripts in browser IndexedDB on the current device. No account sync or cloud backup is enabled.
- Stored creations remain on this browser/device. Clearing site data or changing devices can remove or leave them unavailable; export/backup can be added separately.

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

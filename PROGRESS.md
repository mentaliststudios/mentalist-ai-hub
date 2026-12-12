# Development Progress

Last updated: 2026-12-12

## Current milestone
Visual refresh and local creative library implemented in the repository; production deployment and full build verification remain pending.

Deployment published; frontend build, typecheck and Worker tests passed in GitHub Actions. End-to-end runtime verification is the remaining deployment check.

## Repository
- Repository: `mentaliststudios/mentalist-ai-hub`
- Visibility: Private
- Default branch: `main`
- Administrative/push access confirmed through connected GitHub integration.

## Status
| Area | State | Notes |
|---|---|---|
| Repository and governance | Complete | Private repo; project constraints documented |
| React + TypeScript + Vite foundation | Complete | Latest GitHub Actions build and typecheck passed |
| Dashboard shell | Refreshed | Cleaner dark visual system, larger typography, responsive layout, transitions and reduced-motion support |
| Creative Library | Implemented | IndexedDB-backed local storage for chats, Kokoro audio, FLUX images, video storyboards and transcripts; no cloud sync |
| AI Chat UI | Implemented | Dedicated view, session-only access key, conversation UI |
| Coding Lab | Implemented | Specialized coding assistant; does not execute or edit repositories |
| Video Studio | Implemented (pre-production only) | Storyboard, scene breakdown and model prompts; no video rendering |
| Automations | Implemented (builder only) | Generates n8n workflow JSON with basic structural validation; no n8n runtime included |
| Voice Studio — neural TTS | Implemented; end-to-end device test pending | Kokoro-82M via MediaPipe Tasks Audio, local inference, Brazilian Portuguese voices, WAV export |
| Voice Studio — transcription | Implemented; deployed test pending | Whisper Large v3 Turbo, max 2 MB audio, Portuguese transcription |
| Voice Studio — browser fallback | Implemented | Browser Speech Synthesis API; depends on installed Portuguese voice |
| Image Studio endpoint | Implemented; deployed test pending | FLUX.1 Schnell, 4-step image generation |
| Cloudflare deployment | Published by user | Deployment URL still needed to verify health and protected inference endpoints |
| Full UI typecheck/build | Passed | GitHub Actions run #79, all steps successful |

## Current implementation
- Added a unified Library view with filters, search, previews and deletion for locally stored chats and generated assets.
- Chat conversations are saved after successful AI replies; generated audio, images, video blueprints and transcripts are saved to browser IndexedDB.
- Visual refresh adds larger type, improved contrast, softer gradients, hover transitions, entrance motion, and animated generation feedback.
- Dashboard modules are not falsely marked as connected.
- Added protected `POST /api/chat`, `/api/code`, `/api/video-plan`, `/api/automation-plan`, `/api/transcribe`, and `/api/image` Worker endpoints.
- Chat uses `@cf/zai-org/glm-4.7-flash`; transcription uses Whisper Large v3 Turbo; image generation uses FLUX.1 Schnell.
- Added `/api/health` for deployment diagnostics.
- Validates message roles, message count, message size, request size, method, and same-origin browser requests.
- Requires `HUB_ACCESS_KEY` as a Cloudflare Worker secret with at least 32 characters; browser stores the key only in sessionStorage.
- Uses Cloudflare Workers AI binding; no third-party API key is embedded.
- Thirteen Worker API tests passed in the local Node 22 harness.
- GitHub Actions CI run #79 passed: `npm install`, `npm run typecheck`, `npm run test`, and `npm run build`.
- Added Kokoro-82M neural TTS using the official MediaPipe Tasks Audio browser API. It supports Brazilian Portuguese voices `pf_dora`, `pm_alex`, and `pm_santa`; generates 24 kHz audio and exports WAV.
- Kokoro model bundle is about 295 MB and Apache 2.0. Model inference runs locally in the browser/device; first use requires internet to download model assets. It does not use Workers AI Neurons.
- GPU execution uses WebGPU when available; CPU fallback is available but can be slower and use more memory.
- Deployment and inference endpoints still require a real end-to-end check at the published URL.
- Cloudflare Workers AI free allocation is shared across chat, transcription and image generation; it is not unlimited inference.

## Current blockers / user action
- Need the deployed `workers.dev` URL to test `/api/health`, authorization and live endpoints. Do not send the secret `HUB_ACCESS_KEY`.
- No paid plan, billing method, or prepaid credits should be enabled.

## Next actions
1. Verify the published Worker and static app using the exact deployment URL.
2. Test Kokoro loading, pt-BR voices, synthesis and WAV download in supported browsers/devices.
3. Test AI Chat, Whisper transcription and FLUX image generation against the deployed Worker.
4. Complete responsive/accessibility review and final hardening.

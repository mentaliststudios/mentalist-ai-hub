# Development Progress

Last updated: 2026-12-12

## Current milestone
Phases 2–7 — first usable AI workflows implemented; deployment and end-to-end verification pending.

## Repository
- Repository: `mentaliststudios/mentalist-ai-hub`
- Visibility: Private
- Default branch: `main`
- Administrative/push access confirmed through connected GitHub integration.

## Status
| Area | State | Notes |
|---|---|---|
| Repository and governance | Complete | Private repo; project constraints documented |
| React + TypeScript + Vite foundation | Implemented | Typecheck/build confirmation still pending |
| Dashboard shell | Implemented | Responsive navigation, catalog, search and settings |
| AI Chat UI | Implemented | Dedicated view, session-only access key, conversation UI |
| Coding Lab | Implemented | Specialized coding assistant; explicitly does not execute or edit repositories |
| Video Studio | Implemented (pre-production only) | Storyboard, scene breakdown and model prompts; no video rendering |
| Automations | Implemented (builder only) | Generates n8n workflow JSON and exports valid output; no n8n runtime included |
| AI Chat server endpoint | Implemented, untested | Cloudflare Worker, GLM-4.7-Flash (MIT), input limits and access-key check |
| Voice Studio endpoint | Implemented, untested | Whisper Large v3 Turbo, max 2 MB audio, Portuguese transcription |
| Voice local TTS | Implemented | Browser Speech Synthesis API; depends on installed Portuguese voice |
| Image Studio endpoint | Implemented, untested | FLUX.1 Schnell, 4-step image generation |
| AI Chat deployment | Blocked on user setup | Cloudflare Git authorization and Worker secret required |
| Coding Lab | Planned | Safe hosted execution options need research |
| Voice Studio | Planned | Evaluate free cloud STT/TTS |
| Image Studio | Planned | Evaluate free image inference |
| Video Studio | Research | No free always-on GPU path confirmed |
| Automations | Planned | Evaluate low-maintenance free runtime |

## Current implementation
- Dashboard modules are not falsely marked as connected.
- Added AI Chat to the main navigation.
- Added protected `POST /api/chat`, `/api/code`, `/api/video-plan`, `/api/automation-plan`, `/api/transcribe`, and `/api/image` Worker endpoints.
- Chat uses `@cf/zai-org/glm-4.7-flash` (MIT model license); transcription uses Whisper Large v3 Turbo (MIT); image generation uses FLUX.1 Schnell (Apache 2.0).
- Added `/api/health` for deployment diagnostics.
- Validates message roles, message count, message size, request size, method, and same-origin browser requests.
- Requires `HUB_ACCESS_KEY` as a Cloudflare Worker secret; browser stores the key only in sessionStorage.
- Uses Cloudflare Workers AI binding; no third-party API key is embedded.
- Eight Worker API tests were run successfully in a local Node 22 test harness before the Video/Automation endpoints were added; those two routes have tests in the repository but still need a fresh test run.
- The model endpoints and deployment have not yet passed an end-to-end test.
- Cloudflare documents 10,000 free Neurons/day. Chat, transcription and image generation share this limit; it is not unlimited inference.

## Current blockers / user action
- To publish and test AI Chat, the user must connect this GitHub repository to Cloudflare Workers Builds and set a private Worker secret named `HUB_ACCESS_KEY`. The AI binding is declared in `wrangler.toml`.
- The user must choose a private passphrase and enter it directly as a Cloudflare Worker secret, then enter the same value in the app. Never send it in chat.
- No paid plan or billing method should be enabled.

## Next actions
1. Verify the new code with CI and a clean production build.
2. Continue implementing viable no-cost modules.
3. Complete responsive/accessibility review.
4. Stop for Cloudflare authorization/secret setup only after all code-side work is ready.

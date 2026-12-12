# Development Progress

Last updated: 2026-12-12

## Current milestone
Phase 2 — AI Chat implementation; foundation and dashboard shell are in place.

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
| AI Chat server endpoint | Implemented, untested | Cloudflare Worker, Workers AI binding, input limits and access-key check |
| AI Chat deployment | Blocked on user setup | Cloudflare Git authorization and Worker secret required |
| Coding Lab | Planned | Safe hosted execution options need research |
| Voice Studio | Planned | Evaluate free cloud STT/TTS |
| Image Studio | Planned | Evaluate free image inference |
| Video Studio | Research | No free always-on GPU path confirmed |
| Automations | Planned | Evaluate low-maintenance free runtime |

## Current implementation
- Dashboard modules are not falsely marked as connected.
- Added AI Chat to the main navigation.
- Added a protected `POST /api/chat` Worker endpoint using `@cf/meta/llama-3.2-3b-instruct`.
- Added `/api/health` for deployment diagnostics.
- Validates message roles, message count, message size, request size, method, and same-origin browser requests.
- Requires `HUB_ACCESS_KEY` as a Cloudflare Worker secret; browser stores the key only in sessionStorage.
- Uses Cloudflare Workers AI binding; no third-party API key is embedded.
- The model endpoint and deployment have not yet passed an end-to-end test.
- Cloudflare documentation currently states a 10,000-Neuron daily free allocation for Workers AI. This is a hard usage limit, not unlimited inference.

## Current blockers / user action
- To publish and test AI Chat, the user must connect this GitHub repository to Cloudflare Workers Builds and set a private Worker secret named `HUB_ACCESS_KEY`. The AI binding is declared in `wrangler.toml`.
- The user must choose a private passphrase and enter it directly as a Cloudflare Worker secret, then enter the same value in the app. Never send it in chat.
- No paid plan or billing method should be enabled.

## Next actions
1. Verify the new code with CI and a clean production build.
2. Continue implementing viable no-cost modules.
3. Complete responsive/accessibility review.
4. Stop for Cloudflare authorization/secret setup only after all code-side work is ready.

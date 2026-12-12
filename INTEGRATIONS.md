# Integrations Register

Only integrations that have been researched and tested may be marked as active.

| Module | Candidate | Current state | Checks required |
|---|---|---|---|
| Chat | Cloudflare Workers AI — `@cf/zai-org/glm-4.7-flash` | Implemented; deployment pending | Confirm model availability, real inference, daily quota and billing behavior |
| Chat | OpenRouter free models | Alternative only | 50 free-model requests/day and 20/minute; requires user API key; not selected as default |
| Coding | GLM-4.7-Flash Coding Lab | Implemented; deployment pending | No execution; review generated code before use |
| Coding | OpenHands | Research only | Hosting, sandbox security, compute and storage |
| Coding | Aider | Candidate | Runtime, model provider, repository permissions |
| Voice | Cloudflare Workers AI Whisper Large v3 Turbo | Implemented; deployment pending | Confirm audio formats, real transcription, daily quota |
| Voice | Browser Speech Synthesis | Implemented locally | Depends on installed pt-BR voice and browser support |
| Voice | Kokoro TTS | Candidate | Model license, CPU/GPU requirements, free hosted inference |
| Images | Cloudflare Workers AI FLUX.1 Schnell | Implemented; deployment pending | Confirm image output, real generation, daily quota |
| Images | ComfyUI | Candidate | GPU availability, persistence, model licenses |
| Images | Stable Diffusion family | Candidate | Individual checkpoint licenses and hosting |
| Video | GLM video pre-production planner | Implemented; no rendering | Produces storyboard and prompts only |
| Video | Wan | Research only | GPU/runtime feasibility, model license; no free persistent GPU confirmed |
| Video | LTX-Video | Research only | GPU/runtime feasibility, model license; no free persistent GPU confirmed |
| Automations | n8n JSON builder | Implemented; no runtime | Generate JSON with basic structure checks; review import compatibility and run in an n8n instance |
| Automations | Cloudflare Workers + Cron | Candidate | Cron behavior, free limits, state persistence, secure triggers |
| Automations | n8n | Candidate | Always-on hosting requirements and free hosting feasibility |

## Cloudflare Workers AI notes
- Workers AI is available on Free and Paid Workers plans.
- Cloudflare's current pricing documentation lists 10,000 Neurons/day at no charge; further usage requires Workers Paid and is billed. The hub must not upgrade or incur charges.
- Chat and the text-planning modules use `@cf/zai-org/glm-4.7-flash` (GLM-4.7-Flash, MIT model license). Cloudflare lists it as available on Workers Free. It is multilingual and has a 131k context window.
- Voice uses `@cf/openai/whisper-large-v3-turbo`; Whisper code and weights are MIT licensed. Current model pricing is 46.63 Neurons/audio minute.
- Image generation uses `@cf/black-forest-labs/flux-1-schnell`; FLUX.1 Schnell is Apache 2.0. The Worker requests 4 steps. Current pricing is 4.8 Neurons per 512x512 tile plus 9.6 Neurons per step.
- Browser text-to-speech uses the device's installed voices via Web Speech API and sends no text to a TTS provider. Portuguese voice availability depends on the device/browser.
- Video Studio only prepares prompts/storyboards. No free always-on GPU rendering service has been validated.
- Automations generates n8n JSON only; it does not run or host n8n.
- GLM-4.7-Flash pricing is 5,500 Neurons per million input tokens and 36,400 per million output tokens.
- Model prices are converted into Neurons. The free 10,000-Neuron daily allocation is shared by chat, coding, video planning, automation planning, transcription, and image generation.
- Some newer models require a paid billing method. Never select those for this free-first project.
- No model is considered live until deployed and end-to-end tested.
- Model licenses and hosted service terms are separate from the Worker code license.

## Rules
- Code license and model-weight license are checked separately.
- Record provider quotas, rate limits, expiration, and billing behavior.
- No integration is described as working until a real end-to-end test passes.
- Do not ask the user to paste secrets into chat.

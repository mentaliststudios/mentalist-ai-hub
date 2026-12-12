# Integrations Register

Only integrations that have been researched and tested may be marked as active.

| Module | Candidate | Current state | Checks required |
|---|---|---|---|
| Chat | Cloudflare Workers AI — `@cf/zai-org/glm-4.7-flash` | Implemented; deployment published, live test pending | Confirm model availability, real inference, daily quota and billing behavior |
| Chat | OpenRouter free models | Alternative only | Requires user API key; not selected as default |
| Coding | GLM-4.7-Flash Coding Lab | Implemented; deployment live test pending | No execution; review generated code before use |
| Voice | Kokoro-82M via MediaPipe Tasks Audio | Implemented in browser; device test pending | Test WebGPU/CPU runtime, pt-BR voices, audio quality and WAV export |
| Voice | Cloudflare Workers AI Whisper Large v3 Turbo | Implemented; deployment live test pending | Confirm audio formats, real transcription, daily quota |
| Voice | Browser Speech Synthesis | Implemented locally as fallback | Depends on installed pt-BR voice and browser support |
| Images | Cloudflare Workers AI FLUX.1 Schnell | Implemented; deployment live test pending | Confirm image output, real generation, daily quota |
| Images | ComfyUI | Candidate | GPU availability, persistence, model licenses |
| Video | GLM video pre-production planner | Implemented; no rendering | Produces storyboard and prompts only |
| Video | Wan / LTX-Video | Research only | GPU/runtime feasibility, model license; no free persistent GPU confirmed |
| Automations | n8n JSON builder | Implemented; no runtime | Generate JSON with basic structure checks; review import compatibility and run in an n8n instance |
| Automations | n8n | Candidate | Always-on hosting requirements and free hosting feasibility |

## Kokoro-82M neural TTS
- Model: `litert-community/Kokoro-82M`, packaged for MediaPipe Text-to-Speech.
- Model bundle: approximately 295 MB; Apache 2.0 model bundle.
- Brazilian Portuguese voices: `pf_dora`, `pm_alex`, `pm_santa`.
- Output: mono 24 kHz PCM converted in-browser to downloadable WAV.
- Runtime: `@mediapipe/tasks-audio` 1.4.x, on-device WebAssembly/WebGPU.
- The model is fetched from Hugging Face on first load. Synthesis runs on the user's device; text is not sent to the Cloudflare Worker or a hosted TTS provider.
- WebGPU is selected when an adapter is available. The CPU model variant is selected otherwise; CPU inference can be slower and memory intensive.
- This approach avoids a paid hosted inference API and does not consume the Cloudflare Workers AI daily Neurons allocation.
- MediaPipe Tasks may send usage/performance metrics; the text/audio payload is processed locally and is not sent to Google servers according to the MediaPipe privacy notice.
- This is implemented but not yet considered end-to-end verified until tested on the published app and representative hardware.

## Cloudflare Workers AI notes
- Workers AI is available on Free and Paid Workers plans.
- The project must remain on the free plan; do not upgrade or enable paid credits.
- Chat uses `@cf/zai-org/glm-4.7-flash`.
- Voice transcription uses `@cf/openai/whisper-large-v3-turbo`.
- Image generation uses `@cf/black-forest-labs/flux-1-schnell`; the Worker requests 4 steps.
- Workers AI daily free allocation is shared across the cloud inference modules; it is not unlimited.
- No model is considered live until deployed and end-to-end tested.
- Model licenses and hosted service terms are separate from the Worker code license.

## Rules
- Code license and model-weight license are checked separately.
- Record provider quotas, rate limits, expiration, and billing behavior.
- No integration is described as working until a real end-to-end test passes.
- Do not ask the user to paste secrets into chat.

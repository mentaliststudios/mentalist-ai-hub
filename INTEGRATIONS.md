# Integrations Register

Only integrations that have been researched and tested may be marked as active.

| Module | Candidate | Current state | Checks required |
|---|---|---|---|
| Chat | Cloudflare Workers AI — `@cf/meta/llama-3.2-3b-instruct` | Implemented; deployment pending | Confirm model availability, real inference, daily quota and billing behavior |
| Chat | OpenRouter free models | Alternative only | 50 free-model requests/day and 20/minute; requires user API key; not selected as default |
| Coding | OpenHands | Candidate | Hosting, sandbox security, compute and storage |
| Coding | Aider | Candidate | Runtime, model provider, repository permissions |
| Voice | Cloudflare Workers AI Whisper | Candidate | Audio payload support, current model ID, Neuron cost, free quota |
| Voice | Kokoro TTS | Candidate | Model license, CPU/GPU requirements, free hosted inference |
| Images | Cloudflare Workers AI FLUX Schnell | Candidate | Model availability, image output handling, Neuron cost and quota |
| Images | ComfyUI | Candidate | GPU availability, persistence, model licenses |
| Images | Stable Diffusion family | Candidate | Individual checkpoint licenses and hosting |
| Video | Wan | Research only | GPU/runtime feasibility, model license; no free persistent GPU confirmed |
| Video | LTX-Video | Research only | GPU/runtime feasibility, model license; no free persistent GPU confirmed |
| Automations | Cloudflare Workers + Cron | Candidate | Cron behavior, free limits, state persistence, secure triggers |
| Automations | n8n | Candidate | Always-on hosting requirements and free hosting feasibility |

## Cloudflare Workers AI notes
- Workers AI is available on Free and Paid Workers plans.
- Cloudflare's current pricing documentation lists 10,000 Neurons/day at no charge; further usage requires Workers Paid and is billed.
- Some newer models require a paid billing method. Never select those for this free-first project.
- The chat endpoint currently uses the `@cf/meta/llama-3.2-3b-instruct` model ID. It is not considered live until deployed and tested.
- Workers AI model weights and hosted service terms must be checked separately from the Worker code license.

## Rules
- Code license and model-weight license are checked separately.
- Record provider quotas, rate limits, expiration, and billing behavior.
- No integration is described as working until a real end-to-end test passes.
- Do not ask the user to paste secrets into chat.

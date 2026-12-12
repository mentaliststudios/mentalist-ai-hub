# Integrations Register

Only integrations that have been researched and tested may be marked as active.

| Module | Candidate | Current state | Checks required |
|---|---|---|---|
| Chat | OpenRouter | Candidate | Current free models, limits, privacy, API key handling |
| Chat | Cloudflare Workers AI | Candidate | Current free quota, model availability, account billing behavior |
| Coding | OpenHands | Candidate | Hosting, sandbox security, compute and storage |
| Coding | Aider | Candidate | Runtime, model provider, repository permissions |
| Voice | Kokoro | Candidate | Model license, CPU/GPU requirements, free hosted inference |
| Voice | Whisper | Candidate | Runtime, file limits, model/license |
| Images | ComfyUI | Candidate | GPU availability, persistence, model licenses |
| Images | Stable Diffusion family | Candidate | Individual checkpoint licenses and hosting |
| Video | Wan | Candidate | GPU/runtime feasibility, model license |
| Video | LTX-Video | Candidate | GPU/runtime feasibility, model license |
| Automations | To be researched | Planned | Always-on execution and free hosting feasibility |

## Rules
- Code license and model-weight license are checked separately.
- Record provider quotas, rate limits, expiration, and billing behavior.
- No integration is described as working until a real end-to-end test passes.
- Do not ask the user to paste secrets into chat.

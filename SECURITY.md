# Security Notes

## Scope
MENTALIST AI HUB is a private, personal project. It is not designed as a multi-user SaaS.

## Access control
- All inference endpoints except the non-sensitive health check require `HUB_ACCESS_KEY`.
- The Worker rejects missing or shorter-than-32-character secrets.
- The secret must be created as a Cloudflare Worker secret; never store it in GitHub source, frontend environment variables, or committed files.
- Browser code keeps the access phrase in sessionStorage and sends it through the Authorization header.
- Browser requests with an Origin different from the Worker origin are rejected.
- The app does not implement user accounts, password reset, or per-user permissions.

## Request limits
- Chat-like requests accept at most 16 messages, each up to 8,000 characters, and a 48 KB request body.
- Image prompts are limited to 1,200 characters.
- Audio uploads are limited to 2 MB and audio MIME types.
- Generated text is capped at 1,200 tokens.
- Workers AI's free daily Neuron quota is the final provider-side usage ceiling on the Free plan.

## Data handling
- Chat history is held in the browser component state and is not persisted by the hub.
- Audio is forwarded to Workers AI for transcription and is not saved by the hub.
- Generated images are returned as data URLs and are not stored by the hub.
- Browser-native text-to-speech does not send text to a hosted TTS provider.
- Do not submit highly sensitive information. Provider processing terms still apply.

## Known limitations
- The shared passphrase is a simple personal access gate, not a complete identity provider.
- There is no persistent rate-limit store or multi-user quota accounting.
- Video generation and n8n execution are not hosted by this project.
- Generated code and automation workflows are suggestions; review before execution.
- If the app is ever made public or shared with other users, add Cloudflare Access or a proper authentication system before use.

## Reporting
For private deployment issues, keep logs and secrets out of public issues. Rotate the Worker secret immediately if it may have been exposed.

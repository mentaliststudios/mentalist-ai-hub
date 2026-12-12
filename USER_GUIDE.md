# MENTALIST AI HUB — User Guide

## First activation
1. Deploy the repository through Cloudflare Workers Builds using the steps in [DEPLOYMENT.md](./DEPLOYMENT.md).
2. In the Cloudflare Worker settings, create a secret named `HUB_ACCESS_KEY` with a unique value of at least 32 characters.
3. Never send that secret in ChatGPT, commit it, or expose it in a frontend build variable.
4. Open the deployed `workers.dev` address, choose any module and enter the same key. The browser keeps it in sessionStorage for the current tab session.
5. If you rotate the Cloudflare secret, enter the new value in the app.

## Modules

### AI Chat
- General conversation with GLM-4.7-Flash.
- Keeps the current conversation in browser memory only; the hub does not persist chat history.
- The request includes up to 16 messages; each message is limited to 8,000 characters.

### Coding Lab
- Ask for code generation, explanations, debugging suggestions and code reviews.
- It does not run code, execute terminal commands, write to GitHub, or modify local files.
- Review generated code before using it.

### Voice Studio
- Speech-to-text uses Whisper Large v3 Turbo with Portuguese language hint.
- Upload limit: 2 MB per audio file.
- Text-to-speech uses the browser's built-in Speech Synthesis API and voices installed on the device. Portuguese voice availability depends on the browser/OS.
- Audio and text are not stored by the hub.

### Image Studio
- Text-to-image uses FLUX.1 Schnell at four inference steps.
- Prompt limit: 1,200 characters.
- Generated images are returned to the browser; the hub does not save a gallery.

### Video Studio
- Creates a concept, master prompt, negative prompt and shot-by-shot storyboard.
- It does not render or export video files. A persistent free hosted GPU option has not been validated.

### Automations
- Generates and validates basic n8n workflow JSON for export.
- The hub does not host or execute n8n.
- Import the JSON into an n8n instance you control, then configure credentials and review every node before activation.

## Free quota
Cloudflare Workers AI currently provides 10,000 Neurons/day at no charge on the Free Workers plan. Chat, coding, video planning, automation planning, transcription and image generation share this daily allocation. The allocation resets at 00:00 UTC. If the quota is exhausted, inference requests can fail until reset.

Never upgrade to Workers Paid, add a billing method, or enable prepaid credits for this project without explicit approval. If Cloudflare indicates that billing is required, stop.

## Privacy and safe use
- Requests to AI modules are processed by Cloudflare Workers AI.
- The hub does not save conversations, audio files, generated images, or n8n workflows in a database.
- The access phrase is stored only in sessionStorage and is sent to the Worker in an Authorization header.
- Do not submit passwords, private keys, personal financial data, or other highly sensitive information.
- Do not import generated automation JSON without reviewing nodes, URLs, expressions and credential placeholders.

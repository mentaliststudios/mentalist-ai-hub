# MENTALIST AI HUB — User Guide

## First activation
1. Open the published `workers.dev` address.
2. For cloud modules, create/use the Worker secret `HUB_ACCESS_KEY` with a unique value of at least 32 characters.
3. Never send that secret in ChatGPT, commit it, or expose it in a frontend build variable.
4. Enter the same key in the app. The browser keeps it in sessionStorage for the current tab session.
5. Kokoro neural TTS does not require this key.

## Modules

### AI Chat
- General conversation with GLM-4.7-Flash.
- Keeps the current conversation in browser memory only; the hub does not persist chat history.
- The request includes up to 16 messages; each message is limited to 8,000 characters.

### Coding Lab
- Ask for code generation, explanations, debugging suggestions and code reviews.
- It does not run code, execute terminal commands, write to GitHub, or modify local files.
- Review generated code before using it.

### Voice Studio — neural text-to-speech
1. Open Voice Studio and enter or paste a narration script (up to 5,000 characters).
2. Choose one of the Brazilian Portuguese voices: Dora (feminine), Alex (masculine), or Santa (masculine).
3. On first use, select **Carregar modelo**. The browser downloads the Kokoro model bundle (approximately 295 MB) from Hugging Face. Keep the page open while it loads.
4. Select **Gerar narração**. When generation finishes, listen in the audio player or choose **Baixar WAV**.
- The Kokoro-82M model runs locally on the device. The text is not sent to the Cloudflare Worker or a hosted TTS service.
- The browser uses WebGPU when available; otherwise it selects the CPU model. CPU mode can be slower and require more memory.
- The first model download requires internet. This is local neural synthesis, not the browser's installed system voice.
- Model bundle license: Apache 2.0. No hosted TTS API key or Workers AI quota is required.

### Voice Studio — transcription
- Speech-to-text uses Whisper Large v3 Turbo with Portuguese language hint.
- Upload limit: 2 MB per audio file.
- Requires the Worker access key and uses Cloudflare Workers AI quota.

### Voice Studio — browser fallback
- The built-in Speech Synthesis option uses voices installed on the device. Portuguese voice availability depends on the browser/OS.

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
Cloudflare Workers AI provides a limited daily free allocation on the Free Workers plan. Chat, coding, video planning, automation planning, transcription and image generation share that allocation. If the quota is exhausted, cloud inference requests can fail until reset.
Kokoro neural TTS runs locally and does not consume Workers AI Neurons.

Never upgrade to Workers Paid, add a billing method, or enable prepaid credits for this project without explicit approval. If Cloudflare indicates that billing is required, stop.

## Privacy and safe use
- Requests to cloud AI modules are processed by Cloudflare Workers AI.
- Kokoro synthesis runs locally; MediaPipe's runtime may send usage/performance metrics, but the text/audio payload is processed on-device.
- The hub does not save conversations, audio files, generated images, or n8n workflows in a database.
- The access phrase is stored only in sessionStorage and is sent to the Worker in an Authorization header.
- Do not submit passwords, private keys, personal financial data, or other highly sensitive information.
- Do not import generated automation JSON without reviewing nodes, URLs, expressions and credential placeholders.

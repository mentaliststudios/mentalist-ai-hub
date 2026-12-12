# Architecture Decision Records

## 2026-12-12 — Personal AI hub, not SaaS
Decision: build for the owner's personal use, not as a product for sale.
Reason: keep the product focused and minimize operational complexity.

## 2026-12-12 — Free-first and no unapproved expenses
Decision: prioritize free/open-source tools and free cloud quotas. Never create paid resources or upgrades without explicit approval.
Reason: the user has explicitly requested a no-cost approach.

## 2026-12-12 — Cloud-first, but no notebook hosting
Decision: prefer static/serverless hosting and provider-hosted inference. Treat Colab/Kaggle as interactive experimentation only, not always-on hosting.
Reason: notebook sessions and policies are not suitable for permanent services.

## 2026-12-12 — React + TypeScript + Vite
Decision: use React, TypeScript, and Vite for the web interface.
Reason: fast development, broad ecosystem, and straightforward static deployment.

## 2026-12-12 — Separate provider adapters
Decision: UI modules communicate through normalized adapters; credentials stay server-side.
Reason: provider replacement, clearer security boundaries, and easier maintenance.


## 2026-12-12 — Cloudflare Workers AI for low-maintenance inference
Decision: use a single Cloudflare Worker with the native AI binding for chat, coding assistance, video pre-production, automation planning, speech transcription and image generation.
Reason: server-side credentials are avoided, and the documented free daily Neuron allocation can be shared across modules. Requests are protected by a private Worker secret.

## 2026-12-12 — No false claims of code execution, video rendering, or automation runtime
Decision: Coding Lab provides code generation/review only; Video Studio provides storyboards/prompts only; Automations exports n8n workflow JSON only.
Reason: safe persistent free runtimes for these heavier tasks have not been verified. The interface must not imply those tasks actually execute.

## 2026-12-12 — Browser-native text-to-speech
Decision: use Web Speech API and installed device voices for TTS instead of a paid hosted TTS service.
Reason: no external service or API key is required, but voice availability varies by browser/device.

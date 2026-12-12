# Project Plan — MENTALIST AI HUB

## Product definition
A private, personal AI hub that centralizes access to carefully selected free/open-source tools. This is not a commercial SaaS.

## Non-negotiable constraints
1. Free-first; no paid plans, purchases, or billable resources without explicit approval.
2. Prefer cloud services and minimize user-operated infrastructure.
3. Never commit API keys, tokens, passwords, or private credentials.
4. Distinguish open-source code from model-weight licenses and hosted inference terms.
5. Verify quotas, rate limits, data handling, and acceptable-use restrictions before integration.
6. Do not use interactive notebook products as permanent web hosting.
7. Build incrementally; test and document each phase before marking it complete.

## Phases and acceptance criteria

### Phase 0 — Foundation and project governance
- [x] Confirm private repository and access.
- [x] Establish documentation and development tracking.
- [x] Select frontend baseline.
- [ ] Verify build in a clean environment.
Acceptance: repository structure and decisions documented; initial build passes.

### Phase 1 — Platform core
- [x] Responsive dashboard shell.
- [x] Navigation and module catalog.
- [x] Search/filter and module status labels.
- [ ] Accessibility and cross-device review.
Acceptance: dashboard loads, navigation works, layout adapts to mobile and desktop.

### Phase 2 — AI Chat
- [x] Select Cloudflare Workers AI as the first provider path.
- [x] Implement dedicated chat UI and protected server-side endpoint.
- [x] Validate request shape, message size, same-origin browser calls, and access secret.
- [ ] Deploy Worker and configure Workers AI binding/secret.
- [ ] Run real end-to-end inference test.
Acceptance: a real model request works without exposing provider credentials in browser code.

### Phase 3 — Coding Lab
- [x] Add a specialized coding assistant using the shared Workers AI model.
- [x] Explicitly prohibit claims of execution or repository modification.
- [ ] Evaluate sandboxed code execution only if a genuinely free and safe runtime is available.
Acceptance: usable coding workflow with explicit sandbox boundaries; no unrestricted server execution.

### Phase 4 — Voice Studio
- [x] Select Whisper Large v3 Turbo for Portuguese speech-to-text.
- [x] Implement protected upload/transcription endpoint and UI (2 MB file cap).
- [x] Add browser-native text-to-speech using installed device voices.
- [ ] Deploy and verify a real transcription; verify a pt-BR browser voice.
Acceptance: at least one working speech workflow with clear limitations.

### Phase 5 — Image Studio
- [x] Select FLUX.1 Schnell (Apache 2.0) with 4-step inference.
- [x] Implement protected prompt/result workflow.
- [ ] Deploy and verify real image generation.
Acceptance: one working image workflow without mandatory paid infrastructure.

### Phase 6 — Video Studio
- [x] Implement storyboard, scene planning and video prompt generation.
- [ ] Continue evaluating Wan/LTX-Video and free GPU hosting.
- [ ] Only enable rendering if a persistent free runtime is verified; otherwise keep the honest pre-production-only mode.
Acceptance: a documented, functioning workflow or an honest unavailable status if free hosting is not viable.

### Phase 7 — Automations
- [x] Implement an AI-assisted n8n workflow JSON builder and export validation.
- [ ] Select and configure a free always-on n8n runtime, if one can be verified.
- [ ] Test an imported workflow end-to-end before claiming execution support.
Acceptance: at least one usable automation path, without hidden paid dependencies.

### Phase 8 — Integration and hardening
- [ ] Unify module UX and settings.
- [ ] Add connection/availability states.
- [ ] Review privacy, secrets, errors, and data retention.
Acceptance: coherent application and documented operational behavior.

### Phase 9 — Tests and publication
- [ ] Run production build and smoke tests.
- [ ] Verify mobile/desktop layouts.
- [ ] Configure free hosting after user authorization where required.
- [ ] Publish and document maintenance.
Acceptance: deployed, accessible, tested first release.

## Progress states
Each task is tracked as Planned, In progress, In testing, or Complete. A phase is only complete after its acceptance criteria pass.

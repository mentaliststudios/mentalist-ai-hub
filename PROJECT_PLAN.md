# Project Plan — MENTALIST AI HUB

## Product definition
A private, personal AI hub that centralizes access to carefully selected free/open-source tools. This is not a commercial SaaS.

## Non-negotiable constraints
1. Free-first; no paid plans, purchases, or billable resources without explicit user approval.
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
- [ ] Compare free model providers and current quotas.
- [ ] Choose secure server-side gateway.
- [ ] Implement model selector, conversation UI, errors, and history.
Acceptance: a real model request works without exposing credentials in browser code.

### Phase 3 — Coding Lab
- [ ] Evaluate OpenHands and Aider, including runtime/hosting constraints.
- [ ] Decide safe execution architecture.
- [ ] Integrate only viable free paths.
Acceptance: documented, usable coding workflow with explicit sandbox boundaries.

### Phase 4 — Voice Studio
- [ ] Evaluate Kokoro TTS and Whisper STT deployment paths.
- [ ] Verify model licenses, hardware needs, and cloud quotas.
- [ ] Implement audio interface and supported workflows.
Acceptance: at least one working speech workflow with clear limitations.

### Phase 5 — Image Studio
- [ ] Evaluate ComfyUI and Stable Diffusion-compatible options.
- [ ] Verify model licenses and free inference options.
- [ ] Implement prompt/result workflow.
Acceptance: one working image workflow without mandatory paid infrastructure.

### Phase 6 — Video Studio
- [ ] Evaluate Wan and LTX-Video.
- [ ] Verify hardware, runtime, model license, and free hosting feasibility.
- [ ] Implement only viable options.
Acceptance: a documented, functioning workflow or an honest unavailable status if free hosting is not viable.

### Phase 7 — Automations
- [ ] Evaluate open-source automation platforms.
- [ ] Verify always-on hosting requirements and quotas.
- [ ] Integrate suitable workflows.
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

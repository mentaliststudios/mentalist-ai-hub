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

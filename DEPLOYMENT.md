# Deployment

## Current target
Cloudflare Pages with Git integration, or Workers Static Assets if the deployment path is better supported for the selected setup.

## Build settings
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Production branch: `main`

## User action required
1. Open the Cloudflare dashboard.
2. Go to Workers & Pages and create a project.
3. Connect GitHub and authorize access to `mentaliststudios/mentalist-ai-hub`.
4. Select the repository and branch `main`.
5. Configure the build settings above and deploy.

Do not create a paid plan or paid resource. If the dashboard presents a billing requirement, stop and ask before proceeding.

## Secrets
Provider keys must be added as server-side secrets/environment variables in the hosting platform. Never put secrets in client-side `VITE_*` variables, source files, commits, or chat messages.

## Operational note
A Git-connected deployment automatically builds on pushes to the configured production branch. Preview deployments may be generated for other branches depending on branch controls.

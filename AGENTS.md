# VerityCore workspace guidance

## Preserve the application

The application uses the Next.js App Router, React, TypeScript, Tailwind and face-api.js. Work in the existing route and component tree. Keep fixture scoring, browser state and the monitor interfaces stable unless the task explicitly changes them. The static `site/` directory is the project presentation.

## Validate changes

Use Node.js 22. Install with `npm ci`, lint with `npm run lint`, and build with `npm run build`. For exam changes, test `/exam/1` in a browser, including permission behavior and submission to the results route. For model or CDN changes, compare the manifests and shards and verify paths and bytes against the exact intended revision.

Use synthetic profiles and camera fixtures for browser testing. Keep credentials, webcam frames and real exam information out of documentation and repository history.

## Maintain the repository

Record current work with actual dates. Keep original attribution and distinguish imported files from new changes. Retain the expected behavior and trust boundaries in the [architecture](docs/architecture.md) and [security notes](SECURITY.md). Link to the [deployment guide](docs/deployment.md) for operational details. Check release tags and artifact hashes before reporting publication.

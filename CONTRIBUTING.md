# Contributing to VerityCore

VerityCore is a browser-based exam demo. Read the [architecture guide](docs/architecture.md) before changing the sample workflow. Preserve the App Router, theme, and existing routes unless the change specifically calls for modifying them.

## Development

Install Node.js 22 and run `npm ci`, then `npm run dev`. The local app and the separate Pages presentation have different entry points. App code belongs under `src`. The Pages workflow uploads the contents of `site`.

### Example change

For a fixture correction, find its IDs in the catalogue, dashboard, exam runner, and results screen. Check the relevant transitions with both ID 1 and ID 2. For styling work, compare light and dark themes and inspect a 390 px viewport alongside desktop. Use synthetic participants in all examples and screenshots.

## Verification

| Change | Validation |
| --- | --- |
| Route or state | Production build, navigation from the UI and direct URL load |
| Camera or monitoring | Permission granted and denied, model requests, warning sequence |
| Documentation | Relative paths, heading anchors and Mermaid rendering |
| Dependency | Clean locked install, audit, build and affected browser workflow |
| Presentation | Relative staging path, canonical, sitemap and mobile layout |

Run `npm run lint` and `npm run build` before committing. Commit each changed file separately for this repository update. Describe imports of inherited files as imports, identifying authorship only when supported by evidence.

## Review information

Include the relevant URL, browser, viewport and revision in a report. For an exam behavior change, state the expected fixture outcome and the observed outcome. Avoid camera recordings, real participants or session data. See [security and privacy](SECURITY.md) for sensitive reports and [provenance](NOTICE.md) for third-party contributions.

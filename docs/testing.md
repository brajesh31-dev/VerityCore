# Testing and troubleshooting

## Production smoke test

Run `npm ci`, `npm run lint` and `npm run build` under Node.js 22. Start with `npm start`. The production build downloads Inter through Next.js. If compilation fails at font resolution, inspect network access from the build environment.

| Scenario | Test | Evidence |
| --- | --- | --- |
| Landing page | Open `/` at 1440, 820 and 390 px | Page title, one top-level heading, no horizontal overflow |
| Main navigation | Open role selection, catalogue and leaderboard | Successful route load and visible content |
| Camera allowed | Run `/exam/1` with a camera or simulated media device | Usable video frame and successful model requests |
| Camera denied | Decline permission for the application origin | Demo lock and camera error feedback |
| Exam submission | Select the second answer for the first question and leave the rest blank | Results navigation with a base score of 20 percent |
| Review | Open the invigilator dashboard and locked exams with a fictitious role | Fixture warnings render and the selected review updates the active instance |
| State reset | Reload or open an independent browser context | Temporary exam and service records reset, while a same-origin local profile can persist |

In a fresh test session, choose a fixed viewport and record the browser channel. Use synthetic profiles. Simulated camera video verifies loading, playback and the exam interaction while leaving detection accuracy unmeasured.

## Troubleshooting

- **Install rejects the lockfile.** Compare the checked-in manifest with the lockfile and check the npm version. Regenerate the lockfile intentionally after dependency changes, then verify `npm ci` from a fresh install.
- **Camera access fails.** Use localhost or HTTPS. Check permission for the exact origin as browser permission is origin-specific. Verify the device is available to the browser before debugging inference.
- **Video is available but model loading fails.** Inspect the four manifests and their five referenced shards in the browser network pane. Compare the paths against `public/models` and check filename casing.
- **The results route redirects to the catalogue.** The demo results view expects a supported fixture ID and a score query parameter. Reproduce through exam submission to separate route expectations from the result view.
- **Review state vanishes.** Review data is in memory. Compare navigation within the running app with a full reload.
- **A demo action returns 404.** Compare the action target with files under `src/app`. The invigilator dashboard offers lock review through the existing locked-exams screen.
- **Pages or a CDN file returns 404.** Check the workflow run, exact tag and path. See the [deployment guide](deployment.md).

## Report a result

Record the commit, browser, viewport, fixture ID, steps, expected behavior, and actual behavior. For a model-loading error, include the failing request path and response status. For a security or privacy problem, use the [private reporting guidance](../SECURITY.md).

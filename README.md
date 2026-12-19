# VerityCore

![VerityCore, an exam and browser-based proctoring demo](docs/assets/banner.svg)

VerityCore is a demonstration of timed online exams and browser-based proctoring. The application includes sample exams, student and invigilator screens, warnings from camera and browser events, a score view, and a leaderboard.

[Open the VerityCore project presentation](https://brajesh31-dev.github.io/VerityCore/).

## Contents

- [Run locally](#run-locally)
- [Explore the demo](#explore-the-demo)
- [Source layout](#source-layout)
- [Data and monitoring](#data-and-monitoring)
- [Customize a fixture](#customize-a-fixture)
- [Validation](#validation)
- [Troubleshooting](#troubleshooting)
- [Deployment and attribution](#deployment-and-attribution)
- [Maintainer and contributions](#maintainer-and-contributions)

## Run locally

Use Node.js 22 and npm in the checkout.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. A complete checkout includes the model assets requested by the webcam component. The optional model downloader targets an upstream moving branch.

The development server recompiles source edits. The production server reads the production build from `.next`. Run the build again after a code or dependency change before verifying the production server.

## Explore the demo

| Screen | Route | Behavior |
| --- | --- | --- |
| Role selector | `/auth` | Opens student or invigilator sign-in |
| Registration | `/auth/register` | Simulates submitting a profile for the selected role |
| Password reset | `/auth/forgot-password` | Simulates the reset screen response |
| Student dashboard | `/dashboard` | Shows upcoming and completed sample exams |
| Exam list | `/exam` | Filters sample exams |
| Exam runner | `/exam/[id]` | Tracks time, answers and local proctoring warnings |
| Results | `/exam/results/[id]` | Combines fixture response data and the submitted percentage |
| Leaderboard | `/leaderboard` | Displays sample rankings and fair-play data |
| Invigilator | `/invigilator/dashboard` | Shows demo warnings and access to lock review |
| Locked exams | `/invigilator/locked-exams` | Displays local lock records and review controls |

Use fictitious profiles. The sign-in and review flows operate within the browser. Read the [security and privacy notes](SECURITY.md) before enabling the webcam or using the demo in a classroom.

Viewport captures from the local production build are available for [desktop](docs/assets/desktop.png), [tablet](docs/assets/tablet.png), and [mobile](docs/assets/mobile.png).

## Source layout

| Path | Purpose |
| --- | --- |
| `src/app` | Next.js App Router pages, root layout and styles |
| `src/components` | Shared navigation, theme, webcam proctor and browser event monitor |
| `src/services` | In-memory warning, lock, score and leaderboard state |
| `public/models` | Model manifests and shards |
| `scripts` | Model download utility |

The implementation uses TypeScript, React, Next.js, Tailwind CSS and face-api.js. See the [architecture and data flow](docs/architecture.md).

## Data and monitoring

```mermaid
flowchart TD
  Launch[Select or open a fixture] --> Answer[Enter sample answers]
  Answer --> Score[Calculate base score]
  Score --> Results[Show results]
  Webcam[Local camera frames] --> Observe[Camera observations]
  Focus[Browser focus and visibility] --> Observe
  Observe --> Runner[Exam runner]
```

The exam list and runner hold separate fixtures. The runner initializes a 60-minute countdown for its sample exam. It compares each multiple-choice response with the embedded answer key and divides the correct count by the total number of questions. The results route reads the score from the URL and displays its own fixture response details.

| Data | Storage | Effect of reloading |
| --- | --- | --- |
| Demo role and profile | Local storage | Persists for the current origin |
| In-progress answers | React component state | Resets |
| Warning, lock and review collections | In-memory service | Resets to the demo state |
| Results score | URL query parameter | Continues to be available at that URL |
| Camera frames | Active browser video stream | Requires a new component lifecycle |

The camera component loads face model manifests and their referenced shards. The screen monitor observes focus, visibility and pointer events. Camera or focus observations can have ordinary causes. Keep them out of real assessment and disciplinary decisions.

## Customize a fixture

1. Find the sample entry in `src/app/exam/page.tsx` and the matching dashboard entry if present.
2. Check whether the results route provides a fixture for the same ID.
3. Change the question options and answer key together in the runner. Follow the score through one correct choice and one incorrect choice.
4. Review the static results content separately. The results view has its own response fixtures.
5. Build and test both catalogue navigation and a direct URL load.

For style changes, the shared layout uses Tailwind utility classes and the theme provider. Test keyboard focus and light and dark themes before changing shared colors or focus styles.

## Validation

Run `npm run build` for production compilation. Then run `npm start` and exercise the role selector, exam filters, timed question flow and results. Test camera permission both granted and denied, and inspect model requests in the browser network panel. Test with a keyboard and a narrow viewport. Refresh midway through a demo separately to observe which data persists.

| Check | Command or action | Scope |
| --- | --- | --- |
| Reproducible install | `npm ci` | Detects missing or incompatible lockfile entries |
| Lint | `npm run lint` | Checks ESLint rules under `src` |
| Compile | `npm run build` | Builds the app and checks TypeScript |
| Dependency checks | `npm audit` | Reports known npm advisories for the resolved graph |
| Runtime smoke test | Production browser session | Checks hydration, navigation, camera and submission |
| Presentation SEO | Inspect `site/index.html` and `site/sitemap.xml` | Compares canonical and listed URL |

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Application displays a camera error | Permission for the current localhost or HTTPS origin |
| A model request returns 404 | Current origin, `/models` path, and manifest shard filenames |
| Results returns to the catalogue | Fixture ID and presence of the score query parameter |
| Review state disappears | Whether the browser reloaded or opened another tab |
| Production build fails to fetch Inter | Access to the font service from the build machine |

See the [testing and troubleshooting guide](docs/testing.md) for a repeatable browser matrix.

## Deployment and attribution

The [deployment and distribution guide](docs/deployment.md) describes the Pages, GitHub Release and version-pinned CDN checks. The [provenance notice](NOTICE.md) records the inherited license claim and model attribution needs.

GitHub Pages is configured by workflow to serve the separate project presentation in `site/`. Run the exam application locally on Next.js to exercise dynamic exam and results routes.

## Maintainer and contributions

See the [documentation index](docs/README.md), [contributing guide](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [maintenance handoff](PROJECT_HANDOFF.md).

Maintained by Brajesh Kumar. [GitHub](https://github.com/brajesh31-dev) · [Portfolio](https://brajesh31.com/)

<!-- repository-status:start -->

| GitHub data | Latest observed value |
| --- | --- |
| Stars / forks | 0 / 0 |
| Technical Markdown files | 5 |
| CI | [success (0252a9d)](https://github.com/brajesh31-dev/VerityCore/actions/runs/47505389035) |
| Pages deployment | [success (0252a9d)](https://github.com/brajesh31-dev/VerityCore/actions/runs/47505389055) |
| Release | [Latest release](https://github.com/brajesh31-dev/VerityCore/releases/tag/v1.0.0) |
| CDN verification | [success (0252a9d)](https://github.com/brajesh31-dev/VerityCore/actions/runs/47505577396) |

<!-- repository-status:end -->

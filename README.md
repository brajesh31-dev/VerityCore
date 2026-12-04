# VerityCore

![VerityCore, an exam and browser-based proctoring demo](docs/assets/banner.svg)

VerityCore is a demonstration of timed online exams and browser-based proctoring. The application includes sample exams, student and invigilator screens, warnings from camera and browser events, a score view, and a leaderboard.

## Contents

- [Run locally](#run-locally)
- [Explore the demo](#explore-the-demo)
- [Source layout](#source-layout)
- [Validation](#validation)
- [Deployment and attribution](#deployment-and-attribution)

## Run locally

Use Node.js 22 and npm in the checkout.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. A complete checkout includes the model assets requested by the webcam component. The optional model downloader targets an upstream moving branch.

## Explore the demo

| Screen | Route | Behavior |
| --- | --- | --- |
| Role selector | `/auth` | Opens student or invigilator sign-in |
| Student dashboard | `/dashboard` | Shows upcoming and completed sample exams |
| Exam list | `/exam` | Filters sample exams |
| Exam runner | `/exam/[id]` | Tracks time, answers and local proctoring warnings |
| Results | `/exam/results/[id]` | Combines fixture response data and the submitted percentage |
| Leaderboard | `/leaderboard` | Displays sample rankings and fair-play data |
| Invigilator | `/invigilator/dashboard` | Shows demo warnings and access to lock review |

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

## Validation

Run `npm run build` for production compilation. Then run `npm start` and exercise the role selector, exam filters, timed question flow and results. Test camera permission both granted and denied, and inspect model requests in the browser network panel. Test with a keyboard and a narrow viewport. Refresh midway through a demo separately to observe which data persists.

## Deployment and attribution

The [deployment and distribution guide](docs/deployment.md) describes the Pages, GitHub Release and version-pinned CDN checks. The [provenance notice](NOTICE.md) records the inherited license claim and model attribution needs.

See the [documentation index](docs/README.md), [contributing guide](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [maintenance handoff](PROJECT_HANDOFF.md).

Maintained by Brajesh Kumar. [GitHub](https://github.com/brajesh31-dev) · [Portfolio](https://brajesh31.com/)

<!-- repository-status:start -->
Repository status will populate after the first successful status refresh.
<!-- repository-status:end -->

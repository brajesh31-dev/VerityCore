# Architecture

The Next.js App Router root layout wraps the application in the existing theme provider, header and footer. Its child routes use React client state for forms, exam answers, timers and camera observations.

| Area | Source | Responsibility |
| --- | --- | --- |
| Role selection and sign-in | `src/app/auth` | Demo forms and local profile creation |
| Student flow | `src/app/dashboard`, `src/app/exam` | Sample catalogues, exam timer, scoring and results |
| Review | `src/app/invigilator` | Sample alerts and temporary lock reviews |
| Camera | `src/components/WebcamProctor.tsx` | Loads bundled model manifests and processes local frames |
| Browser events | `src/components/ScreenMonitor.tsx` | Observes visibility, blur and pointer movement |
| Local services | `src/services` | Temporary warnings, locks, penalties and leaderboard records |

```mermaid
flowchart LR
  SignIn[Demo sign-in] --> Profile[Browser local storage]
  Catalogue[Sample exam catalogue] --> Runner[Timed exam]
  Camera[Camera observations] --> Runner
  Browser[Focus and visibility events] --> Runner
  Runner --> Warning[In-memory warning service]
  Runner --> Result[Results route]
```

The runner compares each selected choice with the fixture answer key, divides correct answers by the fixture question count, and rounds the resulting percentage. Its results URL carries the score. The results page reads that score alongside its own fixtures. Changing fixture IDs requires checking list links, direct routes, results lookup and leaderboard behavior together.

A reload resets component and module state. The local profile can persist across reloads on the same origin. Use a fresh browser profile when testing separate participants or testing permission prompts.

See the [security and privacy notes](../SECURITY.md) for the browser trust boundary.

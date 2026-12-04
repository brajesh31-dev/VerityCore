# Project report and viva guide

## Purpose and scope

VerityCore illustrates how a browser can present a timed mock exam while observing local focus and camera signals. The implementation provides student and invigilator views as a demonstration. Its scope covers user interaction, state transitions and local inference.

## Method

Trace the demo from role selection to fixture selection, submission and results. Inspect the monitoring components independently of scoring. Compare a fresh browser context, an intra-app navigation, and a reload to understand browser state lifetimes. The [architecture guide](architecture.md) maps the relevant modules.

| Layer | Observed mechanism | Implication |
| --- | --- | --- |
| Role selection | Form writes local user details | Demonstrates navigation by role |
| Exam runner | Timer and fixture answer comparison | Demonstrates scoring and progress |
| Proctoring | Browser visibility, focus and camera-frame analysis | Emits context-dependent observations |
| Review | In-memory warning and lock records | Demonstrates a review interface within a single instance |
| Distribution | Next.js production build and a separate static presentation | Different artifacts require different hosting capabilities |

## Verification method

Record the tested build and browser. Exercise at least one correct answer, proceed to submission, and verify that the results route obtains the expected percentage. Camera coverage requires an actual or simulated media source and checking that every manifest and shard loads. An ordinary HTTP request checks routing and availability but cannot validate hydration, keyboard access or camera behavior.

## Viva questions

1. **What updates when a participant selects a choice?** React state records the answer under its question ID. Scoring reads it when the demo submits.
2. **Why does a browser permission prompt matter?** Browsers gate camera access by origin and permission. The component can only analyze frames after receiving a usable stream.
3. **Can a hidden tab prove cheating?** No. Visibility describes the state of the document. It cannot identify the cause or a participant's intent.
4. **Why is a fresh tab different from an app navigation?** Module-scoped state belongs to a running page instance. Local storage persists across instances on the same origin.
5. **How does the exam score reach the results route?** The runner includes the rounded percentage in the query string. The results route reads it and combines it with fixture and service data.
6. **Why does Pages use a presentation?** The current production build marks exam and results routes as dynamic. The project presentation is a separate static artifact.
7. **How can you verify CDN integrity?** Download the file from a tag-pinned path and compare its bytes or digest to the file at the exact release tag.

## Contributions and limitations

The source snapshot already contained the exam UI, services, model integration and fixture data. The VerityCore update added maintainer branding, repository documentation, CI and distribution workflows, and the project presentation. It also corrected a results error caused by reading an uninitialized exam and addressed dependency installation and build failures.

Future production use would require durable server-side state, access control, agreed camera data handling and a separate evaluation of the warning heuristics. See [security and privacy](../SECURITY.md) for the current implementation.

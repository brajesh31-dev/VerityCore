# Security and privacy

VerityCore demonstrates exam workflows with sample data. The sign-in forms simulate authentication and store a role and profile record in browser local storage. Registration and password reset simulate submission. Exam questions and scoring inputs ship with the client. Warning, review, lock, and leaderboard services use in-memory state. Although the browser displays a lock, there is no server-side enforcement.

The webcam component requests browser permission and analyzes frames in the page with face-api.js. No camera upload endpoint is present. The screen monitor observes tab visibility, window focus and pointer events. Camera and focus warnings can be triggered by ordinary browser usage and are unsuitable as evidence for disciplinary decisions.

Use fictitious participant details. Clear site data to remove the locally stored demo profile. Avoid sending webcam frames, credentials, or personal data in reports.

For a security report, contact the maintainer through a private channel linked from the [GitHub profile](https://github.com/brajesh31-dev). Include the affected revision, browser, and a description of impact with redacted evidence.

# Deployment and distribution

The standard production workflow is `npm ci`, `npm run build`, and `npm start`. The checkout includes dynamic exam and results routes as well as root-relative requests to `/models`. Before deploying the application on GitHub Pages, verify a static export with the intended route IDs and test direct navigation and asset paths under `/VerityCore/`.

The included Pages workflow uploads `site/` as the project presentation. Choose GitHub Actions as the Pages source in repository settings. Dispatch **Deploy project presentation** on `main` and verify the deployed URL, its canonical link, and `sitemap.xml`. A project-level `robots.txt` does not control crawlers for the account hostname because crawlers request it at the origin root.

To register the presentation with a search engine, verify control of the exact Pages URL or the corresponding host using the mechanism supplied by the engine. Submit the project sitemap after publication and inspect the canonical URL. Each engine reports indexing independently.

| Gate | Evidence to capture |
| --- | --- |
| Build | Clean dependency install, production build, and exact revision |
| Browser smoke test | Exam navigation, score display, camera permissions, and model requests |
| Publication | Applicable license and model redistribution evidence |
| Release | Verified tag SHA and checksums for custom artifacts |
| CDN | HTTP status, media type, and SHA-256 match to the tagged asset |

```mermaid
flowchart LR
  Build[Production build] --> Browser[Browser verification]
  Browser --> Release[Tagged release]
  Release --> CDN[Verify pinned CDN bytes]
```

The proposed first release is `v1.0.0`. Verify the tag before publishing release notes. Corrections to published artifacts belong in a new patch release. GitHub generates source ZIP and tar archives for a tag.

Candidate jsDelivr path for the banner, pending a public release:

```text
https://cdn.jsdelivr.net/gh/brajesh31-dev/VerityCore@v1.0.0/docs/assets/banner.svg
```

Compare each CDN response with the tagged file. Pin the version in examples and retain local assets when a consumer needs an offline fallback. The CDN delivers individual files and cannot run the Next.js application. [jsDelivr GitHub documentation](https://www.jsdelivr.com/?docs=gh)

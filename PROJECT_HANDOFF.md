# VerityCore maintenance handoff

## What is in the workspace

The starting point was a source snapshot with sample exam routes, browser camera and focus monitoring, local demo authentication, rankings and lock review. The update retains the stack and adds VerityCore branding, route and build corrections, a presentation, documentation and workflows. The original workspace was archived with SHA-256 checksums before changes.

## Reproduce the local checks

1. Use Node.js 22 and run `npm ci`.
2. Run `npm run lint` and `npm run build`.
3. Start the production runtime with `npm start`.
4. Verify the home page at desktop, tablet and phone widths.
5. Test camera permission on `/exam/1`, inspect model responses, and submit an answer to verify the results route.
6. Run `npm audit --omit=dev` and compare the advisories with the installed versions before deciding whether the revision is ready.

## Operate the workflows

| Workflow | Trigger | Output |
| --- | --- | --- |
| CI | Push to main, pull request, manual | Install, lint, build and runtime audit |
| Deploy project presentation | Push to main, manual | Static Pages artifact from `site/` |
| Refresh README status | 09:00 and 21:00 IST, manual | Meaningful changes to the marked README block |
| Release | Manual with an existing tag | Source archives and checksummed presentation artifact |
| Check release CDN assets | Published release, manual | Byte comparison for the pinned banner |

After a release created with the workflow token, run the CDN workflow manually if no release-triggered run appears. Review the same tag SHA used by release verification. Action results can appear in the README only after an authenticated remote run.

## Open publication items

See [NOTICE.md](NOTICE.md) for the original upstream revision, corresponding attribution and required rights evidence. The target repository's public view showed no published history during preparation. The connected GitHub session reported an account suspension. The separate Git CLI successfully completed a dry-run push, which checked access without publishing files. The upstream application license still requires confirmation before a public push.

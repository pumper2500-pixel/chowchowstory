# Farm releases

For each release that changes Farm gameplay, assets, or UI, increment the latest published Farm version once. Use `Farm-v<number>-<short-kebab-case-description>` as the release commit title and the exact `VERSION` in `public/farm/sw.js`. For example, after `Farm-v218-smoother-motion`, the next release starts with `Farm-v219-`. Keep the service worker version aligned with the Git log so production files can be traced to their release.

## Farm preview before push

Before every push, show the user screenshots captured from the updated game and wait for their approval.

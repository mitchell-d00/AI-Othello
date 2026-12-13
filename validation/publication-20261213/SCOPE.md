# Publication follow-up · 13 December 2026

Source replay: 7/7 native groups, 96/96 browser assertions, 4/4 touch checks.
The source build comparison passed. Tests used local HTTP, then disabled
networking for gameplay. No physical iPad/Safari execution is claimed.

The public-HTTPS test browser rejected the certificate; its exact stop is
retained without bypass. Public downloads used normal certificate validation.

The initial main deployment timed out while syncing files. One retry failed
with “Deployment failed, try again later.” Both complete failed-job logs are
retained. The public root still returns the old 18,612-byte HTML with SHA-256
37f88f6aabb45b2569ac5e3d424490af59e7150212fb5df73347c747895f2a1e.
The tested modernized HTML is 50,264 bytes with SHA-256
fa6a49b8b8b0aa4d8ebb15464c1b9b7b816c29afeb875106e0b98467802de4d5.
A fresh version-query request returned the same old bytes.

Hosting is unresolved at this checkpoint; the modernized app is not claimed
as live. README's existing play address remains, with an explicit notice and
a pinned HTML download. Checkers' separate new site is verified live.

Reproduce the rule/build and browser checks with validation/README.md and
tools/browser_check.py, then tools/touch_check.py. Live byte readback and
local execution are distinct observations.

## Direct-static publication candidate

Both Pages sources were rechecked as main at / (root). A `.nojekyll` marker
requests serving the generated static HTML without Jekyll processing. This
is a bounded publication change, not proof of the previous failure's cause.
Hosted artifact download was unavailable (storage returned Forbidden), so
its contents could not be inspected. Public byte comparison must establish
whether the new deployment serves the merged application.

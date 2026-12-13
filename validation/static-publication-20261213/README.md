# Verified static publication · 13 December 2026

After adding `.nojekyll`, the public root returned exactly the tested HTML
bytes from merged main. Both source settings were verified as main at /.
The readback pins its published main and SHA-256 separately from later
documentation commits. Earlier failed deployments and the temporary empty
Checkers response are historical records, not erased or promoted to passes.

This establishes the observed publication. It does not isolate Jekyll as
the cause of previous failures: no controlled comparison of the publisher
was performed. Application rule, browser and touch tests are separate
retained checks; there was no direct public-HTTPS browser execution because
the test browser rejected its certificate. Validated HTTPS downloads were
compared byte for byte with the locally tested single-file application.

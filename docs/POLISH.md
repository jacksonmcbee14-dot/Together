# Together — polish release

The product goal is a quiet daily home, not another social feed. Navigation is stable across all 25 editions: **Today · Dates · + · Our Life · Us**. The signature themed dashboard lives under Us; Today uses the selected edition's own artwork, palette and typography. The gallery can preview the actual app, not just a thumbnail. Existing theme IDs and stored preferences are unchanged.

## Included
- Quick entry to groceries, chores, weekly calendar, notes and shared rituals.
- A rolling seven-day calendar and guided weekly reset using the existing plans, chores, meals and scripture data.
- Voluntary check-ins stored as explicitly shared notes (not relationship scores).
- No warmth decay or effort-based reduction; existing hearts remain unchanged.
- More date filters, stronger duplicate-submit handling, recent grocery shortcuts and recurring ritual presets.
- Invite links, public theme selector, reset-password flow, loading retry, scroll restoration and offline status.
- Public app-shell caching with network-first navigation; private API data is not cached by the service worker.
- Lazy-loaded secondary screens and fewer duplicated initial profile queries.
- A build and invariants check for the 25 theme configurations and their artwork paths.

## Follow-up verification
The authenticated experience needs two test accounts (or a couple who consent to testing) for end-to-end synchronization, simultaneous taps, password-reset email delivery, and iPhone installation checks. Original collection-board artwork is low-resolution; this release preserves it rather than inventing new photos. Future high-resolution art must preserve the original compositions, with both people facing away (faces only in pixel editions), blonde Kaylee and brown-haired Jackson, including the vintage car-trunk composition.

Offline mutation queuing, native iOS widgets and a privacy-preserving sealed time capsule are not implemented in this release. A future release should use authenticated, idempotent backend mutation handling and a dedicated time-capsule data model rather than pretending a hidden UI provides privacy.

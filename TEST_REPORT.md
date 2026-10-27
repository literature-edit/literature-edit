# Literature Edit — fixes verified, 27 October 2026

The application defects from the audit have been corrected. All **89 automated tests pass**. Contact inquiries and newsletter subscriptions now persist in MongoDB and are available in admin; outbound email notifications and campaigns require a mail provider and are not configured.

## Final verification

| Check | Result |
| --- | --- |
| Unit/API tests | **48 passed**, 0 failed |
| Production browser tests | **41 passed**, 0 failed, 0 skipped |
| Production build | Passed |
| TypeScript | Passed |
| ESLint | Passed, no errors or warnings |
| Real Cloudinary integration | Upload and public image optimization passed; temporary image deleted |
| Mobile admin visual check | Editor, Hero Title and Sign Out accessible at 390×844 |

The final browser suite ran against a production build in approximately 3 minutes 13 seconds. It used Chromium and an isolated local MongoDB with a temporary test account. Existing database content was not changed by testing. The normal production build was regenerated afterward using the project's configured environment.

The earlier audit had 12 failing tests and 61 lint findings. Regression assertions remain active; fixes did not disable failing checks or suppress lint rules.

## Corrections

| Previous defect | Correction and evidence |
| --- | --- |
| Admin saves stayed stale publicly | Saves invalidate public rendered output through `revalidatePath('/', 'layout')`. The production page displays the saved title without rebuilding. Shared-footer edits publish across pages. |
| Contact form simulated success | `/api/contact` validates and stores inquiries before acknowledging receipt. The form shows truthful “Message received” feedback; failure preserves the entered message. An integration test confirms the record appears in the authenticated admin inbox. |
| Newsletter buttons did nothing | A shared client form posts to `/api/newsletter`. Normalized addresses are stored using a unique email index and idempotent upserts. Repeated signups create one record, visible in admin. |
| Mobile admin editor was below the screen | A collapsible page list and a flexible, independently scrolling editor keep page selection, editing and sign-out reachable. Browser navigation and a visual screenshot confirm the layout. |
| Uploaded images failed publicly | Cloudinary URLs are permitted by the Next.js image configuration. Real upload plus image-optimizer requests now both return 200. |
| Page saves accepted invalid content | The API checks supported slugs, allowed fields, text types and lengths, nested card schemas, array contents and safe links/image locations. Invalid updates return 400 before writing. |
| Uploads accepted arbitrary file data | The endpoint checks file presence, a 5 MB limit, allowed MIME types and matching image signatures before contacting Cloudinary. SVG and unsupported formats are rejected. |
| Sessions without expiry were accepted | Verification requires a signed HS256 header, a user identity and a finite future expiry, including rejection at the exact expiry time. Signature comparison uses constant-time comparison; no fallback secret remains. |
| Seeding inserted Home twice | Bootstrap uses a unique slug index and `$setOnInsert` upserts for the existing page list. No separate Home insert remains, and existing content is preserved. |
| Footer settings had no public effect | The server-rendered shared footer reads Home's saved branding values. Tests verify changes on other routes. |
| Content had no editing controls | Added editors for highlights, closing copy, studio eyebrow, desk cards, About approach points/audience cards, and complete offer/approach cards including image/link fields. Added author-avatar upload targeting. Tests verify persistence. |
| Unlabelled fields and weak error handling | Associated editor/login labels with controls; added explicit loading/error feedback, retriable form failures and logout response checking. |
| Hard-coded credentials and tracked secrets | Removed the fallback session secret and fixed bootstrap password. The onboarding utility reads environment variables. `.env.local` remains locally available but is removed from Git tracking; `.env.example` documents required settings. New bootstrap passwords use salted scrypt, with compatible login migration for existing SHA-256 hashes. |

## Scope and evidence

The browser suite covers all 17 public pages, local image requests and links, mobile navigation, the custom 404, sitemap/robots, anonymous and forged-session rejection, login/logout, all 17 editor entries, database persistence, immediate public publishing, Home/About editing, shared footer updates, upload field targeting/error recovery, real form persistence and retry behavior, subscriber deduplication, and protection of inquiry/subscriber details.

- [Browser HTML report](playwright-report/index.html)
- [Machine-readable browser results](test-results/e2e.json)
- [Mobile admin screenshot](test-results/mobile-admin-fixed.png)
- [Test instructions](tests/README.md)

The existing `app/layout.tsx` work was preserved. Verification artifacts are ignored by Git.

## Configuration still required outside these code fixes

- **Outbound email:** Submissions are received and stored, not automatically emailed. Admin can review inquiries under **Inquiries & subscribers** and reply through the email link. Configure a mail provider before expecting notifications, automated newsletter campaigns or delivery tracking.
- **Credential rotation:** Previously committed credentials can remain in repository history. Rotate exposed provider/database/admin credentials and update local/deployed environment values. Removing secrets from current source does not revoke them or rewrite history. Existing account passwords are intentionally preserved.

This verification does not cover Firefox/WebKit, load testing, a complete accessibility audit, every animation visually, all possible field combinations or a deployed host. Provider-mocked tests are labelled; real Cloudinary verification ran separately within the final suite. No real inquiry email or external mailing-list subscription was sent.

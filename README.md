# Literature Edit

Next.js 16 App Router site with MongoDB-managed public content, a protected admin editor, Cloudinary image uploads, contact inquiries and newsletter signup.

## Local setup

```sh
pnpm install
cp .env.example .env.local
pnpm dev
```

Set `MONGODB_URI`, a randomly generated `JWT_SECRET` (at least 16 characters; 32 random bytes recommended), and the three Cloudinary variables in `.env.local`. For example, generate a signing secret with `openssl rand -hex 32`. Environment files are ignored by Git.

For a new database, set `ADMIN_USERNAME` and a unique `ADMIN_PASSWORD` of at least 12 characters, then sign in at `/admin/login`. Initial content is seeded using unique-slug upserts; existing content and account passwords are preserved. Remove the bootstrap variables after setup. Existing SHA-256 password hashes are upgraded to salted scrypt on successful login.

Admin page saves invalidate public page output, including dependent lists, metadata and the shared footer. Refresh an already-open public tab to see changes. Uploads accept PNG, JPEG, GIF and WebP files up to 5 MB; the public image optimizer permits Cloudinary URLs.

## Inquiries and subscriptions

The contact form stores inquiries in MongoDB's `inquiries` collection. Newsletter signup stores normalized, deduplicated email addresses in `subscribers`. The admin **Inquiries & subscribers** view shows the latest 100 records from each collection. Success messages appear only after storage succeeds; failures keep form input available for retry.

These flows receive and store submissions. Automatic email notifications, newsletter campaigns and outbound delivery are not configured; connect a mail provider before expecting automatic emails. The admin can review an inquiry and use its email link to reply manually.

## Verification

```sh
pnpm test
pnpm lint
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

See [tests/README.md](tests/README.md) for database isolation, prerequisites, optional real Cloudinary verification and report viewing. See [TEST_REPORT.md](TEST_REPORT.md) for the latest findings.

## Existing credentials

Previously committed environment values and the old onboarding/bootstrap credentials may remain in Git history. Rotate those credentials with their providers and update local/deployed environment variables. This change removes secrets from current source and stops tracking `.env.local`; it does not rewrite repository history or change provider credentials automatically.

The onboarding utility now reads environment variables:

```sh
node --env-file=.env.local cloudinary_onboarding.mjs
```

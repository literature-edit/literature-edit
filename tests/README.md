# Project verification

Use the repository's pnpm lockfile:

```sh
pnpm install
pnpm exec playwright install chromium
pnpm test
pnpm run typecheck
pnpm run lint
pnpm run test:e2e
```

The unit/API suite uses mocked MongoDB, cookies and Cloudinary. Browser tests use a production Next.js build and a fresh local MongoDB instance, with a temporary test account. They do not change the database in `.env.local`.

Browser tests require Node.js 22.18+ (native TypeScript imports), `mongod` on PATH, and free local ports 27119 and 3100. The runner verifies the temporary database directory before writing, and shuts down the server/database and removes temporary database files afterward. Run tests without another build or development server using this checkout. The test build replaces `.next`; run `pnpm build` afterward to rebuild with your normal environment.

Cloudinary upload interactions are mocked by default. To verify a real provider upload and public image optimization:

```sh
TEST_REAL_CLOUDINARY=1 pnpm run test:e2e
```

That test reads Cloudinary credentials from `.env.local`, creates one tiny image, and deletes it in a `finally` block. Browser tests cover both intercepted error paths and real persistence to the temporary local database. They do not send outbound email or subscribe addresses to any external mailing service.

Browser failures retain screenshots, traces, JSON results in `test-results/`, and an HTML report in `playwright-report/`. View the report with `pnpm exec playwright show-report`. These generated directories are ignored by Git.

The regression assertions cover previously failing features and must remain active. See [the verification report](../TEST_REPORT.md) for results and coverage limits.

# TeleMed

Requires Node 26. The browser tests use Microsoft Edge (set `BROWSER_CHANNEL` to use another).

```sh
npm ci
ADMIN_EMAIL=admin@example.test ADMIN_PASSWORD=<10+ chars> npm start   # http://127.0.0.1:3000
npm run typecheck
npm run test:coverage
npm run test:ui
npm run validate:mcp
npm run workflow -- docs/sprints/sprint-01-contract.md --evaluate-only   # uses your Claude account
```

PowerShell: set `$env:ADMIN_EMAIL` and `$env:ADMIN_PASSWORD`, then `npm start`. Set `TOKEN_SECRET` to keep sessions valid across restarts. Use synthetic data only.

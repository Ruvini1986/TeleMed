# Architecture Summary

Describes commit `36319c7` (`src/` unchanged since). Not reviewed against official criteria.

## Stack
TypeScript on Node 26 with no runtime dependencies; SQLite (`node:sqlite`); static HTML and JavaScript UI.

## Layers
```
public/ ──HTTP──> api ──> application ──> domain
                             ^ port: Repository, Security
                       infrastructure        (wired in app.ts)
```
| Layer | Contents |
|---|---|
| `domain` | Lifecycle, slots, money, validation; pure functions |
| `application` | Use cases, role and ownership checks, ports |
| `infrastructure` | SQLite repository, migrations, password hashing, tokens, logger |
| `api` | Routes, authentication at the boundary, error mapping, request logs |

`tests/architecture/layers.test.ts` checks the import rules and that SQL stays out of the other three layers.

## Key decisions
| Decision | Reason |
|---|---|
| `slot_reservations` primary key on doctor and slot | The database, not application timing, prevents double booking |
| Appointment state as append-only events | NFR-02; current state is the latest version |
| Triggers plus `recursive_triggers` | History cannot be updated, deleted or replaced |
| Checksummed migrations | NFR-05 |
| Money as integer minor units | NFR-01 |
| Other users' appointments return 404 | Does not reveal that they exist |
| Signed one-hour tokens, `scrypt` passwords | No dependency needed |

## Limits
Single process; synchronous database and hashing calls; in-memory login throttle; no HTTPS or deployment design. Security findings are listed in `docs/evidence/evidence-index.md`.

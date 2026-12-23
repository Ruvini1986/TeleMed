# Plugin load test (2026-12-24)

Method: an Agent SDK script (kept outside the repository) loaded a scratch clone of `36319c7` with `plugins: [{type: 'local'}]` and `settingSources: []`, and read the session's init message.

| Layout | Agents | Skills | Commands |
|---|---:|---:|---:|
| Root `plugin.json` only | 0 | 0 | 0 |
| With `.claude-plugin/plugin.json` | 2 | 2 | 2 |

The CLI lists the two skills among slash commands too. In the second layout a `Write` of a password log was blocked by the PHI hook loaded from the plugin ("This hook comes from the telemed@inline plugin"); the file was not created. The slot-atomicity hook was not fired through the plugin.

Reference: https://code.claude.com/docs/en/plugins-reference puts the manifest at `.claude-plugin/plugin.json`. The root `plugin.json` is kept because the provisional requirements ask for it; a test keeps the two identical.

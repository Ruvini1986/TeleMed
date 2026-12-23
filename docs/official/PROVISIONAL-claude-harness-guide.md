# Provisional Claude Code Harness Guide

> **PROVISIONAL — NOT AN OFFICIAL DOCUMENT.** Compiled on 2026-12-24 from the supervisor's summary of the capstone guide and the existing project files. The official source is unavailable. Verify everything before relying on it.

## Installation
Install the Harness **only from the official course installation source**. That source is unavailable, so no installation commands are given here and no course Harness is installed.

## Expected components
| Component | Project location |
|---|---|
| Agents | `.claude/agents/` |
| Skills | `.claude/skills/` |
| Commands | `.claude/commands/` |
| Hooks | `.claude/settings.json`, `scripts/hooks/` |
| Plugin manifest | `plugin.json` and `.claude-plugin/plugin.json` (the second is the one Claude Code loads) |
| Agent SDK workflow | `scripts/agent-workflow.ts` |
| Playwright MCP | `.mcp.json` |
| Sprint contracts and evidence | `docs/sprints/`, `docs/evidence/` |

These locations are project choices, not official requirements.

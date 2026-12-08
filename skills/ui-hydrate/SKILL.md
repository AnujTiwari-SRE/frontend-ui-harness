---
name: ui-hydrate
description: Two-stage context hydration — scope any UI task to the exact 2-4 files, primitives and tokens before building. Use BEFORE ui-builder on EVERY UI task, in any CLI agent (Claude Code, Codex, OpenCode).
---

# UI Hydrate (run first, every time)

Cheap models degrade when the whole repo is in context. Hydration is the fix: a fast, read-only scoping pass whose output — and only that output — feeds the build pass.

## Steps
1. List file names (tree/glob). Do NOT read file bodies yet.
2. Grep for the task's nouns: component names, route paths, copy strings.
3. Read only: tokens.css (names), components-manifest.md, the ONE nearest Golden component, and the candidate target files.
4. Emit the Context Packet (<= 25 lines): Modify (2-4 files with reasons) · Reuse (primitives + import paths) · Tokens · States · Do NOT touch · Risks.
5. Hand the packet + ONLY the named files to ui-builder. If the builder asks for another file, re-run hydration for that file — never "just read the whole src/".

## Rules
- Read-only. Hydration never edits.
- 2-4 files is a hard default; exceeding it needs a one-line justification in the packet.
- In Claude Code, delegate this to the `context-hydrator` subagent (.claude/agents/) so the main context stays clean.

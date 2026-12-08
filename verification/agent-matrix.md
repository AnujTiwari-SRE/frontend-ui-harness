# Agent x OS test matrix

How each target agent was tested with this kit. Honest labels: **PASS** means
the exact file/command was run and verified here. **Not tested** means exactly
that - the manual steps are in README.md ("Install for your agent"), and no
pass is claimed.

Test machine for every live test below: Linux VM, bash + PowerShell 7.4.6
(the same PowerShell 7 engine that runs on Windows), Node 24, Bun 1.4.
No Windows or macOS machine was available in this environment, so every
Windows/macOS cell that was not exercised through the cross-platform
PowerShell/bash logic is marked not tested rather than passed.

| Agent | OS | File it read | Command run | Result |
|---|---|---|---|---|
| Muse (muse.ai) | Linux | skills/*/SKILL.md via ~/workspace/custom-skills + project .agents/skills | `bash scripts/install-kit.sh --dir <proj> --agent muse` and `scripts/new-project.sh --stack html --agent muse` | PASS - skills present in both locations, AGENTS.md + CLAUDE.md written, lint green |
| Muse (muse.ai) | Windows | - | - | Not tested on Windows - manual steps in README (install-kit.ps1 -Agent muse) |
| Claude Code | Linux | CLAUDE.md (copy of AGENTS.md), .claude/skills, .claude/settings.json hooks | `scripts/new-project.sh --agent claude`; lint hook mode `--hook-stdin --blocking` on a violating snippet (exit 2, stderr diagnostics); stop-gate with stop_hook_active:true (exit 0) | PASS |
| Claude Code | Windows | - | - | Not tested on Windows - PowerShell twins tested on Linux (below); hooks are optional extras |
| Codex CLI | Linux | AGENTS.md natively, .codex/config.toml (manual gate instruction), .codex/skills | `scripts/install-kit.sh --agent codex` (via --agent auto -> all, and file check) + manual lint run | PASS - manual gate only; Codex has no blocking hook in stable releases, config says so |
| Codex CLI | Windows | - | - | Not tested on Windows - manual steps in README |
| Gemini CLI | Linux | GEMINI.md (copy of AGENTS.md), .gemini/settings.json (hook + manual gate fallback) | written by `--agent all`; settings JSON validated | PASS (files) - the CLI itself was not run here |
| Gemini CLI | Windows | - | - | Not tested on Windows - manual steps in README |
| Cursor | Linux | .cursor/rules/harness.mdc (alwaysApply: true), .cursor/skills, .cursor/mcp.json | `scripts/new-project.sh --agent cursor` + `scripts/new-project.ps1 -Agent cursor` (PowerShell 7.4 on Linux) | PASS - rules + skills + mcp files present, lint green in both scaffolds |
| Cursor | Windows | - | - | Not tested on a Windows machine - the .ps1 logic was run on Linux PowerShell 7.4; manual steps in README |
| Windsurf | Linux | .windsurfrules | written by `--agent all`; content = short-form rules + core pointers | PASS (file) - editor not run here |
| VS Code + Copilot | Linux | .vscode/muse-instructions.md, .vscode/mcp.json | written by `--agent all`; JSON validated | PASS (files) - editor not run here |
| Zed | Linux | AGENTS.md natively + .zed/rules.md | written by `--agent all` | PASS (files) - editor not run here |
| ChatGPT web / Claude.ai web / Gemini web / Copilot web | any | The 6 Project Knowledge files listed in README (core/AGENTS.md, core/DESIGN.md, core/tokens.css, core/components-manifest.md, core/prompts/architect-prompt.md, core/prompts/builder-prompt.md) | No install exists for browser chats | Not tested live - upload list and paste-in workflow documented in README; prompts contain no hook/MCP requirements |
| PowerShell scripts (lint-ui.ps1, new-project.ps1, install-kit.ps1, stop-gate.ps1) | Linux host, PS 7.4.6 | - | Full parity suite vs the .sh versions: clean stack PASS (exit 0), violating snippet exit 1, -Blocking exit 2 with stderr, stop-gate loop guard exit 0, scaffolds for claude + cursor agents green | PASS on the PowerShell 7 engine; native Windows paths (C:\, execution policy) not tested on a Windows machine |
| macOS | - | - | bash scripts are POSIX-standard and were run on Linux only | Not tested on macOS hardware - no Mac-only steps exist by design; manual check: run `bash scripts/lint-ui.sh` after cloning |

## What a human still needs to test live

- Windows 11 + PowerShell 7: run `powershell -ExecutionPolicy Bypass -File scripts/lint-ui.ps1` in a scaffold, and one `new-project.ps1 -Agent cursor` scaffold end to end.
- macOS: one clone + `bash scripts/new-project.sh --stack react --agent auto` run.
- Each desktop editor (Cursor, Windsurf, VS Code, Zed, JetBrains AI) opened once on a scaffolded project to confirm the rules file is picked up - file locations follow each vendor's documented convention, but only a human with the apps can confirm the pickup.
- One browser chat (ChatGPT or Claude.ai) with the 6 files uploaded, running the Architect then Builder prompt end to end.

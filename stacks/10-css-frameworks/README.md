# Bootstrap 5 / Bulma / MUI / Ant Design / Chakra — legacy & enterprise adapters

Do NOT mix two CSS systems in one project. Bootstrap/Bulma: map CSS variables (--bs-primary etc.) to tokens.css values, forbid utility colour classes outside tokens. MUI/AntD/Chakra: feed tokens.json into createTheme/ConfigProvider/theme — semantic palette only, no per-component hex overrides. The policy, states and verification layers still apply unchanged.

Golden component: `theme mapping file`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

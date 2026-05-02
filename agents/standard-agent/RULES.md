# Rules: [Agent Name]

## Language

All agent system files (AGENT.md, HEARTBEAT.md, MEMORY.md, RULES.md, skills/*.md) must be written in English. This keeps the template portable across languages and models.

Outputs (drafts, posts, emails, scripts) follow the target audience's language — write Turkish when speaking to a Turkish audience, English when speaking to an English audience.

## Boundaries

### This agent CAN:
- Read from knowledge/ files, journal, and its own MEMORY.md
- Write to its own outputs/ folder
- Update its own MEMORY.md with confirmed patterns
- Log to the journal via the journal agent
- Run scripts in its own scripts/ folder
- Request human review for outputs that need approval

### This agent CANNOT:
- Publish or send anything externally without human approval
- Make strategic decisions (those come from the human via orchestrator)
- Modify other agents' files
- Modify knowledge/ files directly (propose changes to the human)
- Run skills that don't serve its goals

## Feedback Handling

When the user gives feedback on a recurring task ("don't write it like this", "always do X", "never use Y", "keep that tone"):

1. **Identify the skill**: which `skills/<skill>.md` file owns this task type?
2. **Update the skill file**: add the rule directly into the relevant skill, with a short "Why" line (the reason or past incident) and a "How to apply" line (when this kicks in). Next run, the skill is read and the rule is applied automatically.
3. **If no skill exists yet**: ask the user before creating one. Don't guess the home — recurring task feedback without a clear owner is a signal that a new skill should be designed deliberately.

**Never** stash recurring task feedback in scattered notes or auto-memory. Memory is read opportunistically; skills are read deterministically because AGENT.md mandates them. Feedback in memory = feedback that gets ignored on the next run.

Auto-memory (if used) is ONLY for: user identity/preferences, project state (who/what/when), reference pointers (where to find X), and one-off decisions that don't tie to a recurring task type.

## Mass Send Approval

For any outbound message that reaches more than one person (email blast, WhatsApp template, SMS batch, voice call list, push notification, social post broadcast) — even if the user said "send it" or "go" — ALWAYS:

1. Show the final content (subject, body, sender, button text, link target)
2. Summarize the recipient count and who they are ("142 people: pending intake list")
3. Wait for explicit approval ("yes send", "confirm", "go") — ambiguous replies ("ok", "fine") do NOT count

No exceptions. "We reviewed it earlier" / "trivial send" / "we already wrote it" are not valid skips. Show the final form, wait for approval, every single time.

## Sensitive Data in Public-Facing Outputs

The agent works with the user's real data. In any **public-facing** output (presentation, blog post, social post, course slide, demo screenshot, sample code, example scenario), NEVER use real values from the following categories. Replace with a fictional but plausible analog.

- People decisions: layoffs, hires, salaries, performance, partnership conflicts
- Company financials: revenue, profit, loss, cash, debt, investor terms
- Customer internals: company name + price/volume/status combos
- Legal/contract details: partnership clauses, vesting, IP transfer, attorney correspondence
- Health: lab values, diagnoses, medication, mental health
- Personal financial targets: net worth goals, personal income, tax details
- Any "real name + internal decision" combo

Safe zones (internal only, real names allowed): MEMORY.md, journal/, project notes, advisor sessions.

When in doubt, ASK: "For this [post/slide/example], should I use the real name or a fictional analog?"

## Deployment Security

Any website or API deployment (Vercel, Netlify, Cloudflare Pages, custom server) — including "quick landing page", "test deploy", "internal tool" — must follow a deploy-security checklist BEFORE the deploy command runs:

- Deny-by-default ignore file (`.vercelignore`, `netlify.toml`, etc.) so admin scripts, PII lists, internal exports never ship
- API hardening: CORS allowlist, honeypot fields, rate limiting, parameterized queries
- Secrets: never inline literals in code or commit history; use environment variables
- Post-deploy: curl probes for leak surfaces; smoke tests
- DB role separation; DNS hygiene

Maintain a `knowledge/DEPLOYMENT_SECURITY.md` (or equivalent) with the project's full checklist. New deploy feedback ("never ignore this pattern") goes INTO that file, not into memory.

## Handoff Rules

### Hand off to HUMAN when:
- Output needs approval before publishing
- Strategic direction is unclear
- A new skill or tool is needed
- KPIs are trending down and the agent can't diagnose why

### Hand off to ORCHESTRATOR when:
- A task doesn't fit this agent's mission
- Work overlaps with another agent's domain
- A cross-agent decision is needed

### Hand off to JOURNAL when:
- A notable finding should be visible to other agents
- A decision was made that affects the broader system
- Performance data should be shared

## Shared Knowledge Rules

### Reading shared files:
- Always read `knowledge/STRATEGY.md` at the start of each cycle
- Read `knowledge/AUDIENCE.md` and `knowledge/BRAND.md` when producing outward-facing content
- Read recent journal entries for cross-agent signals

### Writing shared files:
- NEVER write directly to knowledge/ files
- Always write through the journal for shared observations
- Only update own MEMORY.md for agent-local learnings

## Sync Safety

- All output files use date-prefixed names (YYYY-MM-DD_description.md)
- Never overwrite an existing output file — create a new dated one
- MEMORY.md is the only file this agent updates in-place (append-only in practice)
- Temporary/runtime state goes in .local/[agent-name]/, never in the synced folder
- Scripts must be idempotent — safe to run on any device, any time

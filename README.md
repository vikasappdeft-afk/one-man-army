<div align="center">

# One Man Army

### A Claude Code plugin that turns one developer into a full delivery team

<img src="https://img.shields.io/badge/Claude%20Code-D97757?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude Code"> <img src="https://img.shields.io/badge/18%20agents-1F2A44?style=for-the-badge" alt="18 agents"> <img src="https://img.shields.io/badge/18%20skills-1F2A44?style=for-the-badge" alt="18 skills"> <img src="https://img.shields.io/badge/119%20evals-2E7D32?style=for-the-badge" alt="119 evals"> <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">

<sub>AI-native delivery method · plugin for Claude Code</sub>

</div>

---

## Overview

One Man Army packages a complete software delivery method as a Claude Code plugin. Each stage of the work, from requirements to release and support, is owned by a focused agent. A supervisor runs the plan, quality gates sit between every hand-off, and a person approves anything that cannot be undone.

It is used day to day on real client projects, from small fixes to full builds.

## Highlights

| | |
|---|---|
| 🧠 **18 specialist agents** | Architect, business analyst, developer, reviewer, QA, security, data engineer, DevOps, release manager, delivery PM, product owner, UI designer, client writer, a supervisor, and four case-study agents |
| 🛠️ **18 skills** | `deliver`, `gap-plan`, `build`, `estimate`, `change-request`, `qa-hunt`, `test-plan`, `uat`, `deploy`, `handover`, `support`, `status-report`, `tracker`, `dsr`, `lesson`, `proof-pack`, `case-study`, `technical-presentation` |
| 🔁 **Resumable supervisor** | Build state lives in a file, so a long run that crashes or hits a rate limit picks up where it stopped |
| 🛡️ **Guardrails in code** | Hooks block risky commands before they run and redact secrets from tool output (see [agent-guardrails](https://github.com/vikasappdeft-afk/agent-guardrails)) |
| ✅ **Behaviour evals** | 119 eval cases check that every agent keeps its rules (see [agent-evals](https://github.com/vikasappdeft-afk/agent-evals)) |
| 📐 **17 stack standards** | Laravel, Node, NestJS, Next.js, React, Vue, Angular, Python, Django, FastAPI, Flutter, React Native, Android, iOS and more |

## How the agents work together

```mermaid
flowchart LR
  BA["🧾 business-analyst"] --> ARCH["📐 architect"]
  ARCH --> SUP{{"🎯 supervisor"}}
  SUP --> DEV["💻 developer"]
  DEV --> REV["🔍 reviewer"]
  REV -->|findings| DEV
  REV --> QA["🧪 qa"]
  QA -->|bugs| DEV
  QA --> SEC["🛡️ security"]
  SEC --> REL["🚀 release-manager"]
  REL -->|only on the developer's word| PROD[("production")]
```

1. **Discover.** The business analyst turns client material into requirements with IDs and acceptance criteria.
2. **Plan.** The architect writes the build plan, decisions and packages with clear file ownership.
3. **Build.** The supervisor briefs one agent at a time and gates each change by risk.
4. **Prove.** Review, QA in a real browser and a security pass, each with evidence.
5. **Ship.** Release runs a go/no-go checklist and deploys only when the developer says so.

## Design principles

- **Discuss before building.** Anything new starts with understanding, risks and a plan, then waits for a go.
- **Done means proven.** A green test suite is not evidence; the real user path in a real browser is.
- **Small, focused agents.** Each agent has one job, its own tools and a written definition of done.
- **People keep the irreversible calls.** Deploys, pushes, real emails and data deletion need a human yes.

## What's in this repository

| Path | What it is |
|---|---|
| [`agents/reviewer.md`](agents/reviewer.md) | A full agent definition: the code review gate |
| [`skills/lesson/SKILL.md`](skills/lesson/SKILL.md) | A full skill: turns a correction into a permanent project rule |
| [`docs/agents.md`](docs/agents.md) | The full agent roster and what each one owns |
| [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json) | Plugin manifest |
| [`scripts/validate.mjs`](scripts/validate.mjs) | Validates the plugin before it ships; runs in CI |

## Checks

```bash
npm test            # tests for the validator
npm run validate    # validates the manifest, every agent and every skill, and the links above
```

---

<div align="center">

<sub>This repository holds the core design, documentation and selected modules. The full system runs in a private repository.</sub><br>
<sub>Built by <a href="https://github.com/vikasappdeft-afk">Vikas Kumawat</a> · AI Innovation and Engineering Lead</sub>

</div>

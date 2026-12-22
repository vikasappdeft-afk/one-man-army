# Agent roster

| Agent | Owns |
|---|---|
| `business-analyst` | Requirements catalogue with IDs, acceptance criteria, assumptions and questions |
| `architect` | Build plan, ADRs, contracts, packages with file ownership, definition of done |
| `supervisor` | Runs the build plan to done, one agent at a time, gating each change by risk |
| `developer` | Implements a briefed package in the style of the codebase, reproduces bugs first |
| `reviewer` | Read-only review gate: correctness, regressions, data safety, over-engineering |
| `qa` | Risk-based test design, real-browser and device testing, GO / NO-GO with evidence |
| `security` | Threat models and audits against OWASP ASVS, Top 10, API and LLM Top 10 |
| `data-engineer` | Schemas, lock-safe migrations, indexes, imports, backups and restore drills |
| `devops` | Server hardening, monitoring, backups, incident response and postmortems |
| `release-manager` | Go / no-go checklist, deploy on the developer's word, verify live, roll back fast |
| `delivery-pm` | Bug loop, RAID log, weekly status, scope defence and billing |
| `product-owner` | Acts as a real user in every role and writes the gap analysis |
| `ui-designer` | Builds and reviews interfaces against the design system |
| `client-writer` | Client-facing updates, release notes and handover documents |
| `case-study-*` | Four agents that curate screens, write copy, build and verify a case study |

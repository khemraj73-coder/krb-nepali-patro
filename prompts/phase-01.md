# Phase 01 — Core library

Objective: implement standard-library BS/AD engine, shared JSON schema, source-backed data, validation and CLI.

Tasks: explicit Gregorian year anchors + 12 month lengths; Nepal-time today via Asia/Kathmandu; reject out-of-range dates; validate provenance and year totals; only add primary-source years with two independent cross-checks; CLI today/convert/month; core zero runtime dependencies.

Required tests: full day round trips; month-length sums; official reference pairs; weekday continuity across month/year boundaries; range errors; Nepal timezone; CLI.

Definition of done: at least one year with inspectable primary evidence and two independent checks, passing tests and working CLI. If source evidence is missing, mark phase blocked and do not invent data.

Read CLAUDE.md, docs/PROGRESS.md and this prompt. Complete this phase only; run required tests, update PROGRESS.md, CHANGELOG.md and DECISIONS.md, then stop and report.
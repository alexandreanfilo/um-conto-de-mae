# Stage 2.1 UI Follow-up Validation

## Validation: PENDING

**Reopened:** 2026-09-30
**Specification:** [spec.md](./spec.md)
**Reference audit:** [reference-audit.md](./reference-audit.md)
**Implementation scope:** T11–T17 in [tasks.md](./tasks.md)
**Verdict:** No verdict for the revised Stitch fidelity requirements. The original T1–T10 independent PASS and evidence are preserved in [validation-initial.md](./validation-initial.md); they apply only to the former acceptance criteria.

| Criterion group | Present evidence | New evidence required | Status |
| --- | --- | --- | --- |
| UI21-01–07 original flows | T1–T10 historical browser, lint, typecheck, build and verifier record | Regression check after catalog/dock/navigation changes | Pending recheck |
| UI21-08 composition | Four archived reference JPEGs and HTML exports | Full-page day/night comparison and measured 1280px/390px bounds | Pending |
| UI21-09 ambient/motion | Reference animation source | Runtime frames, reduced motion, hidden-page and touch behavior | Pending |
| UI21-10 artwork | Reference art frames and existing fallback source | Rights-approved assets or original fallback, real catalog identity | Pending |
| UI21-11 search | Existing category API only | Backend unit/integration, typed `q` contract and Playwright MCP real API interactions | Pending |
| UI21-12 dock | Original persistent dock evidence | Paused preview, overlay position, real media continuity and state checks | Pending |
| UI21-13 mobile navigation | Reference HTML/JPEG | Functional supported actions and forward/back state check | Pending |
| UI21-14 quality gates | Original T1–T10 checks | Revised Playwright MCP matrix, browser errors/network, lint, typecheck, build and independent Verifier | Pending |

The Stage 2.1 feature remains open until the revised acceptance criteria pass independently. This planning revision changes documentation and reference files only; it does not change the running frontend or backend. Documentation was reviewed for reference provenance, scope boundaries, task traceability and historical PASS retention. Application tests and a new Playwright session belong to the implementation tasks.

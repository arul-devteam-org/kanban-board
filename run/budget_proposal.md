# Budget Proposal

## Pre-flight Check

⚠️ **Architecture file missing**: `decisions/architecture.md` was not found. This proposal is based on the brief and spec alone. The module count, parallelism strategy, and worker call estimates are inferred from the spec's scope rather than a confirmed architecture decomposition. If the architecture adds significant complexity (e.g., 8+ modules, a complex DnD abstraction layer, or a multi-file CSS architecture), revise the dev_worker estimates upward by ~30%.

**Inferred module structure from spec** (for estimation purposes):
1. `storage.ts` — localStorage read/write, integrity check, schema keys
2. `state.ts` — in-memory state manager, mutation functions
3. `board-sidebar.ts` — sidebar rendering + board CRUD interactions
4. `board-view.ts` — main area rendering, column row, empty state
5. `column.ts` — column rendering, rename/delete, add-card button
6. `card.ts` — card rendering, edit/delete icons, color border
7. `modal.ts` — create/edit card modal, color picker
8. `drag-drop.ts` — DnD wiring for columns and cards (manual-test only)
9. `main.ts` — app entry point, startup orchestration
10. `utils.ts` — UUID generation, shared helpers

That's **10 modules**. At a recommended parallelism of 5 workers, this requires **2 dev batches**, adding roughly 25–35% to dev cost vs. a single-pass scenario. No budget concern — this is comfortably within a reasonable ceiling.

**Planning tier note**: Architecture was not run (file missing), so no planning underspend to report. The PM spec is thorough and detailed, which should reduce dev worker ambiguity and iteration counts.

---

## Token Estimates by Tier

> Pricing basis: claude-sonnet-4-5 @ $3/$15 per M tokens (input/output); claude-haiku-4-5 @ $0.80/$4 per M tokens (input/output). All estimates in USD.

| Role | Calls (est.) | Input per call | Output per call | Subtotal |
|---|---|---|---|---|
| top_level_agent | ~8 | 10k–25k | 1k–4k | $0.12–0.65 |
| pm | — | *(done)* | *(done)* | — |
| architect | — | *(done/skipped)* | *(done/skipped)* | — |
| budget_manager | 1 | 15k–20k | 2k–4k | $0.01–0.02 |
| dev_manager | 1–2 | 25k–45k | 4k–10k | $0.13–0.45 |
| dev_worker × 10 | 10–15 calls total | 20k–35k | 8k–18k | $0.32–1.58 |
| integrator | 1 | 40k–70k | 5k–12k | $0.19–0.39 |
| qa_manager | 1 | 25k–40k | 4k–8k | $0.13–0.24 |
| test_worker × 6 | 6–10 calls total | 15k–30k | 6k–14k | $0.07–0.72 |
| reviewer × 2 | 2–4 calls total | 25k–45k | 3k–6k | $0.22–0.54 |
| debug_manager | 0–2 | 20k–35k | 3k–6k | $0.00–0.27 |
| debug_worker × 3 | 0–6 calls total | 25k–45k | 6k–15k | $0.00–0.72 |
| **Total estimate** | | | | **$1.19–5.58** |

### Cost Notes
- **dev_worker** is on Haiku, which dominates the call count. Even at 15 total calls the cost stays low.
- **test_worker** scope is limited: DnD is excluded from tests, so coverage is bounded to state, storage, rendering, and modal logic — roughly 6 test modules.
- **reviewer** calls are 2 minimum (one code review pass, one QA output review); 4 if either round requires a re-review.
- **debug** tier is the highest variance item. Zero debug iterations = $1.19 total. Three full debug loops across multiple failure groups = $5.58 total.
- The integrator call is priced on Sonnet because cross-module conflict detection on 10 files with TypeScript interfaces is non-trivial.

---

## Model Assignments

| Role | Recommended model | Justification |
|---|---|---|
| top_level_agent | claude-sonnet-4-5 | Full project coordination, file routing, checkpoint decisions |
| pm | claude-sonnet-4-5 | *(already completed)* |
| architect | claude-sonnet-4-5 | *(already completed / skipped)* |
| budget_manager | claude-haiku-4-5 | Structured estimation task; this document |
| dev_manager | claude-sonnet-4-5 | Work decomposition across 10 modules, context assembly, batch planning — requires judgment |
| dev_worker | claude-haiku-4-5 | Each worker has a bounded module spec and clear interface contract; mechanical TypeScript authoring |
| integrator | claude-sonnet-4-5 | Must detect import cycles, interface mismatches, and CSS conflicts across 10 files; judgment-heavy |
| qa_manager | claude-sonnet-4-5 | Coverage planning requires reading the full spec (14 user stories) and deciding what is testable via jsdom |
| test_worker | claude-haiku-4-5 | Writing Vitest tests against a defined module interface is bounded and mechanical |
| reviewer | claude-sonnet-4-5 | Code quality, spec compliance, edge-case coverage — not mechanical |
| debug_manager | claude-sonnet-4-5 | Failure triage, grouping related test failures, identifying root cause vs. symptom |
| debug_worker | claude-sonnet-4-5 | Debugging TypeScript/jsdom issues often requires reasoning about DOM state, async timing, or storage mock behaviour; Haiku misses root causes here |

**Override suggestion**: If the human wishes to reduce cost, `reviewer` could be downgraded to Haiku for the first pass on pure style/lint issues, with Sonnet reserved for spec-compliance review. Estimated saving: ~$0.10–0.25.

---

## Iteration Caps Recommendation

- **Debug loop**: **3 iterations** per failure group
- **Review loop**: **2 iterations** (tighter than default; the spec is unusually complete and unambiguous, so a third review cycle likely signals a systematic issue requiring human input rather than another worker pass)
- **Dev worker retry** (if a worker produces clearly broken output): 1 retry per module; escalate to dev_manager on second failure

**Reasoning**: The spec leaves very little room for interpretation — data models are fully defined, localStorage keys are explicit, UI layout is prescriptive, and edge cases are enumerated per user story. This reduces the expected debug surface significantly. 3 debug iterations is a safe ceiling; 1–2 is the realistic expectation for a project of this clarity.

---

## Budget Recommendation

- **Estimated range**: $1.19 – $5.58
- **Recommended ceiling (range top + 20% buffer)**: **$6.70**
- **Conservative ceiling (optimistic scenario + 20%)**: **$1.45**
- **Suggested approval target**: **$4.00–6.00** — covers 2 full debug loop iterations across most modules without hitting the ceiling

This ceiling supports approximately:
- 2 full development batches (10 modules across 2 parallel passes)
- 1 full integration pass
- 1 QA pass with 6 test workers
- 2 review iterations
- Up to 2 debug loop iterations across 3 failure groups

**Risk flags**:
1. **Architecture gap**: If the missing architecture introduces a complex abstraction (e.g., an event bus, a virtual DOM diffing layer, or a CSS Modules build pipeline), dev_worker output count and integrator complexity could increase by ~20–40%. Consider running the architect before approving a tight ceiling.
2. **DnD implementation complexity**: `drag-drop.ts` is excluded from automated tests but must still be authored. If the DnD implementation bleeds complexity into `card.ts` and `column.ts` (e.g., requiring significant refactors), this could trigger 1–2 extra debug iterations on those modules.
3. **jsdom DnD limitations**: Test workers will encounter jsdom's lack of DnD support. QA manager must be clearly instructed to skip DnD test coverage to avoid wasted debug cycles on untestable interactions.

# Budget Proposal

## Pre-flight Check

No major concerns. The architecture is a pure-frontend TypeScript project with no backend, no external APIs, and no build-time dependencies beyond the TypeScript compiler and Jest. Based on the project brief and likely architecture, I estimate **6–8 modules** (e.g., board manager, column manager, card manager, drag-and-drop engine, localStorage persistence layer, UI renderer, event bus, app entry point). At max 5 parallel workers, this fits in a single dev batch with 3 workers left for overflow or concurrent test writing. No bloat risk detected.

Note on planning tier spend: Planning costs (PM + Architect) are typically $0.15–0.40 for a project of this scope. If they came in under estimate, the saved budget is modest enough that I recommend returning it to the human's discretion rather than reallocating — there is no obvious bottleneck in this project that would benefit from extra iterations.

---

## Token Estimates by Tier

| Role | Calls (est.) | Input per call | Output per call | Subtotal |
|---|---|---|---|---|
| top_level_agent | ~8 | 8k–20k | 1k–4k | $0.12–0.60 |
| pm | 1 | 10k–15k | 3k–8k | $0.05–0.15 |
| architect | 1 | 15k–25k | 5k–12k | $0.10–0.25 |
| budget_manager | 1 | 15k–20k | 2k–4k | $0.03–0.08 |
| dev_manager | 1–2 | 20k–40k | 3k–8k | $0.10–0.30 |
| dev_worker × 7 | 7–14 | 15k–30k | 5k–15k | $0.35–1.40 |
| integrator | 1 | 30k–60k | 5k–10k | $0.15–0.40 |
| qa_manager | 1 | 20k–35k | 3k–6k | $0.10–0.20 |
| test_worker × 4 | 4–8 | 15k–25k | 5k–12k | $0.15–0.60 |
| reviewer × 2 | 2–4 | 20k–40k | 2k–5k | $0.15–0.45 |
| debug_manager | 0–2 | 15k–30k | 2k–5k | $0.00–0.25 |
| debug_worker × 3 | 0–6 | 20k–40k | 5k–15k | $0.00–0.90 |
| **Total estimate** | | | | **$1.30–5.58** |

**Module count assumption:** 7 dev modules (BoardManager, ColumnManager, CardManager, DragDropEngine, PersistenceLayer, UIRenderer, EventBus/AppEntry). Test workers estimated at ~4 (grouped by functional area: data model, persistence, drag-drop, UI interactions).

**Pricing basis:** claude-sonnet-4-6 ≈ $3/MTok in, $15/MTok out. claude-haiku-4-5 ≈ $0.25/MTok in, $1.25/MTok out. Estimates rounded to reflect range uncertainty, not false precision.

---

## Model Assignments

| Role | Recommended model | Justification |
|---|---|---|
| top_level_agent | claude-sonnet-4-6 | Full project coordination — routing decisions, checkpoint handling, error escalation all require judgment |
| pm | claude-sonnet-4-6 | Spec quality propagates to all downstream work; a weak spec here costs multiples downstream |
| architect | claude-sonnet-4-6 | Interface contracts, module boundaries, and drag-and-drop architecture require careful reasoning |
| budget_manager | claude-haiku-4-5 | Estimation is structured and formulaic given a clear architecture — this call |
| dev_manager | claude-sonnet-4-6 | Decomposing modules into worker tasks, assembling context packages, and resolving inter-module dependencies requires judgment |
| dev_worker | claude-haiku-4-5 | Writing TypeScript within clearly defined module boundaries and interfaces is mechanical execution; the spec and architecture should fully constrain the work |
| integrator | claude-sonnet-4-6 | Merging 7 modules, detecting interface mismatches, and resolving TypeScript type conflicts across module boundaries requires careful cross-cutting judgment |
| qa_manager | claude-sonnet-4-6 | Coverage planning against a multi-module spec, deciding what to test at unit vs. integration level, requires spec comprehension |
| test_worker | claude-haiku-4-5 | Writing Jest tests for a defined module interface is largely mechanical — given the spec and module signatures, test generation is bounded |
| reviewer | claude-sonnet-4-6 | Code review for correctness, TypeScript quality, and spec compliance requires judgment; drag-and-drop and localStorage edge cases need careful reading |
| debug_manager | claude-sonnet-4-6 | Triaging Jest failures, grouping related failures, and identifying whether root cause is in logic vs. types vs. test setup requires judgment |
| debug_worker | claude-sonnet-4-6 | Debugging TypeScript drag-and-drop or localStorage edge cases frequently involves subtle root causes; Haiku tends to make superficial fixes that don't resolve the underlying issue |

---

## Iteration Caps Recommendation

- **Debug loop:** 3 iterations per failure group (matches config default — recommend keeping)
- **Review loop:** 3 iterations (matches config default — recommend keeping)
- **Reasoning:** For a pure-frontend project of this scope, failures that haven't resolved in 3 debug iterations are almost always traceable to an ambiguous spec (e.g., how drag-and-drop handles edge cases across boards) or an architectural decision that needs revisiting — both of which benefit from human input rather than another automated attempt. The config defaults are well-calibrated for this project size.
- **Optional tightening:** If the human wants to minimize cost at the risk of slightly lower first-pass quality, reducing debug iterations to 2 would save approximately $0.30–0.60 in the worst case.

---

## Budget Recommendation

- **Estimated range:** $1.30 – $5.58
- **Recommended ceiling (range top + 20% buffer):** $6.70
- **Rounded recommended ceiling:** $7.00

This ceiling supports:
- 1 full development pass across all 7 modules
- 1 integration pass
- 1 full test pass
- Up to 2–3 review iterations
- Up to 3 debug iterations per failure group
- Comfortable overhead for re-runs if the integrator hits type conflicts

**Why the range is wide:** The drag-and-drop implementation is the highest-variance component — if the DragDropEngine module requires multiple debug iterations (browser event sequencing, touch support, cross-column card moves), that alone could push toward the high end. The low end assumes clean first-pass execution and no debug loops, which is plausible for a well-specified pure-frontend project.

**If the human wants a tighter budget:** Setting a $4.00 ceiling is defensible — it allows 2 debug iterations instead of 3 and assumes reasonable first-pass code quality, which is realistic given the bounded TypeScript/localStorage scope.

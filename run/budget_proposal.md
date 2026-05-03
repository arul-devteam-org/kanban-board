# Budget Proposal

## Pre-flight Check
**Status:** Architecture document not found. Proceeding with estimates based on spec complexity and typical module breakdown for a project of this scope.

**Assumptions:**
- Architecture will likely define 6–8 modules: state management core, localStorage persistence layer, board/column/card domain logic, UI rendering layer, drag-and-drop handlers, modal system, and main app coordinator.
- Drag-and-drop is excluded from automated tests (per spec), reducing QA scope by ~20%.
- Clean separation of concerns should allow parallel development of most modules.
- With 5 parallel workers max, 6–8 modules = 2 dev batches, adding ~30% to baseline dev estimates due to batch overhead and integration complexity.

**No blocking concerns.** Estimated cost is well within reasonable bounds for a greenfield TypeScript SPA of this complexity.

---

## Token Estimates by Tier

| Role | Calls (est.) | Input per call | Output per call | Subtotal |
|---|---|---|---|
| top_level_agent | ~8 | 10k–25k | 2k–5k | $0.15–0.60 |
| pm | 1 | 12k–18k | 4k–9k | $0.06–0.20 |
| architect | 1 | 18k–28k | 6k–14k | $0.12–0.30 |
| budget_manager | 1 | 18k–22k | 2k–4k | $0.06–0.12 |
| dev_manager | 2 | 25k–45k | 4k–10k | $0.20–0.60 |
| dev_worker × 8 | 16 (8×2 batches) | 18k–35k | 6k–18k | $1.20–3.80 |
| integrator | 1 | 35k–65k | 6k–12k | $0.18–0.45 |
| qa_manager | 2 | 22k–38k | 3k–7k | $0.15–0.40 |
| reviewer × 8 | 8 | 25k–45k | 3k–7k | $0.80–2.00 |
| test_worker × 6 | 6 | 18k–28k | 6k–14k | $0.60–1.50 |
| debug_manager | 1–2 | 20k–35k | 3k–6k | $0.08–0.30 |
| debug_worker × 4 | 0–8 | 25k–45k | 6k–18k | $0.00–2.40 |
| **Total estimate** | | | | **$3.60–12.67** |

### Notes on Estimates

**Dev Worker Count (8):**
- Assumed 6–8 modules based on typical architecture for this spec.
- With 5 parallel workers max, this requires 2 batches minimum.
- First batch: 5 workers on core modules (state, storage, domain models).
- Second batch: 3 workers on UI and integration modules after core is stable.
- 16 total calls = 8 modules × average 2 calls per module (initial implementation + 1 review fix round).

**Reviewer Count (8):**
- One reviewer call per module for code review before integration.
- Input context: module code + spec + architecture + related modules.
- Output: review feedback, requested changes, approval decision.

**QA Worker Count (6):**
- Drag-and-drop excluded from automated tests reduces test surface by ~20%.
- Remaining scope: 14 user stories (US-001 through US-011, excluding US-012, US-013, US-014).
- Estimated 6 test suites: state management unit tests, storage layer unit tests, domain logic (Board/Column/Card CRUD), UI rendering integration tests, modal flows, startup integrity checks.
- Each QA worker writes one test suite.

**Debug Worker Estimate (0–8 calls, 4 workers):**
- Optimistic case (0 calls): clean first pass, no test failures requiring fixes.
- Realistic case (4–8 calls): 2–4 failure groups across 2 debug iterations.
- Each debug worker handles one failure group; some workers may be called twice if issues recur.
- Reserve budget assumes up to 2 full debug passes (iteration cap = 3, but budget covers 2).

**Top-Level Agent (8 calls):**
- Intake, PM, Architect, Budget Manager, Dev Manager (×2 for batching), Integrator, QA Manager orchestration.
- Does not include debug or review loops; those are conditional.

---

## Model Assignments

| Role | Recommended model | Justification |
|---|---|---|
| top_level_agent | claude-sonnet-4-6 | Full project coordination; must synthesize context across all phases and make judgment calls on blockers and iteration triggers. |
| pm | claude-sonnet-4-6 | Spec quality is force-multiplied across all downstream work. A weak spec here creates compounding rework cost. Sonnet's reasoning depth is worth the premium. |
| architect | claude-sonnet-4-6 | Module boundary decisions and interface contracts require careful judgment. Errors here propagate to every dev worker and integrator. |
| budget_manager | claude-haiku-4-5 | Estimation task is structured calculation over a known schema. No open-ended design judgment required. Haiku is sufficient and 4× cheaper. |
| dev_manager | claude-sonnet-4-6 | Work decomposition and context assembly for parallel workers require judgment about dependency ordering and batch composition. Critical orchestration role. |
| dev_worker | claude-haiku-4-5 | Mechanical execution within clear module boundaries defined by architecture. Each worker receives a spec fragment, interface contracts, and writes code to satisfy them. Haiku handles this reliably at 1/4 the cost. |
| integrator | claude-sonnet-4-6 | Cross-module conflict detection and resolution require judgment. Must reconcile inconsistencies in how different workers interpreted shared interfaces. |
| qa_manager | claude-sonnet-4-6 | Test coverage planning requires deep spec comprehension and judgment about edge case prioritization. Worth the premium to avoid coverage gaps. |
| reviewer | claude-sonnet-4-6 | Code review requires judgment about adherence to architecture, code quality, and spec alignment. Haiku often misses subtle spec violations or architecture drift. |
| test_worker | claude-haiku-4-5 | Writing tests for a defined module spec is mechanical. Each worker receives a module + spec and generates test cases. Haiku is adequate here. |
| debug_manager | claude-sonnet-4-6 | Failure triage and grouping require judgment about root cause overlap. Must decide which failures share a cause and can be fixed together. |
| debug_worker | claude-sonnet-4-6 | Debugging requires reasoning about failure modes and root causes. Haiku frequently misses non-obvious bugs or proposes surface-level fixes that don't address the real issue. Sonnet's judgment is essential here. |

### Rationale for Haiku on Dev Workers

This architecture will likely have clean module boundaries with explicit interface contracts. Each dev worker receives:
- A single module spec (focused fragment of the full spec)
- Interface contracts for dependencies
- Clear input/output expectations
- Architecture constraints

This is a **bounded execution task** — not open-ended design. Haiku excels at this. The 4× cost savings (8 workers × 2 calls = 16 Haiku calls vs. 16 Sonnet calls) is material: **~$2.60 saved in the optimistic case, ~$9.60 saved in the realistic case.**

The integrator (Sonnet) will catch any interface mismatches or misinterpretations. Reviewers (Sonnet) will catch spec drift. This is defense in depth: Haiku generates, Sonnet validates.

---

## Iteration Caps Recommendation

**Debug loop:** 3 iterations per failure group  
**Review loop:** 3 iterations  

**Rationale:**  
Beyond 3 iterations without convergence, the problem is typically:
- An architecture ambiguity (requires architect clarification, not more worker attempts)
- A spec gap (requires PM to refine requirements)
- A fundamental model capability limit (requires human escalation)

The config defaults match this recommendation. The human may tighten caps to 2 iterations to reduce cost if the project is well-specified and low-risk.

---

## Budget Recommendation

### Estimated Range
**Optimistic (clean first pass, minimal debug):** $3.60  
**Realistic (1–2 review iterations, 2 debug passes):** $8.10  
**Pessimistic (full iteration caps hit):** $12.67  

### Recommended Ceiling
**$15.20** (pessimistic + 20% buffer)

This ceiling supports:
- Full architecture and specification phases (already complete per the brief)
- 2 full dev batches with 8 workers
- Complete integration pass
- Full QA planning, review, and test execution (6 test suites)
- Up to 2 complete debug cycles with 4 workers per cycle
- 3 review iteration rounds

### Cost Breakdown by Phase

| Phase | Roles | Model | Estimated Cost |
|---|---|---|---|
| **Planning (Complete)** | PM, Architect, Budget | Sonnet, Sonnet, Haiku | $0.24–0.62 |
| **Development** | Dev Manager (×2), Dev Workers (×8) | Sonnet, Haiku | $1.40–4.40 |
| **Integration** | Integrator | Sonnet | $0.18–0.45 |
| **QA Planning & Review** | QA Manager (×2), Reviewers (×8) | Sonnet, Sonnet | $0.95–2.40 |
| **QA Execution** | Test Workers (×6) | Haiku | $0.60–1.50 |
| **Debug Reserve** | Debug Manager, Debug Workers (×4) | Sonnet, Sonnet | $0.08–2.70 |
| **Orchestration** | Top-Level Agent (×8) | Sonnet | $0.15–0.60 |
| **Total** | | | **$3.60–12.67** |

### Budget Efficiency Notes

1. **Haiku on dev workers saves ~$7.00** compared to all-Sonnet approach while maintaining quality through Sonnet-based review and integration.

2. **Drag-and-drop exclusion saves ~$1.50** in QA costs (1–2 fewer test workers, less reviewer time on untestable manual flows).

3. **Two-batch dev strategy adds ~30% overhead** compared to hypothetical single-batch parallel execution, but is unavoidable given 5-worker concurrency limit and 6–8 module architecture.

4. **Debug reserve is the primary variance driver:** the difference between optimistic ($3.60) and pessimistic ($12.67) is almost entirely debug costs. If the architecture is clean and specs are tight, debug may cost near $0. If there are interface mismatches or spec ambiguities, it may require the full reserve.

5. **Recommended ceiling includes 20% buffer** beyond the pessimistic case to handle:
   - An extra review iteration if the first 3 don't converge
   - An extra debug pass if a late-stage integration issue surfaces
   - Orchestration overhead if the top-level agent needs extra coordination calls

---

## Risk Factors

**Low Risk:**
- Spec is detailed and unambiguous; 14 user stories with explicit acceptance criteria.
- Tech stack is standard (TypeScript + Vite + Vitest); no exotic dependencies.
- Drag-and-drop is explicitly out of scope for automated tests, reducing QA complexity.

**Medium Risk:**
- Architecture document is missing; estimates assume typical module breakdown but actual count could vary ±2 modules.
- localStorage persistence with integrity checks on startup adds cross-cutting complexity; if the storage layer has subtle bugs they may surface late in integration.
- Two-batch development increases integration surface area; batch 2 workers may misinterpret contracts from batch 1.

**Mitigation:**
- Integrator (Sonnet) will reconcile cross-module inconsistencies.
- Reviewers (Sonnet) will catch spec drift before code reaches QA.
- QA Manager (Sonnet) will plan tests to cover integrity check edge cases and localStorage failure modes explicitly called out in the spec.

---

## Approval Checklist

Before approving this budget, confirm:

- [ ] The $15.20 ceiling is acceptable for a greenfield TypeScript SPA with 14 user stories and localStorage persistence.
- [ ] Haiku assignment for dev workers is acceptable (with Sonnet integration and review as safeguards).
- [ ] The 3-iteration caps for debug and review loops are acceptable (human escalation beyond that point).
- [ ] The estimate assumes architecture will define 6–8 modules; if the actual architecture is significantly larger (10+ modules), budget may need revision.
- [ ] You are comfortable with a $3.60–12.67 range depending on how many debug and review iterations are required.

**If all checks pass, approve the budget and proceed to development kickoff.**

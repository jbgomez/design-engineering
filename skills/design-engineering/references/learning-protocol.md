# Scoped Learning Protocol (Capturing Human Taste Safely)

Use this reference when a human explicitly invokes taste learning after a design/UI session (e.g., *"remember these design preferences for this project"*, *"update DESIGN.md from my feedback"*, or *"prune our DESIGN.md rules"*).

**Purpose:** Compound accepted human design judgment inside the **current project's** `DESIGN.md` (or automated lint/test checks) without polluting unrelated products or silently canonizing agent guesses.

---

## 1. Five Hard Rules

1. **Only accepted human taste:** Every candidate rule must trace directly to something the human stated, edited, reverted, or confirmed. Never insert generic best practices the human did not express.
2. **Never invent a rationale ("the why"):** If the human gave a reason, quote or faithfully summarize it. If not, draft a plausible rationale clearly marked **`*inferred*`** and ask the human to confirm or correct it before writing. A fabricated *why* misleads future agents into misapplying the rule.
3. **Propose, then stop:** Present every candidate rule, check, conflict, and skipped item clearly — **never mutate `DESIGN.md` or config files without explicit human approval.**
4. **A check beats a sentence:** Whenever a rule can be enforced deterministically (banned raw color literal, required semantic token, forbidden property like `transition: all`, contrast/snapshot test, SwiftLint/ktlint/ESLint rule), propose an automated lint/test check *plus* a one-line rationale in `DESIGN.md`. Prose gets skipped under context pressure; automated checks run every time.
5. **Anti-Leakage Firewall (Project Scope Only):** Write accepted decisions strictly to the **current product's** `DESIGN.md` (or product-local skill/linter). **Never modify the shared reusable `design-engineering` core** from a single product's feedback. Promoting a lesson to the shared core requires explicit human review and evidence across at least two distinct product domains.

---

## 2. Workflow

### Step 1: Collect Feedback Signals
Scan the current session (and any user-provided diffs or prior transcripts) for five signals:

| Signal | Example | What to Capture |
| --- | --- | --- |
| **Explicit correction** | *"Use a subtle hairline border here instead of a drop shadow."* | The rule + any stated reason |
| **Silent manual edit** | Human edited `padding: 24px` → `16px` or `duration: 350ms` → `150ms` after your edit | The delta between agent default and human target |
| **Repeated nudge** | *"Tighter."* → *"Still too loose."* → *"Good."* | The final landing point, not intermediate steps |
| **Revert or variant rejection** | *"Undo that badge"*, choosing Direction B over A | What to avoid (flag missing *why* for confirmation) |
| **Confirmed non-obvious choice** | *"Yes, keep timestamps right-aligned in tabular mono."* | Only if a fresh agent would plausibly choose differently |

Ignore functional bug fixes, one-off page copy (*"change the title to Q4 Report"*), and task misunderstandings.

### Step 2: Filter & Deduplicate
For each signal, walk this decision tree:
1. *Would a fresh agent working on a DIFFERENT screen/component in this same product make the same mistake?*
   - **No** (one-off screen exception) → Mark **Skipped** (explain briefly so human can override).
   - **Yes** → Continue.
2. *Does an existing rule in `DESIGN.md` or project docs already cover it?*
   - **Yes, same intent** → Existing rule was too vague; propose tightening it with concrete token/role wording instead of duplicating.
   - **Yes, contradicts** → Flag as **Conflict**; show both rules and let the human choose.
   - **No** → Continue.
3. *Is it mechanically checkable?* → Tag as **Check Candidate** (lint/test + 1-line rationale in `DESIGN.md`).

### Step 3: Generalize to Component Class Level
Choose the narrowest abstraction that protects future work without over-broadening:

| Level | Example | Quality |
| --- | --- | --- |
| **Too narrow (instance)** | *"The invoice summary card uses a 1px border, not a shadow."* | Protects only one card |
| **Right (component class)** | *"Data panels and inline cards separate from the canvas via `--border-subtle` (1px), reserving elevation shadows strictly for floating overlays (menus, dialogs, popovers)."* | Clear, transferable, scoped |
| **Too broad (universal)** | *"Never use shadows anywhere."* | Breaks overlays and popovers |

**Fresh-Agent Self-Test:** Read only the proposed rule and its *Why* without conversation context. Could an agent who wasn't in this session apply it accurately to a new screen? If it says *"like before"* or stays vague, tighten it with component class, token/role names, and explicit exceptions.

### Step 4: Propose & Wait for Approval
Present a concise structured proposal:
- **Candidate Rules to Add / Tighten** (table: `# | Trigger / Quote | Proposed Rule | Why (stated or *inferred*) | Target Section`)
- **Questions Needing Confirmation** (every `*inferred*` rationale, ambiguous scope level, or surface boundary)
- **Conflicts with Existing Rules** (if any)
- **Check Candidates** (proposed lint/test rule + estimated impact)
- **Skipped Items** (1 line each so the human can override)

Close with: *"Reply with which items to write (e.g., `write all`, `write 1, 3`) and confirm any inferred rationales above."*

### Step 5: Write on Explicit Approval
Write only approved rules into the project's `DESIGN.md` (creating it from [`../assets/DESIGN.md.template`](../assets/DESIGN.md.template) if absent, never overwriting existing sections silently). Include a dated provenance comment so future pruning knows when and why each rule entered:

```markdown
- **Data panels and inline cards use `--border-subtle` (1px), reserving elevation shadows strictly for floating overlays (menus, dialogs, popovers).**
  Why: Shadows on dense analytical panels add visual fog and blur alignment edges; reserving shadows for overlays clarifies z-axis hierarchy.
  <!-- 2026-12-03: "Use a subtle hairline border on panels; keep shadows for popovers/modals" -->
```

If a project has `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or equivalent project rules file that does not reference `DESIGN.md`, *offer* (don't silently add) a single pointer line: `Before building or reviewing UI, read DESIGN.md.`

---

## 3. Pruning & Maintenance (`prune` mode)

When a project's `DESIGN.md` grows noisy or contradicts itself over time:
1. Read `DESIGN.md` end-to-end plus recent token/component files.
2. Identify: (a) duplicate or overlapping rules to merge, (b) stale rules superseded by newer dated entries or code refactors, (c) vague adjectives without operational consequences, and (d) rules better replaced by an automated linter check.
3. Propose the exact cleanup diff and **stop for human approval** before editing.

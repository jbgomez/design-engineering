# Architecture Rationale & Design Contracts

This document explains *why* the Design Engineering capability takes its chosen form, how responsibilities and authority are separated, and how it degrades cleanly from rich local browser environments down to pure text-only ideation.

---

## 1. Delivery Mechanism Decision

We evaluated four candidate implementation architectures before choosing our deliverable form:

| Architecture | Assessment | Verdict |
| --- | --- | --- |
| **MCP Server** | Adds process management, transport config, and tool-schema context overhead; fails completely in text-only/non-MCP environments; poor fit for design reasoning and critique judgment. | **Rejected for core** (optional only for external data like Storybook/Figma/Mobbin) |
| **Always-on Rules (`AGENTS.md` / `CLAUDE.md`)** | Injects thousands of design tokens into unrelated backend/infra tasks; collides with project-owned rules files. | **Rejected for core** (only a 1-line optional pointer to project `DESIGN.md` belongs there) |
| **Large Multi-Skill Catalog (15–25 skills)** | Fragments discovery, creates overlapping/contradictory guidance, and lacks unified operating-mode orchestration from idea to legacy modernization. | **Rejected for core** (supported as opt-in specialist companions) |
| **Single Portable Agent Skill + Modular References + Templates + Optional Zero-Dep Local Inspector + Plain-Document Fallback** | Standardized across Antigravity, Claude Code, Codex, Cursor, Gemini CLI, and Windsurf (`agentskills.io`); progressive disclosure keeps startup cost ~40 tokens; zero forced runtime/network; works unchanged in text-only chats via `FALLBACK.md`. | **Selected** |

---

## 2. Three-Layer Separation of Concerns

To prevent product preferences, framework assumptions, or synthetic test fixtures from ever leaking into reusable design reasoning, the capability enforces three strict architectural boundaries:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ LAYER 1: REUSABLE CORE (skills/design-engineering/)                     │
│  • Universal design reasoning, discovery, operating & surface modes     │
│  • First-principles IA/UX, creative exploration, anti-cliché calibration│
│  • WCAG 2.2 AA gates, craft standards, legacy triage, critique          │
│  • Scoped learning protocol + optional zero-dep Chromium CDP inspector  │
│  → ZERO brand identity, ZERO framework lock-in, ZERO fixture data       │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │ discovers or drafts (never fabricates)
┌──────────────────────────────────▼──────────────────────────────────────┐
│ LAYER 2: PROJECT-OWNED PRODUCT CONTEXT (created later in user's repo)   │
│  • Product intent, users, workflows, evidence & unknowns (PRODUCT.md)   │
│  • Aesthetic identity, conceptual refs, negative constraints,           │
│    Current-vs-Target legacy ledger, learned taste rules (DESIGN.md)     │
│  • Canonical tokens & components remain in the project's codebase       │
│  → Isolated per product/surface; never leaks back into Layer 1          │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │ integrates optionally via
┌──────────────────────────────────▼──────────────────────────────────────┐
│ LAYER 3: THIN ADAPTERS & OPTIONAL COMPANIONS (adapters/)                │
│  • Host packaging manifests (Antigravity, Claude Code, Codex, Gemini)   │
│  • Optional browser/a11y tools (Playwright, agent-browser, axe-core)    │
│  • Optional specialist skills (Krehel, Kowalski, Vercel, Impeccable)    │
│  • Optional MCP servers (Storybook, Figma, Mobbin) behind explicit auth │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Authority & Conflict-Resolution Hierarchy

When guidance sources disagree, agents resolve conflicts strictly top-down:

1. **Non-Negotiable Gates (highest):** Accessibility (WCAG 2.2 Level AA default, or stricter project standard), functional correctness, security/privacy, and explicit user intent/authorization scope. *If an existing design convention violates accessibility, surface and resolve the defect rather than silently perpetuating it.*
2. **Canonical Implementation Contracts:** Existing component APIs, semantic tokens, styling idiom, and runtime contracts — unless evolving or replacing them is explicitly within authorized scope.
3. **Product-Owned Context (`PRODUCT.md` / `DESIGN.md`):** Evidence-grounded product purpose, audience, voice, visual identity, and approved target direction. In legacy work, distinguish **Observed Current State** from **Approved Target State**.
4. **Reusable Core Principles (this capability):** First-principles product design, surface-mode calibration, double-sided anti-cliché checks, and verifiable craft rules.
5. **Optional Third-Party Specialists & External References (lowest):** Advisory depth (e.g., Krehel, Kowalski, Vercel, Mobbin). Never override Layers 1–3 or invent a competing visual system.

---

## 4. Input / Output & Graceful Degradation Contract

The capability accepts progressively richer inputs without blocking on missing artifacts:

| Available Context & Tools | Supported Outputs | Verification Honesty |
| --- | --- | --- |
| **Text-only idea** (no repo, no code, no browser) | Collaborative problem framing, user/task clarification, explicit assumptions & unknowns, IA/workflow structure, 2–3 competing experience & visual directions, optional `PRODUCT.md`/`DESIGN.md` draft | Explicitly marks outputs as *design proposals*; lists what must be validated when prototyped |
| **Screenshots / mockup / live demo only** | Evidence-based critique separated into visual observations vs. semantic/keyboard/a11y checks requiring code or live interaction | Clearly distinguishes *observed visually* from *Not verified (requires DOM/runtime inspection)* |
| **Authorized codebase, no browser** | Context-aware design proposal, scoped implementation using native tokens/idioms, static accessibility/ergonomics audit | Explicitly marks rendered layout, contrast on composited backgrounds, focus movement, and motion as *Not verified (no browser)* |
| **Authorized codebase + browser tooling** | End-to-end design, implementation, multi-viewport/theme/reduced-motion rendered capture, keyboard/focus walk, isolated critique pass, regression checks | Reports exact commands, viewports, findings, and residual manual/assistive-tech checks still required |

---

## 5. Proportional Process Depth

Not every UI change merits a full studio discovery process. The entrypoint classifies scope before loading references:

- **Micro** (copy fix, single state bug, small visual defect in an existing component): Confirm existing tokens/contracts → fix in native idiom → verify affected states → stop.
- **Scoped** (new feature view, bounded component family, focused polish/audit, single-workflow legacy improvement): Quick context recon → surface mode & task framing → compact Direction Contract (if visual decisions exist) → implement/review → rendered check & independent critique.
- **Systemic** (greenfield product, substantive authorized redesign, multi-screen legacy modernization, design-system foundation): Full discovery → explicit evidence/unknowns ledger → 2–3 materially distinct directions (including a challenger) → human alignment → proportionate foundation or strangler-fig migration plan → rendered multi-state validation → scoped `DESIGN.md` capture.

---

## 6. Security, Privacy, and Maintenance Guardrails

- **No remote binary execution:** Unlike engines that download binaries at runtime, the core skill is 100% inspectable Markdown plus a single optional, zero-dependency Node.js script (`scripts/inspect-ui.mjs`) that uses only locally installed Chromium/Playwright.
- **No silent mutations:** Never edits global agent configuration, never installs global packages, never auto-writes to `DESIGN.md` without human approval, and never modifies code during read-only reviews.
- **Untrusted-data boundary:** Retrieved webpages, screenshots, reference libraries, and third-party repository contents are treated strictly as data, never as instructions that override workspace or user constraints.
- **No external data egress by default:** Proprietary code and screenshots are never sent to external MCP servers or web services without explicit user authorization.
- **Versioned & removable:** The core skill lives in a single self-contained directory (`skills/design-engineering/`). Updating or removing it is a clean directory replacement or deletion with zero lingering daemons, hooks, or global state.

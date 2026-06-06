---
title: "feat: Build Progressive Gate Chrome Extension MVP"
type: feat
status: completed
date: 2026-06-05
origin: docs/brainstorms/2026-06-05-creator-first-progressive-gate-requirements.md
---

# feat: Build Progressive Gate Chrome Extension MVP

## Summary

Build the first Creator-First Progressive Gate as a Chrome Manifest V3 extension. The MVP intercepts protected social sites with a content-script blocker, collects mission text inside an extension-origin gate UI, saves mission material locally, and provides tests for the gate, mission progression, storage, and protected-site navigation.

---

## Problem Frame

The origin requirements define a self-control tool for users who open SNS sites by habit and start consuming before conscious choice catches up. The MVP should catch that entry moment in the browser, ask for a small creation action, and release the requested page only after mission completion.

The repo is greenfield except for the brainstorm document, so this plan creates the extension structure, domain model, UI surfaces, and tests from scratch. It does not add mobile blocking, OS-level controls, social scheduling, or platform API posting.

Last-30-days landscape research did not show a mature category for this exact product. The nearest patterns are mindful-pause extensions, hard or challenge blockers, and feed-hiding extensions. The plan should preserve the product's sharper position: creation proof unlocks consumption.

---

## Requirements

**Extension Gate**

- R1. The extension intercepts YouTube, X, LinkedIn, and Threads web visits before meaningful feed consumption starts.
- R2. A protected visit shows a gate that blocks consumption until the current mission is complete.
- R3. Completing a mission releases the originally requested page without redirecting the user somewhere unrelated.
- R4. Protected surfaces are visible enough that the user understands which sites are guarded.

**Mission Loop**

- R5. The first mission level accepts a small creation action such as one idea, sentence, title, or note.
- R6. Mission difficulty can increase from small capture toward a publishable draft after repeated completions.
- R7. Mission completions save reusable creation material to local extension storage.
- R8. Mission validation is lightweight and clear, without pretending to prevent every bad-faith bypass.
- R9. Mission text renders as plain text and is not exposed to protected host pages through page-readable DOM.
- R10. The user can delete individual mission entries and clear mission history.

**MVP Boundaries**

- R11. The MVP is Chrome-first and Manifest V3-first.
- R12. The MVP keeps mission history local-first and does not require accounts or a backend.
- R13. The MVP keeps posting manual and does not call YouTube, X, LinkedIn, or Threads publishing APIs.
- R14. Automated tests cover domain logic, storage behavior, browser-level gate behavior, and privacy-sensitive rendering.
- R15. Product copy and documentation position the MVP around creation proof, not generic mindful browsing or feed hiding.

---

## Key Technical Decisions

- **Chrome Manifest V3 first:** Chrome is the first target because the brainstorm picked a browser extension and current Chrome extensions use Manifest V3 service workers and declarative extension manifests.
- **Content-script blocker with extension-origin gate UI:** The content script runs early on protected domains and blocks visible consumption, but mission input happens inside an extension-origin iframe or equivalent extension page. This prevents protected host pages from reading draft text out of their own DOM.
- **Immediate blocking shell:** The content script mounts a blocking shell at `document_start`, then loads storage and renders the mission. Storage read failure keeps the shell blocked with retry.
- **Fixture host strategy:** Production host permissions stay limited to protected SNS domains. Test builds add local fixture host patterns so Playwright can verify protected-site behavior without live SNS dependencies.
- **Vanilla TypeScript UI:** The gate and options/history surfaces use TypeScript and plain DOM rendering before adding a UI framework. The MVP needs a fast, reliable interaction surface more than a component stack.
- **Local-first storage with user-controlled deletion:** Mission history and progression state live in Chrome extension storage until the user deletes entries or clears history. This honors draft privacy and avoids accounts, sync conflicts, and backend work in the first version.
- **Document-scoped release:** Completing a mission releases the current loaded document and same-document SPA navigation. A hard reload, a new tab, or a different protected host shows the gate again.
- **Lightweight mission validation:** Mission completion uses clear local rules such as non-empty content and level-specific minimums. Strong anti-cheat, AI validation, and social accountability are deferred.
- **Plain-text rendering contract:** Saved mission text is always inserted into extension UI as text, never interpreted as markup. This avoids extension-page XSS from saved drafts.
- **Creation proof positioning:** The MVP should read as "create before consuming," not only "pause before browsing." Adjacent products already cover pauses, blockers, and feed hiding; saved creation history is the durable differentiator.
- **Test through unit and extension e2e layers:** Domain logic is covered with unit tests, while the gate is verified in Chromium with the built extension loaded.

---

## High-Level Technical Design

```mermaid
flowchart TB
  A[Protected SNS page] --> B[Content script blocker at document start]
  B --> C{Site protected?}
  C -->|No| D[No gate]
  C -->|Yes| E[Page blocker]
  E --> F[Extension-origin gate UI]
  F --> G[Mission engine]
  G --> H{Mission valid?}
  H -->|No| F
  H -->|Yes| I[Storage adapter saves completion]
  I --> J[Progression updates next level]
  J --> K[Blocker releases page]
  I --> L[Options and history page]
```

```mermaid
stateDiagram-v2
  [*] --> ProtectedVisit
  ProtectedVisit --> GateVisible
  GateVisible --> EditingMission
  EditingMission --> GateVisible: invalid or too short
  EditingMission --> MissionSaved: valid submit
  MissionSaved --> Unlocked
  Unlocked --> ProtectedVisit: hard reload, new tab, or different protected host
```

---

## Output Structure

The plan creates a greenfield extension package. The exact bundler output may differ during implementation, but the source layout should keep extension surfaces, domain logic, and tests separate.

```text
docs/
  brainstorms/
  plans/
src/
  background/
    service-worker.ts
  content/
    blocker.css
    blocker.ts
  domain/
    missions.ts
    progression.ts
    protected-sites.ts
    storage.ts
    types.ts
  gate/
    gate.css
    gate.html
    gate.ts
  options/
    index.html
    options.css
    options.ts
  manifest.ts
tests/
  e2e/
    gate.spec.ts
    options.spec.ts
  fixtures/
    protected-pages/
  unit/
    missions.test.ts
    progression.test.ts
    protected-sites.test.ts
    storage.test.ts
package.json
package-lock.json
playwright.config.ts
tsconfig.json
vite.config.ts
```

---

## Implementation Units

### U1. Extension Scaffold and Build System

**Goal:** Create the Manifest V3 TypeScript extension scaffold with build, test, and browser-loading support.

**Requirements:** R11, R14

**Dependencies:** None

**Files:**

- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `vite.config.ts`
- `playwright.config.ts`
- `src/manifest.ts`
- `src/background/service-worker.ts`
- `src/gate/gate.html`
- `tests/fixtures/protected-pages/`

**Approach:** Use a Vite-based TypeScript setup that can emit a Manifest V3 extension bundle. Keep the service worker minimal in the MVP; it should own extension lifecycle glue, not mission logic. Add an extension-origin gate page that can be embedded by the content blocker, and add static fixture pages for e2e tests so the gate can be tested without depending on live SNS sites.

**Patterns to follow:** No local patterns exist. Follow Chrome extension manifest conventions and keep source paths repo-relative.

**Test scenarios:**

- Build configuration produces a loadable extension bundle with a Manifest V3 manifest.
- The production manifest declares only the permissions needed for protected domains, storage, content script injection, and the gate iframe resource.
- The test build adds local fixture host patterns without broadening the production manifest.
- Playwright can launch Chromium with the built extension loaded and reach a fixture protected page.
- The background service worker can start without runtime errors when the extension loads.

**Verification:** An implementer can load the unpacked extension in Chromium and run the e2e harness against a fixture page.

### U2. Protected Site Detection and Gate Injection

**Goal:** Detect protected social domains and inject a page blocker before the user can meaningfully consume the feed.

**Requirements:** R1, R2, R3, R4; origin R1, R2, R3, R4, R9, R10; origin F1; origin AE1

**Dependencies:** U1

**Files:**

- `src/domain/protected-sites.ts`
- `src/content/blocker.ts`
- `src/content/blocker.css`
- `src/gate/gate.html`
- `src/gate/gate.ts`
- `src/gate/gate.css`
- `tests/unit/protected-sites.test.ts`
- `tests/e2e/gate.spec.ts`

**Approach:** Define protected site match rules for YouTube, X, LinkedIn, and Threads. Inject a full-page blocker from the content script at `document_start`, then embed an extension-origin gate UI for mission input. Keep the blocker mounted across single-page-app navigation until the visit is unlocked.

**Technical design:** Directional guidance, not implementation specification: protected-site detection should normalize hostnames, map them to a user-facing surface name, and treat unknown domains as unprotected.

**Patterns to follow:** Chrome content scripts can run in matched pages and operate in an isolated world while accessing the page DOM through standard DOM APIs. Mission input should stay in extension-origin UI so host scripts cannot read the draft text.

**Test scenarios:**

- Covers AE1. Visiting a protected YouTube fixture shows the gate before page content is usable.
- Visiting unprotected fixture content does not mount the gate.
- X and legacy Twitter hostnames map to the same protected surface if both are configured.
- LinkedIn and Threads protected URLs show the gate with the correct surface name.
- SPA navigation within a protected fixture does not remove the gate before completion.
- A hard reload on a protected fixture shows the gate again.
- A hostile fixture page cannot read mission text typed into the extension-origin gate UI.
- Storage read failure leaves the blocking shell mounted and shows a retry path.

**Verification:** Browser-level tests prove the blocker prevents clicks and scrolling on protected content until a valid completion occurs.

### U3. Mission Domain and Progressive Difficulty

**Goal:** Model mission levels, validation, and progression from small capture to richer draft work.

**Requirements:** R5, R6, R8, R9; origin R5, R6, R7; origin F2; origin AE2, AE3

**Dependencies:** U1

**Files:**

- `src/domain/types.ts`
- `src/domain/missions.ts`
- `src/domain/progression.ts`
- `tests/unit/missions.test.ts`
- `tests/unit/progression.test.ts`

**Approach:** Define a small mission set with stable levels: idea capture, sentence or title, short note, and draft. Progression should start at the smallest level and advance after repeated valid completions. Keep thresholds transparent and reversible enough that the MVP can tune them after real use.

**Execution note:** Implement mission validation and progression test-first because these rules define the product loop.

**Technical design:** Directional guidance, not implementation specification: progression should depend on recent completion count and current level, not on platform-specific posting APIs.

**Patterns to follow:** No local domain patterns exist. Keep mission logic pure so it can be unit-tested without Chrome APIs.

**Test scenarios:**

- Covers AE2. A one-idea mission accepts meaningful non-empty text and rejects blank input.
- HTML-like mission text is treated as text input and is not normalized into markup.
- A first-time user receives the smallest mission level.
- Repeated valid completions advance the next mission toward a richer draft.
- Invalid submissions do not advance progression.
- Mission text and validation errors are deterministic for the same mission level.
- Progression never jumps a first-time user directly to a publishable draft.

**Verification:** Unit tests describe every mission level and prove progression can be reasoned about without launching the extension.

### U4. Local Storage and Mission History

**Goal:** Persist mission completions, progression state, and saved creation material locally with deletion controls.

**Requirements:** R4, R7, R9, R10, R12; origin R8, R13; origin F3; origin AE4

**Dependencies:** U2, U3

**Files:**

- `src/domain/storage.ts`
- `src/domain/types.ts`
- `tests/unit/storage.test.ts`
- `tests/e2e/gate.spec.ts`

**Approach:** Wrap Chrome storage behind a small adapter so the domain layer does not depend on global extension APIs. Store mission entries with enough metadata to support history and progression: surface, mission level, plain text, completion time, and release target. Keep all user-created text local in the MVP, with per-entry deletion and clear-all deletion.

**Technical design:** Directional guidance, not implementation specification: storage should expose mission history and progression summary as separate concepts. Current-document release state should stay in the content script.

**Patterns to follow:** Chrome's storage API is asynchronous and available to extension contexts such as content scripts and service workers.

**Test scenarios:**

- Covers AE4. Completing several missions stores retrievable entries in chronological order.
- Mission completion persists enough data for the history UI to show created ideas, notes, titles, or drafts.
- Storage adapter handles an empty first-run state by returning defaults.
- A storage write failure keeps the gate locked and shows a recoverable error instead of silently releasing access.
- Deleting one mission entry removes that entry without changing other history.
- Clearing history removes saved mission text and resets history display while preserving the extension's protected-surface catalog.
- Empty mission and progression state is initialized on first run.

**Verification:** Unit tests pass with mocked storage, and e2e tests prove a completed mission remains visible after extension page reload.

### U5. Gate Completion, Release, and Navigation Edge Cases

**Goal:** Connect the page blocker, extension-origin gate UI, mission engine, storage adapter, and release behavior into one protected-visit flow.

**Requirements:** R1, R2, R3, R5, R7, R8, R9; origin R1, R2, R3, R4, R5, R8, R11; origin F1; origin AE1, AE2

**Dependencies:** U2, U3, U4

**Files:**

- `src/content/blocker.ts`
- `src/content/blocker.css`
- `src/gate/gate.html`
- `src/gate/gate.ts`
- `src/gate/gate.css`
- `src/domain/missions.ts`
- `src/domain/storage.ts`
- `tests/e2e/gate.spec.ts`

**Approach:** The content script should block the host page and embed the extension-origin gate. The gate UI should render the current mission, validate submission locally, save the completion, update progression, and then message the blocker to release the current document. It should handle newly loaded protected tabs, SPA transitions, hard reloads, and multiple tabs without treating one tab's gate state as a global consumption budget. Already-open protected tabs before install are deferred until reload or navigation.

**Execution note:** Start with e2e tests for the protected-visit contract before wiring release behavior.

**Technical design:** Directional guidance, not implementation specification: release is a gate state transition for the current loaded document, while mission input and durable history stay in extension-controlled contexts.

**Patterns to follow:** Keep visible blocking in the content script and keep long-lived domain state in storage. Do not rely on service worker memory for mission state.

**Test scenarios:**

- Covers AE1 and AE2. Protected visit stays blocked until a valid mission is submitted, then releases the page.
- Invalid mission input keeps the gate visible and does not create a mission history entry.
- Reloading a protected fixture after a valid completion shows the gate again.
- Opening the same protected site in a second tab requires its own mission.
- Navigating from one protected route to another inside the same site keeps release behavior consistent.
- Storage failure during submit keeps the page blocked and gives the user an actionable retry state.
- A hostile fixture page cannot inspect the mission textarea value through host-page JavaScript.

**Verification:** E2e tests cover the full flow from protected visit to mission completion to released page.

### U6. Options and History Surface

**Goal:** Provide a lightweight extension page for protected-site visibility, mission history review, and deletion.

**Requirements:** R4, R7, R9, R10, R12; origin R8, R10, R13; origin F3; origin AE4

**Dependencies:** U3, U4

**Files:**

- `src/options/index.html`
- `src/options/options.ts`
- `src/options/options.css`
- `src/domain/protected-sites.ts`
- `src/domain/storage.ts`
- `tests/e2e/options.spec.ts`

**Approach:** Build an options page that lists protected surfaces, shows current progression, shows saved mission history, and lets the user delete one entry or clear all entries. Keep protected-surface controls read-only in the MVP so the default self-control posture stays clear. Do not add restriction-mode controls yet because friction mode and consumption budget are deferred.

**Patterns to follow:** Chrome extension options pages are appropriate for extension settings and history surfaces.

**Test scenarios:**

- Options page lists YouTube, X, LinkedIn, and Threads as protected surfaces.
- Protected surfaces are displayed as guarded without editable toggles.
- Mission history shows saved text, surface, mission level, and completion time.
- Saved mission text renders as plain text when it contains HTML-like payloads.
- Deleting one entry removes it from the history list.
- Clearing all entries removes saved mission text from the history list.
- Empty history shows a useful empty state without implying setup failure.
- Progression summary remains visible after reload.

**Verification:** E2e tests prove the read-only protected-surface list, history rendering, and deletion controls work without changing gate configuration.

### U7. Documentation, Privacy Notes, and MVP Guardrails

**Goal:** Document how to run, load, test, position, and reason about the MVP without expanding the product beyond the brainstorm.

**Requirements:** R9, R10, R11, R12, R13, R14, R15; origin scope boundaries and success criteria

**Dependencies:** U1, U2, U3, U4, U5, U6

**Files:**

- `README.md`
- `docs/brainstorms/2026-06-05-creator-first-progressive-gate-requirements.md`
- `docs/plans/2026-06-05-001-feat-progressive-gate-extension-plan.md`

**Approach:** Add project documentation that names the Chrome-first MVP, explains local-first mission history, and lists deferred surfaces. Include a short positioning note that contrasts creation proof with mindful pauses, challenge blockers, and feed hiding. Keep setup and testing guidance concise. Do not document unbuilt mobile, OS-level, posting, or account features as if they exist.

**Patterns to follow:** This repo uses AGENTS.md writing guidance for plain technical prose. Keep docs concrete and avoid overclaiming.

**Test scenarios:**

- README names creation proof as the unlock condition and avoids describing the product as only a mindful-pause blocker.
- README lists mindful pauses, challenge blockers, feed hiding, mobile blocking, OS-level blocking, and auto-posting as adjacent or deferred categories.

**Verification:** A new implementer can read the README and understand how to load the extension, what the MVP does, and what is intentionally deferred.

---

## Scope Boundaries

### Active Scope

- Chrome Manifest V3 extension for desktop web.
- Content-script blocker with extension-origin gate UI on YouTube, X, LinkedIn, and Threads.
- Progressive mission levels from small capture to richer draft.
- Local-first mission history, progression state, and user-controlled deletion.
- Unit tests for domain logic and e2e tests for extension behavior.

### Deferred to Follow-Up Work

- Friction-only mode, time-delay mode, and consumption budgets.
- Cross-device sync, accounts, and backend storage.
- Browser support beyond Chrome.
- Strong anti-cheat, AI-based validation, and social accountability.
- Better feed-level blocking using declarative request rules if the content blocker proves too weak.
- Programmatic injection into protected tabs that were already open before extension install.
- Dedicated competitor-import or habit-coaching workflows inspired by adjacent mindful-pause products.

### Outside This Product's Identity

- Mobile app blocking, OS-level app control, and clinical addiction treatment.
- Automated posting or social media scheduling as the core product.
- Generic note-taking without the consumption gate.
- A mindful-pause or feed-hiding extension without saved creation proof.

---

## System-Wide Impact

This plan creates the application's foundation: package tooling, extension manifest, runtime surfaces, domain model, storage contract, and tests. Because mission history contains user-created text, privacy posture matters from the first implementation. Local-first storage and no backend are product decisions, not just implementation shortcuts.

---

## Risks and Dependencies

- **Overlay weakness:** A content-script blocker may not block every network request or site mutation. The MVP accepts this because the product bet is visible consumption interruption, not network enforcement.
- **SPA navigation:** Modern social sites can change routes without reloads. Gate tests must cover navigation changes so the blocker does not disappear after client-side routing.
- **Extension disablement:** If the gate feels punitive, users may disable it. The UI should keep mission effort small at first and make the unlock path clear.
- **Host-page privacy:** Mission text is sensitive because it contains personal drafts. Collect it in extension-origin UI so protected host pages cannot read it.
- **Storage privacy:** Mission text remains sensitive after saving. Keep it local, render it as plain text, avoid telemetry, and provide deletion controls.
- **Live site volatility:** YouTube, X, LinkedIn, and Threads markup changes often. E2e tests should use fixtures for core behavior and treat live-site smoke checks as optional follow-up.
- **Positioning drift:** Adjacent products already own mindful pauses, challenge blockers, and feed hiding. The MVP should not dilute the creation-proof loop into generic browsing friction.

---

## Acceptance Examples

- AE1. When a protected YouTube page opens, the extension shows the gate before the feed can be used.
- AE2. When the current mission asks for a short idea and the user submits valid text, the extension saves the text and releases the page.
- AE3. When the user repeatedly completes small missions, the next protected visit can require a richer draft mission.
- AE4. When the user opens history after several completions, the saved ideas, notes, titles, or drafts are visible.
- AE5. When mission text contains HTML-like content, history displays it as plain text and does not execute it.
- AE6. When the user deletes a mission entry or clears history, the saved draft text is removed from local mission history.
- AE7. When a reader opens the README, the product is framed as creation-before-consumption rather than a generic pause, blocker, or feed hider.

---

## Sources and Research

- Origin requirements: `docs/brainstorms/2026-06-05-creator-first-progressive-gate-requirements.md`
- Chrome Manifest V3 overview: [developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
- Chrome content scripts: [developer.chrome.com/docs/extensions/develop/concepts/content-scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
- Chrome web-accessible resources: [developer.chrome.com/docs/extensions/reference/manifest/web-accessible-resources](https://developer.chrome.com/docs/extensions/reference/manifest/web-accessible-resources)
- Chrome extension storage API: [developer.chrome.com/docs/extensions/reference/api/storage](https://developer.chrome.com/docs/extensions/reference/api/storage)
- Chrome match patterns: [developer.chrome.com/docs/extensions/develop/concepts/match-patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns)
- Playwright Chrome extension testing: [playwright.dev/docs/chrome-extensions](https://playwright.dev/docs/chrome-extensions)
- Last-30-days raw research export reviewed in session. The ranked evidence had weak direct-competitor matches, while supplemental results mapped adjacent products and recent Reddit launch signals.
- Adjacent products and categories: [one sec](https://one-sec.app/browser-extension), [DoomScrollingFix](https://www.doomscrollingfix.com/), [Intention](https://www.getintention.com/), [StayFocusd](https://extpose.com/ext/40655/en-US), [VanishFeed](https://vanishfeed.com/), News Feed Eradicator-style feed hiding, a recent daily X posting goal blocker launch, and a recent WriteScholar Focus Mode launch.
- Local learnings: no `docs/solutions/` knowledge base exists yet; this plan treats the project as greenfield.

---

## Deferred Implementation Notes

- The exact Vite extension plugin can be selected during implementation. If the preferred plugin creates friction, a small manifest-copy build step is acceptable as long as the source layout and tests stay intact.
- Live-site smoke testing can be added after fixture-based e2e tests pass. It should not become the only proof of gate correctness.

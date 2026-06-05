---
date: 2026-06-05
topic: creator-first-progressive-gate
---

# Creator-First Progressive Gate Requirements

## Summary

Build a browser-extension-based self-control tool that intercepts unconscious entry into social feeds and requires a progressive creation mission before consumption. The first version focuses on YouTube, X, LinkedIn, and Threads web use, with small missions that can grow toward publishable drafts as the user builds completion history.

---

## Problem Frame

The target user has already tried common self-control tactics: app blockers, Screen Time, deleting and reinstalling SNS apps, personal rules, and writing systems. The recurring failure happens before conscious choice: the user opens an SNS site by habit, and once the feed loads, consumption takes over.

This product should not behave like a generic productivity tracker. Its job is to catch the entry moment, insert a small act of creation, and make consumption conditional on that act.

---

## Key Decisions

- **Self-control tool first:** The product is framed around breaking the consumption loop, not around publishing automation or general productivity.
- **Progressive Gate over Hard Gate only:** The first version blocks SNS access until a creation mission is complete, but mission difficulty starts small and grows toward publishable output.
- **Browser extension as the first surface:** The MVP intercepts web visits to YouTube, X, LinkedIn, and Threads before tackling mobile apps or OS-level controls.
- **Posting remains manual:** The tool helps users produce ideas and drafts, but does not auto-post to external platforms in the first version.
- **Consumption budget is deferred:** Earning SNS time through missions is promising, but the first version should prove the gate and mission loop before adding time accounting.
- **Creation proof is the differentiator:** Nearby products use mindful pauses, generic blockers, quizzes, or feed hiding; this product requires saved creation output before consumption.

---

## Actors

- A1. **Self-control user:** A person who wants to create before consuming but habitually opens SNS without conscious intent.
- A2. **Personal brand user:** A self-control user whose creation missions often target LinkedIn, X, or Threads posts.
- A3. **Extension gate:** The browser extension surface that detects protected SNS visits and presents the mission gate.

---

## Requirements

**Gate Behavior**

- R1. The extension must intercept protected SNS domains before the feed becomes available.
- R2. The default restriction must require mission completion before the user can proceed to the requested SNS page.
- R3. The gate must make the required mission clear enough that the user can start without deciding what to do next.
- R4. The user must be able to complete the mission inside the gate flow and then continue to the originally requested destination.

**Progressive Creation Missions**

- R5. The first mission level must accept a small creation act such as one sentence, one idea, one title, or a short note.
- R6. Later mission levels should move toward a post-ready draft when the user repeatedly completes smaller missions.
- R7. Mission difficulty must increase based on completion behavior, not by forcing every new user to write a polished post.
- R8. A mission should produce saved creation material that the user can revisit later.

**Protected Surfaces**

- R9. The MVP must support YouTube, X, LinkedIn, and Threads web access as protected surfaces.
- R10. The user must be able to see which surfaces are protected so the gate does not feel arbitrary.

**Self-Control Experience**

- R11. The product must treat bypass risk as part of the experience, because a user who feels punished may disable the extension.
- R12. The gate must reinforce creator identity without turning the product into a motivational content app.
- R13. The product must preserve a record of completed missions so progress is visible over time.

---

## Key Flows

- F1. Habitual SNS entry
  - **Trigger:** The user opens a protected SNS domain by habit.
  - **Actors:** A1, A3
  - **Steps:** The extension intercepts the request, hides the feed, presents the current mission, records completion, and releases the requested page.
  - **Outcome:** The user creates before consuming.
  - **Covered by:** R1, R2, R3, R4

- F2. Progressive mission growth
  - **Trigger:** The user has completed enough small missions to earn a harder prompt.
  - **Actors:** A1, A2, A3
  - **Steps:** The gate raises the mission from small capture toward a more developed draft while keeping the task understandable.
  - **Outcome:** The user's creation habit matures without making the first session too demanding.
  - **Covered by:** R5, R6, R7, R8

- F3. Post-gate review
  - **Trigger:** The user wants to see what they created through prior gates.
  - **Actors:** A1, A2
  - **Steps:** The user opens their saved mission history and reviews ideas, titles, notes, or drafts.
  - **Outcome:** Gate completions compound into reusable creation material.
  - **Covered by:** R8, R13

```mermaid
flowchart TB
  A[Open protected SNS] --> B[Extension gate]
  B --> C{Mission complete?}
  C -->|No| D[Create idea, sentence, title, note, or draft]
  D --> E[Save creation material]
  E --> C
  C -->|Yes| F[Release requested SNS page]
  E --> G[Mission history]
```

---

## Acceptance Examples

- AE1. Protected visit is blocked before consumption
  - **Covers:** R1, R2, F1
  - **Given:** The user opens YouTube while YouTube is protected.
  - **When:** The page request reaches the extension gate.
  - **Then:** The feed is unavailable until the current creation mission is complete.

- AE2. Small first mission can unlock access
  - **Covers:** R4, R5, F1
  - **Given:** The current mission asks for a short idea.
  - **When:** The user writes one acceptable idea and submits it.
  - **Then:** The gate saves the idea and releases the originally requested SNS page.

- AE3. Mission difficulty grows after repeated completion
  - **Covers:** R6, R7, F2
  - **Given:** The user has completed multiple small missions.
  - **When:** A new protected SNS visit is intercepted.
  - **Then:** The gate can ask for a more developed draft instead of another tiny note.

- AE4. Created material remains available
  - **Covers:** R8, R13, F3
  - **Given:** The user completed several missions this week.
  - **When:** The user opens their mission history.
  - **Then:** The user can see the saved ideas, notes, titles, or drafts created through the gate.

---

## Success Criteria

- The user experiences the product as a guardrail at the moment of unconscious SNS entry.
- A first-time user can complete the smallest mission without needing a polished post idea.
- Completed missions create reusable material, not disposable proof-of-work.
- The product can explain why access is blocked and what action unlocks it.
- The first version validates the creation-before-consumption loop before adding broader blocking systems.
- A reader can distinguish the product from mindful-pause blockers because the unlock condition is creation material, not only intention-setting.

---

## Scope Boundaries

### Deferred for later

- User-selectable restriction modes such as friction-only entry, time delay, and consumption budgets.
- Mobile app blocking for iOS or Android.
- OS-level blocking for native desktop apps.
- Platform API integrations for publishing directly to LinkedIn, X, Threads, or YouTube.
- Social accountability, coaching, streak sharing, and creator community features.

### Outside this product's identity

- A full digital wellness suite with generic screen-time analytics.
- A clinical addiction treatment product.
- A social media scheduler whose main value is automated posting.
- A generic notes app or writing app without the consumption gate.
- A mindful-pause extension that only asks the user to breathe, wait, or state an intention.

---

## Dependencies / Assumptions

- The MVP assumes the browser extension can reliably intercept target web domains before meaningful feed consumption starts.
- The MVP assumes desktop web use is a useful enough first surface even though many SNS habits happen on mobile.
- Mission difficulty rules can start simple, as long as they preserve the path from small creation to publishable draft.
- The product should avoid incentives that make users fabricate low-effort mission completions only to unlock consumption.
- Last-30-days landscape research is directional rather than conclusive: direct competitors are sparse, while adjacent patterns cluster around mindful pauses, hard blockers, challenge blockers, and feed hiding.

---

## Sources / Research

- Last-30-days raw research export reviewed in session. Its ranked evidence was weak for direct competitors, but its supplemental landscape identified adjacent products and recent Reddit launch signals.
- Adjacent mindful-pause products: [one sec](https://one-sec.app/browser-extension), [DoomScrollingFix](https://www.doomscrollingfix.com/), and [Intention](https://www.getintention.com/).
- Adjacent blocker and feed-hiding patterns: [StayFocusd](https://extpose.com/ext/40655/en-US), [VanishFeed](https://vanishfeed.com/), and News Feed Eradicator-style extensions.
- Closest recent direct signal: a Reddit launch describing a daily X posting goal blocker with first-post unlock behavior.

---

## Outstanding Questions

### Deferred to Planning

- Which browser extension platform and browser target should the MVP use first?
- How should the extension store mission history locally or remotely?
- What counts as a valid mission completion without making the gate easy to fake?
- How should the extension handle already-open SNS tabs and navigation inside a protected domain?

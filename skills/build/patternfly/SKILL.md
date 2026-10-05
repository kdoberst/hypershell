---
name: patternfly
description: >
  Implement UI with PatternFly 6 using HyperShell conventions. Use when
  building or changing web-console, gateway-management-ui, or
  operational-dashboard-ui screens. Not for UI audits - use ui-standards.
---

# PatternFly Implementation

Practical guidance for building UI with PatternFly 6. Normative requirements live in `specs/standards/ui/patternfly.spec.md`; audits use `skills/review/ui-standards`.

## Build completion contract

For every new or materially changed production page with an approved mockup:

1. Create the production story while creating the page. The story is a required
   implementation file, not later verification work.
2. Read and execute `skills/build/ui-build-gate/SKILL.md` after the story and
   page render together.
3. Continue fixing production code and repeating the gate until
   `visual_parity_gate.py validate` exits zero.

Do not send a final implementation report while this contract is pending. Code
without the production story and validated parity manifest is not an
implemented UI feature. Only an external failure after safe recovery attempts
permits a `Blocked` handoff.

If image inspection identifies any mismatch, edit the implementation in the
current task and rerun the complete capture/inspection loop. Never convert a
known mismatch into a handoff note. Unrelated test, typecheck, lint, SDK, or
backend failures do not stop this visual correction loop.

Live session or API dependencies are not blockers. Read
`skills/build/ui-build-gate/references/deterministic-story-harness.md`, mock the
runtime boundary in Storybook, and continue. Refactor the production page into
a hook/container plus production view component when that is the cleanest seam.

## Research Order

When investigating how to implement something, follow this order:

1. **In-repo docs** - `specs/standards/ui/`, canonical implementations in `packages/gateway-management-ui/`, `packages/operational-dashboard-ui/`, and `components/web-console/app/`
2. **PatternFly MCP** - `user-patternfly-docs` for component APIs, props, patterns, and accessibility notes
3. **PatternFly website** - https://www.patternfly.org when MCP is insufficient or not available
4. **Other** - only after the above (team conventions, issue history, external references)

Search by purpose and rendered result, not filename alone.

## Component Selection

Use PatternFly design guidelines to pick the right building block:

- **Components** - base interactive and layout primitives
- **Patterns** - composed solutions for common flows (forms, tables, wizards, etc.)
- **Extensions** - PatternFly ecosystem add-ons where applicable
- **Component groups** - higher-level compositions for complex data display and navigation

Follow reuse order `UI-PF-05`: existing HyperShell shared component, then applicable PatternFly component or documented pattern, then composition of PatternFly primitives, then one new shared component with admission evidence.

Do not build custom markup when a PatternFly component, pattern, or composition covers the need (`UI-PF-01`).

## Styling

Use PatternFly design tokens and utility classes instead of custom CSS when they cover the need (`UI-PF-03`):

- Semantic tokens: `--pf-t--global--*`; component tokens: `--pf-v6-c--*`
- PatternFly layout, spacing, and typography utilities before writing new rules
- CSS Modules only for product-specific layout gaps tokens do not cover

No Tailwind, Bootstrap, MUI, Sass, or CSS-in-JS.

## Accessibility

PatternFly defaults are a starting point, not sufficient for WCAG compliance (`UI-PF-09`).

- Provide explicit `aria-label`, `aria-labelledby`, or `aria-describedby` when defaults are vague or missing
- Icon-only controls always need a localized `aria-label` via `react-intl`
- Do not rely on PatternFly's built-in label text without verifying it matches the context
- Verify each component exposes the correct ARIA `role` for its purpose. Check the component's accessibility docs (PatternFly MCP) for what PatternFly sets by default; if the role is missing or wrong for the use case, set it explicitly so assistive technologies understand the object's purpose
- `Alert` used as a warning or error: confirm `role="alert"` is present. Add it when PatternFly does not set it or the default role does not match intent. For dynamically appearing toast alerts, use `AlertGroup` with `isLiveRegion` per PatternFly guidance

## Storybook visual parity

For the executable workflow, read and execute
`skills/build/ui-build-gate/SKILL.md`.
The sections below define PatternFly-specific review criteria; they do not
replace the gate or authorize handoff without its evidence manifest.

### Execution invariant

For a page with an approved mockup, visual parity is part of implementation,
not a final-report option. A production story that only mounts the component
without its required providers, deterministic fixtures, and reachable states
does not satisfy the story requirement. Build the story harness before taking
captures. If the harness cannot render without live services, fix the harness
or the production composition first.

The agent MUST remain in the implementation loop until the four captures have
been opened with `view_image` and reviewed. Never send a final response,
status update claiming implementation, or `Implemented, incomplete` handoff
while this evidence is missing. A failed Storybook build, blank story,
loading story, missing provider, or nondeterministic story is an active build
failure and requires code changes or safe recovery attempts.

When implementing a UI page or materially changing a UI component:

- Keep the approved shell-free `Parity/...` mockup story as the visual target.
  Do not compare against the full-shell `Mockups/...` design-review story.
- Add or update a Storybook story for the real production component. Do not use
  a static duplicate that can drift from production code.
- Give the mockup and production stories matching names for equivalent states
  and feed both stories deterministic equivalent fixtures.
- Capture both stories at the same desktop and narrow viewport sizes. The check
  SHALL run in Storybook and SHALL NOT require a running application, live API,
  or deployed environment.
- Compare page structure, section order, page-owned chrome, background treatments,
  spacing, typography hierarchy, controls, status treatments, and responsive
  behavior.
- Treat visual differences as build findings. Fix the implementation or update
  the approved mockup/spec when the difference is intentional; do not silently
  accept drift.
- Do not report the page or component as complete until the production story
  and approved mockup story have matching desktop and narrow viewport captures
  reviewed for parity.
- A passing TypeScript build, lint run, or Storybook build does not satisfy the
  visual-parity gate.

Required UI handoff checklist:

- [ ] Approved mockup story exists.
- [ ] Production component story exists.
- [ ] Equivalent states and deterministic fixtures are present.
- [ ] Desktop and narrow viewport captures were compared.
- [ ] Intentional differences are documented.

Completion gate:

- Do not declare a UI task complete until every checklist item is satisfied.
- A new or materially changed production page or component SHALL include a production Storybook story rendering the real production code.
- The story SHALL expose the default state and every materially different state implemented by the task with deterministic fixtures.
- Run the Storybook story build before reporting completion.
- If an approved mockup exists, capture and compare production and mockup stories at desktop and narrow widths before reporting completion.
- The comparison SHALL verify parity in page structure, section order, content and labels, design and colors, background treatments, spacing, typography hierarchy, controls, icons, status treatments, navigation, accessibility affordances, and responsive stacking.
- Treat any unexplained difference in those surfaces as an implementation gap. Do not report completion until the production story matches the mockup or the owning spec documents the intentional difference.
- Report the story path, story states, build result, and visual comparison result in the handoff.
- A TypeScript build, lint pass, test pass, or Storybook build without the required story and visual comparison does not satisfy this gate.

## Mandatory completion evidence

The screenshot comparison is a hard stop, not advisory evidence. Both the
production implementation and the approved mockup MUST be rendered by
Storybook. Do not compare source code, a live application, a static HTML page,
or a different preview surface.

Before reporting completion, capture and inspect these exact pairs:

- production Storybook story vs mockup Storybook story at the desktop viewport;
- production Storybook story vs mockup Storybook story at the narrow viewport.

Inspection means calling the `view_image` tool on all four local capture files
and reviewing the rendered images, not comparing source code or confirming that
the files exist. If `view_image` has not been called for all four captures, the
gate remains incomplete and work must continue.

Treat a missing, blank, loading, wrong-state, or structurally non-equivalent
capture as a failed gate. Compare layout, colors, spacing and padding,
sectioning, hierarchy, content types, controls, status treatments, navigation,
accessibility affordances, and responsive behavior. Do not require identical
fixture values, resource names, counts, timestamps, or other data-dependent
content. Fix the implementation, fixtures, story, or owning spec and repeat
the captures. Do not report completion while the pairwise review has an
unresolved structural or visual difference.

Do not report a UI build as complete until every applicable item below is
explicitly `Verified` or `Blocked` with a reason. Treat `Pending` as
incomplete, even when TypeScript, lint, tests, or the Storybook build pass.

- [ ] Production Storybook story path recorded.
- [ ] Approved mockup story path recorded, when a mockup exists.
- [ ] Production and mockup stories render equivalent states with deterministic fixtures.
- [ ] Desktop captures reviewed for structure, content, styling, controls, navigation, accessibility affordances, and responsive behavior.
- [ ] Narrow captures reviewed for stacking, overflow, controls, content, and accessibility affordances.
- [ ] Every visual difference is fixed or documented as an intentional spec-backed difference.
- [ ] Storybook build result recorded.
- [ ] Remaining blockers and untested behavior are stated in the handoff.

The handoff MUST include the four Storybook capture paths, viewport dimensions,
story ids, and a pairwise review result. `Complete` is forbidden when any of
these fields is missing.

The final response SHALL use one of these statuses:

- `Complete` only when all required evidence is verified and the manifest
  validator exits zero.
- `Blocked` only when an external failure prevents the gate after safe recovery
  attempts.

Pending evidence is not a terminal status. Continue implementation.

## Boundaries

| Need | Use instead |
|------|-------------|
| Normative requirements (`SHALL`, `UI-PF-*`) | `specs/standards/ui/patternfly.spec.md` |
| PR audit, acceptance criteria | `skills/review/ui-standards` |
| Application/domain logic | No PatternFly imports (`hexagonal-architecture.spec.md`) |

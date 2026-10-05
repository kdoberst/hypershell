---
name: web-console-ui-spec
description: >
  Design HyperShell web-console UI from a product spec, including a standalone
  mockup and Storybook preview, using existing flows, UI standards, PatternFly,
  and repository components.
---

# Web-console UI specification and preview

Use this skill when a web-console spec needs a UI design, mockup, or preview.
It complements `skills/plan/spec`; it does not replace the product contract.

## Production implementation completion contract

When the request includes production code, create the production Storybook
story in the same implementation pass as the page. Do not defer the story to
verification or handoff. Then read and execute
`skills/build/ui-build-gate/SKILL.md` and continue the code/capture/inspect loop
until `visual_parity_gate.py validate` exits zero.

Do not send a final implementation report while the production story, four
captures, image inspection, comparison, fixes, or validated manifest is
pending. Code without that evidence is not an implemented production UI.
Return `Blocked` only for an external failure after safe recovery attempts.

If inspection finds a mismatch, edit production code in the current task and
repeat capture and inspection. Do not report the mismatch as remaining work.
Unrelated validation failures do not authorize stopping the parity loop.

Live session or API dependencies are not blockers. Read
`skills/build/ui-build-gate/references/deterministic-story-harness.md`, create
the deterministic Storybook harness, and continue the parity loop.

## Before design or implementation

Read:

- `CLAUDE.md`
- `skills/build/patternfly/SKILL.md`
- `skills/review/ui-standards/SKILL.md`
- `skills/plan/spec/SKILL.md` when the task includes spec work
- `skills/web-console/ui-spec/ui-conventions.md`

Inspect:

- the relevant section of `specs/web-console/user_flows.md`;
- relevant files under `specs/web-console/personas/`;
- related `specs/web-console/*.spec.md` files;
- current routes, composition roots, components, messages, tests, and stories;
- canonical components in `packages/gateway-management-ui/` and
  `packages/operational-dashboard-ui/`;
- existing terminology, statuses, colors, icons, layouts, and interactions by
  rendered purpose.

Resolve the intended user, task, entry, exit, constraints, known facts, and
open decisions. Ask one concise question at a time when an unresolved choice
materially changes scope, interaction, authorization, accessibility, or
terminology. Do not ask for information already established by the repository.
If flow and persona conflict, surface the conflict.

## Design rules

- Design only the information, controls, navigation, and states needed for the
  user's task and next decision. Do not add speculative or decorative UI.
- Verify page entry, primary action, and exit against the user flow. Include the
  navigation needed to complete the flow.
- Use this reuse order: existing HyperShell component; PatternFly 6 component
  or documented pattern; composition of PatternFly primitives; new shared
  component only when repository search shows a real gap.
- Use existing terminology, status vocabulary, semantic colors, icons, spacing,
  responsive behavior, navigation, and destructive-action patterns.
- Use PatternFly tokens/utilities before CSS Modules. Do not use Tailwind,
  Bootstrap, MUI, Sass, CSS-in-JS, or ad hoc colors.
- Keep domain logic, SDK imports, telemetry, infrastructure, and live services
  out of mockups. Use deterministic static data.
- Design all reachable states: loading, empty, success, validation, error,
  partial failure, permission, recovery, and destructive states as applicable.

## Mockups

- Before editing JSX, read
  [`references/patternfly-mockup-implementation.md`](references/patternfly-mockup-implementation.md),
  inspect existing HyperShell components, and map each visible structure and
  interaction to a reused component or documented PatternFly component/pattern.
  Do not start markup until every item has a selection.
- Store page mockups in `specs/web-console/mockups/`, separate from production
  code. Start from the shared mockup template and reuse shared mockup elements.
- For every page mockup, read and follow
  [`references/mockup-story-structure.md`](references/mockup-story-structure.md).
- Export one `<Name>PageSurface` containing the page header, visible title,
  description, page sections, owned background, spacing, and feature content.
  Do not place shared masthead, global navigation, user menu, skip link, or
  outer application shell inside that component.
- Build every full-page surface with two explicit PatternFly regions:
  `PageSection data-page-region="header" variant="default"` owns the visible
  title, description, and page actions; `PageSection data-page-region="body"
  variant="secondary" isFilled` owns the page content. Keep these regions in
  the page surface rather than its story or shell wrapper. Change a variant
  only when the owning spec explicitly defines another treatment.
- Create both story surfaces from the same page-owned surface component:
  `Mockups/...` stories include the shared shell for stakeholder design review;
  `Parity/...` stories omit shared shell chrome for production comparison.
- Wrap `Parity/...` stories in the shared `MockupParityFrame`. Wrap
  `Production/...` stories in the equivalent shell-free PatternFly `Page`.
  Neither wrapper may inject a title, `PageSection`, background, or padding.
- Both story surfaces must expose the same state names and deterministic
  fixtures. Test the primary interaction when practical.
- Keep mockup code independent of production page implementations.
- After production implementation, add a colocated Storybook story that renders
  the real production component under `Production/...` with deterministic
  fixtures and the same state names as `Parity/...`.
- Compare `Parity/...` against `Production/...` at the same desktop and narrow
  viewports. Never use the full-shell `Mockups/...` story for component parity.
- Review only the task-owned surface: page structure, section order, owned
  title/header, background treatments, spacing, typography hierarchy, controls, status
  treatments, and responsive stacking. Compare shell chrome separately only
  when the task changes the shell.
- Document every intentional visual difference in the owning spec before the
  production story is considered complete.
- Run the mockup PatternFly checker on every created or changed page-mockup
  TSX/CSS file:

  ```bash
  python3 skills/web-console/ui-spec/scripts/check_mockup_patternfly.py <files...>
  ```

  Fix every finding before preview or handoff. Do not suppress findings by
  replacing PatternFly with different custom markup.

## Storybook parity gate

Read and execute the authoritative workflow in
`skills/build/ui-build-gate/SKILL.md`.
This skill owns design and mockup requirements; it does not own completion of
the visual build gate.

### Non-bypassable execution rule

This gate is executed during the build task. It is not acceptable to create a
placeholder production story and defer its providers, fixtures, states,
captures, or visual review to the handoff. The production story must render
the real component through a deterministic application harness equivalent to
the mockup harness. Missing providers, live API dependence, blank output,
loading output, or absent state coverage are implementation failures.

The task remains active until all four captures exist, `view_image` has been
called for all four in the current task, and each pair has been reviewed. Do
not send a final response or an `Implemented, incomplete` status merely
because implementation code exists; continue the build loop. The only valid
terminal outcomes before parity are a completed gate or an external blocker
after safe recovery attempts.

This gate is a mandatory implementation stop. It is not a recommendation and
cannot be satisfied by a Storybook build alone.

Treat this gate as part of implementation. Continue working until it passes.
Use `Blocked` only when an external failure prevents capture or image
inspection after all safe recovery attempts.

- A UI feature SHALL have an approved `Parity/...` mockup story and a
  `Production/...` story. The full-shell `Mockups/...` story is design-review
  evidence, not parity evidence.
- The two stories SHALL expose matching names for materially different states.
- The two stories SHALL use equivalent deterministic data and the same theme,
  parity frame, viewport, and localization setup. Neither parity story SHALL
  render shared application-shell chrome unless the task changes that chrome.
- Visual captures SHALL be taken for at least one desktop and one narrow
  viewport. The captures MAY use Storybook test-runner, Playwright, or an
  equivalent screenshot tool.
- Both sides of every comparison SHALL be captured from Storybook: the
  production Storybook story and the approved mockup Storybook story.
- The agent SHALL open all four local captures with `view_image` and inspect
  the rendered images. File existence, source inspection, or a successful
  screenshot command is not visual review.
- Capture the same named state, deterministic fixture, theme, parity frame, and
  viewport on both sides.
- The production page SHALL NOT be considered built until the production and
  mockup captures have been compared at both viewport sizes.
- A TypeScript build, lint pass, or Storybook build SHALL NOT substitute for
  the screenshot comparison.
- A production story SHALL NOT be accepted solely because the TypeScript build
  passes; the story comparison SHALL be reviewed or automated with an approved
  visual-diff threshold.
- A capture that is blank, still loading, uses the wrong state, or comes from
  the running application does not count as evidence.
- If all four captures have not been opened with `view_image` in the current
  task, the parity gate is pending. Do not hand off by merely calling the task
  incomplete; continue to capture and inspect them.
- Any unexplained production/mockup difference blocks completion. Continue
  implementation until the difference is fixed or the owning spec documents it
  as intentional.
- Compare visual and interaction structure, not literal fixture values.
  Resource names, counts, timestamps, status details, and other data-dependent
  values MAY differ when both stories render the same content type, hierarchy,
  state treatment, and control layout.

## Feedback and visual references

Before editing a mockup in response to user feedback or a visual reference:

1. Check the request against PatternFly guidance, UI standards, and
   `ui-conventions.md`.
2. Check existing mockups and shared components for the same pattern, including
   layout, status treatment, actions, icons, labels, and responsive behavior.
3. If the request deviates, warn the user, explain the mismatch, and offer a
   convention-aligned alternative. Ask before proceeding when the deviation
   changes a material product or interaction decision.

After an approved change:

- update the mockup and stories;
- update the owning spec and `specs/web-console/user_flows.md` when requirements,
  terminology, actors, or states change;
- reuse or extract a shared component when the pattern is reusable;
- update `ui-conventions.md` only when the decision establishes a durable
  product-wide convention.

Do not silently override established conventions with a visual reference or
user preference.

## Production handoff

Production UI belongs under `components/web-console/app/features/` unless
repository evidence supports a canonical package. Production code may refine
mockup structure, component choices, responsiveness, accessibility,
localization, and application integration. The resulting browser experience
must remain recognizably consistent with the approved mockup. Mockup PatternFly
choices are recommendations, not code to copy verbatim; production code must
follow repository UI standards and technical boundaries.

Report changed files, reused or newly shared components, available states,
unresolved decisions, and checks run. Do not report completion while a major
product decision remains open or the preview cannot build.

## Mandatory completion gate

Before reporting completion, stop and verify the following in order:

1. The production Storybook story renders the real production component.
2. The approved mockup Storybook story renders the equivalent state.
3. Desktop captures exist for both stories and have been compared.
4. Narrow captures exist for both stories and have been compared.
5. Every visual difference is fixed or documented by the owning spec.

If any item is false, continue working. Do not send a final response or report
`Implemented, incomplete` for missing stories, captures, `view_image` review,
or unresolved parity differences.

- Do not report a web-console UI task complete until the production Storybook story exists and renders the real production component.
- Add matching deterministic stories for the default state and every materially different state implemented by the task.
- Run the production Storybook build before reporting completion.
- If an approved mockup exists, capture both stories at desktop and narrow widths and compare them before reporting completion.
- The comparison SHALL verify parity in page structure, section order, content and labels, design and colors, background treatments, spacing, typography hierarchy, controls, icons, status treatments, navigation, accessibility affordances, and responsive stacking.
- The comparison SHALL NOT require identical fixture values. It SHALL require
  equivalent layout, colors, padding, sectioning, content types, hierarchy,
  controls, status treatments, and responsive behavior.
- Treat any unexplained difference in those surfaces as an implementation gap. Do not report completion until the production story matches the mockup or the owning spec documents the intentional difference.
- Treat missing stories, missing states, failed builds, or unreviewed visual differences as an active implementation blocker. Continue implementation; report `Blocked` only for an external failure after safe recovery attempts.
- Include story paths, state names, Storybook build results, and visual-comparison results in the final handoff.

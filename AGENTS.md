# HyperShell agent rules

## Mandatory web-console completion gate

For every new or materially changed production page with an approved mockup:

1. Create a production Storybook story that renders the real production
   component with deterministic mocked session, API, query, and loader data.
2. Read and execute `skills/build/ui-build-gate/SKILL.md`.
3. Capture and inspect the shell-free `Production/...` and `Parity/...` stories
   at desktop and narrow viewports. Never compare component work against the
   full-shell `Mockups/...` design-review story.
4. Fix every unexplained mismatch and repeat capture and inspection.
5. Run `visual_parity_gate.py validate` successfully before any final response.

Do not report implementation, summarize changes, stop after lint/typecheck, or
hand off remaining work before this gate passes. Missing stories, difficult
mocking, live-data dependencies, failed stories, and visual mismatches are
implementation work. Refactor or mock them and continue. Unrelated lint,
typecheck, SDK, test, or backend failures do not authorize skipping this gate.
Return `Blocked` only when an external failure prevents the gate after safe
recovery attempts.

Shell-free page parity excludes only global application chrome. It includes the
visible page title, description, page sections, page-owned background, padding,
and feature content. Never compare or build a content-only page fragment.

Production routes/containers must load dynamic UI data from real application
hooks, loaders, and composition adapters. Production views receive typed data
props. Only Storybook stories and test modules may supply fixtures or named
scenarios. Run `check_production_data_boundary.py` before visual capture; never
ship mockup scenario selectors or hard-coded resource data in production.

For mockup creation, read
`skills/web-console/ui-spec/references/patternfly-mockup-implementation.md` and
run `skills/web-console/ui-spec/scripts/check_mockup_patternfly.py` on every
changed mockup TSX/CSS file. Do not replace PatternFly components, patterns,
layouts, or utilities with custom HTML or CSS.

## Spec-to-mockup requirement

When a feature spec describes a new or materially changed visual web-console
page and includes an approved screenshot or visual reference:

1. Create or update the corresponding repository mockup under
   `specs/web-console/mockups/`.
2. Treat the mockup as part of the spec deliverable, not optional later
   implementation work.
3. Add or update the mockup Storybook story and required styles.
4. Run `check_mockup_patternfly.py` for every changed mockup TSX/CSS file.
5. Reference the mockup story and source visual reference in the feature spec.
6. Do not finalize the spec until the mockup exists and the mockup checks pass.

A visual page request requires both artifacts:

- the written feature spec
- the repository mockup and Storybook design-review story

## Repository conventions

Read `CLAUDE.md` before implementation and follow its repository commands and
critical conventions.

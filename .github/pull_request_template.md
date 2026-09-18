<!--
LLM / agent instructions when creating a PR from this template
==============================================================
When a human asks to "create a PR", "open a PR", or similar:

1. Read THIS file and fill every section below. Do not invent a different PR body shape.
2. Derive content from the branch diff, commits, linked Jira/specs, and related open PRs.
3. Prefer scan-first prose: short bullets, bold only the words a reviewer must notice.
   Keep impact icons (**🚨 HIGH** / **⚠️ MEDIUM** / **✅ LOW**) and use **🚨 Yes** for breaking changes.
4. Never leave instructional placeholders or HTML comments in the published PR body.
   Replace defaults like "None", "N/A", and lone "*" with real content, or keep "None"/"N/A" when accurate.
5. Do not dump file lists or commit logs into Summary / Changes with impact. Put deep detail in Details.
6. Novelty and risk are different: first-in-repo techniques go in "New to this repo"; blast radius goes in "Changes with impact".
7. If unsure whether something is new to the repo, search the codebase before claiming novelty or writing "None".
8. Keep the rendered description scannable: Summary + New to this repo + impact bullets should be enough without opening Details.
-->

## Summary
<!--
Intent: 30-second read so a human can decide relevance without opening the diff.

Fill:
  * Problem: what is wrong or missing today (user/system impact), 1-2 sentences
  * Fix: what this PR does at a high level, 1-2 sentences (outcomes, not file names)
  * Alternatives considered: other options rejected and why, 1-2 sentences, or "None"
  * Breaking change: mark Yes or No.
    - If No: `**Breaking change?** No`
    - If Yes: `**Breaking change?** 🚨 **Yes** - <impact and migration/rollback in 1-2 sentences>`
      The 🚨 and bold Yes are required so scanners catch it immediately.

Style: Bold the few words a scanner must catch (resource names, behaviors, risk words).
Do not put novelty callouts, test plans, or file inventories here.
-->
* **Problem:**
* **Fix:**
* **Alternatives considered:** None

**Breaking change?** No
<!-- If Yes, replace the line above with: **Breaking change?** 🚨 **Yes** - <impact and migration/rollback> -->

## New to this repo
<!--
Intent: Surface first-time techniques so the team can learn and discuss, even when impact is LOW.

Include when this PR introduces something not previously used in the repo, for example:
  * CSS/HTML APIs (e.g. color-mix(), container queries)
  * Library features or patterns new to this codebase
  * New architectural approaches, contracts, or operational practices

Rules:
  * Search the repo before listing an item; only claim "new" if it is absent or unused elsewhere.
  * One short bullet per item: name the thing, then why it was used.
  * Non-blocking by default. If discussion is required before merge, ALSO add a bullet under Questions for discussion.
  * If nothing qualifies, leave exactly: * None
  * Do not restate ordinary feature work that only uses existing patterns.

Examples:
  * `color-mix()` for translucent text on theme backgrounds
  * First use of TanStack Query `select` for derived list filtering
-->
* None

## Tracking
<!--
Intent: Link work tracking so reviewers can verify scope.

Fill with Jira (or equivalent) using "Fixes ..." / "Relates to ..." and a URL when known.
If no tracker applies, write "None".
-->
<!-- Fixes [Jira-123](https://...) -->

### Specs and other PRs

<details>
<summary>Related specs and dependent PRs</summary>

<!--
Intent: Show contract and merge-order context without cluttering the main description.

Fill bullets for:
  1) Spec paths changed and what each change did (path => summary, include ticket if known)
  2) Other open PRs this depends on, blocks, or shares contracts with

If neither applies, leave "* None" inside this details block.
Do not paste full spec text here; link paths and summarize.
-->

* None

</details>

## Components changed
<!--
Intent: Help area owners decide whether they need to review.

List component directories or major areas only (e.g. api-server, control-plane, gateway-management-ui).
No file paths, no per-file commentary, no "why" - that belongs in Changes with impact or Details.
If the change is repo-wide docs/CI only, say so in one bullet.
-->
*

## Changes with impact
<!--
Intent: Triage by blast radius. Answer "what changed that could hurt us?" in one pass.

Each bullet: one sentence, human-readable outcome, no file dumps.
Prefix every bullet with exactly one of these labels (icons are required for scanning):

  * **🚨 HIGH:** Schema / breaking API / auth-RBAC / data migration / security-sensitive behavior
  * **⚠️ MEDIUM:** API additions, major UI refactor, new cross-component contract, notable behavior change
  * **✅ LOW:** Styling, minor refactor, docs, test-only, isolated non-behavioral cleanup

Order bullets HIGH then MEDIUM then LOW.
Do not use this section for first-in-repo learning callouts (use New to this repo).
Do not duplicate Verification checklists here.

Example:
  * **🚨 HIGH:** Renamed admin role from `my-admin` to `our-admin`
  * **⚠️ MEDIUM:** Added pets API endpoint
  * **✅ LOW:** Changed primary color from blue to purple
-->
*

## Verification
<!--
Intent: Evidence the author already checked beyond what CI always runs.

Check boxes that are true for this PR. Leave unchecked items that are still TODO.
Add extra bullets only for manual or environment-specific checks not covered by CI lint/unit tests
(e.g. Kind smoke, screenshot review, migration dry-run).
Do not list "ran make lint" or other CI-default jobs.
-->
- [ ] Unit/integration tests created or updated
- [ ] Error paths considered and addressed
- [ ] Code changes match spec or acceptance criteria
- [ ] Code changes match Jira

## Screenshots / video
<!--
Intent: Visual proof for UI changes.

If UI-visible: attach images/video (or links) and a one-line caption of what to look at.
If not UI-visible: leave exactly N/A.
-->
N/A

## Questions for discussion
<!--
Intent: Explicit pre-merge discussion items only.

Use for open decisions, tradeoffs needing team input, or risky choices that should be acknowledged.
Novelty/learning without a decision belongs in "New to this repo", not here.
If a new technique also needs approval, list it in BOTH sections.
If nothing needs discussion, leave exactly: * None
-->
* None

------

## Details

<details>
<summary>Technical details (for humans and bots)</summary>

<!--
Intent: Deep context for careful human review and for LLMs that should understand the change without reading every file.

Include as needed:
  * Design choices and why alternatives were rejected (expand beyond Summary)
  * Edge cases, failure modes, and rollback notes
  * Important interfaces, schemas, or config contracts touched
  * Migration steps and operational notes
  * Pointers to the most important files or packages (sparingly)

Keep Summary and Changes with impact short by moving narrative here.
Do not paste large code blocks; summarize and point to paths.
-->

</details>

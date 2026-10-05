---
name: full-stack-pipeline
description: >
  Autonomous workflow for implementing spec-driven changes across the HyperShell
  platform. Orchestrates gap analysis, wave-based execution, and cross-component
  integration. Use when: "implement this spec", "build this feature end-to-end",
  "run the pipeline", "gap analysis", "full-stack change".
---

# Full-Stack Pipeline

Implement spec-driven changes across all HyperShell platform components using a wave-based pipeline.

## UI completion contract

For web-console UI, create the production Storybook story in the same wave and
implementation pass as the production component. Before any completion report,
read and execute `skills/build/ui-build-gate/SKILL.md` and continue iterating
until `visual_parity_gate.py validate` exits zero. Pending parity evidence is
not a terminal status. Return `Blocked` only for an external failure after safe
recovery attempts.

If inspection finds a mismatch, edit production code in the current task and
repeat capture and inspection. Do not report the mismatch as remaining work.
Unrelated validation failures do not authorize stopping the parity loop.

Production data and Storybook fixture data MUST remain separate. Read
`skills/build/ui-build-gate/references/deterministic-story-harness.md`. Runtime
routes/containers load every dynamic value from real application hooks,
loaders, and composition adapters; production views receive typed data props;
stories alone supply deterministic fixtures. Run
`check_production_data_boundary.py` before visual capture. A production view
driven by mockup scenario names or hard-coded resource data is not implemented.

## User Input

```text
$ARGUMENTS
```

## The Pipeline

Changes flow downstream in a fixed dependency order:

```
Spec (data-model.spec.md)
  └─► API (openapi/*.yaml)
        └─► SDK Generator
              ├─► Go SDK (types, builders, clients in components/sdk-go/)
              └─► TypeScript SDK (types, clients in components/sdk-typescript/)
                    ├─► BE  (plugins/*/model, handler, dao, service, migration)
                    ├─► CLI (cmd/hypershell/*/cmd.go commands)
                    ├─► gRPC (proto → generated stubs → grpc_handler, grpc_presenter)
                    └─► CP  (watcher, reconciler)
```

Each stage depends on the stage above it being settled.

## Workflow Steps

### Step 1 -- Read the Spec

Read the relevant spec in full. Extract:
- All entities and their fields
- All relationships and API routes
- Design decisions

For any spec that includes a web-console UI component, check
`specs/web-console/mockups/` for the corresponding approved mockup and read
its stories and relevant shared components before implementing the UI. Treat
the mockup as the visual and interaction reference: the browser experience
SHOULD remain recognizably consistent with it. Mockup code is not production
code to copy verbatim. The implementer MAY refine the structure, component
selection, responsive behavior, accessibility, localization, and application
integration to fit the production application's needs. PatternFly components
shown in the mockup are recommendations; production implementation SHALL
follow the repository's UI standards and the application's technical
boundaries.

For every new or materially changed web-console page:
- Add a production Storybook story that renders the real production component.
- Ensure the approved mockup story exists; create it before production implementation when it does not.
- Expose matching story names and equivalent deterministic fixtures for every materially different state.
- Capture the mockup and production stories at the same desktop and narrow viewport sizes.
- Compare the captures. Treat any unintended visual difference as an implementation gap.
- Do not mark the UI work complete until the captures match, or the owning spec documents each intentional difference.

This is the **desired state**. Everything else is measured against it.

### Step 2 -- Gap Analysis

Compare the spec against the current state of the code. Check all three directions for every Kind:

1. Spec ERD → `model.go` - spec says field exists; is it in the model?
2. `model.go` → Spec ERD - model has a field; is it documented in the spec?
3. OpenAPI `required[]` → Spec ERD - OpenAPI marks it required; does the spec agree?

| Component | What to check |
|-----------|---------------|
| **API** | Does `openapi/*.yaml` have all spec entities, routes, and fields? Check schema `required[]` arrays field-by-field. |
| **SDK (Go)** | Do generated types/builders/clients exist in `components/sdk-go/` for all spec entities? |
| **SDK (TS)** | Do generated types/clients exist in `components/sdk-typescript/` for all spec entities? |
| **BE** | Read `plugins/<kind>/model.go` for every Kind. Compare field-by-field against the Spec. |
| **CLI** | Does `hypershell` implement every route marked ✅ implemented in the spec CLI table? Check `components/cli/cmd/hsctl/*/cmd.go`. |
| **gRPC** | Do proto definitions cover all fields? Do handlers and presenters exist? |
| **CP** | Does the watcher subscribe to all Kinds? Does the reconciler handle all events? |

Produce a gap table:

```
ENTITY          COMPONENT   STATUS      GAP
Fleet           API         present     --
Gateway.phase   SDK (Go)    missing     no Phase field in Gateway type
Gateway.phase   BE          missing     no phase field in model
Gateway         CLI         partial     get/list implemented, delete missing
```

### Step 3 -- Break Into Waves

**Wave 1 -- Spec consensus** (no code; human approval)
- Confirm gap table is complete and agreed upon
- Freeze spec for this run

**Wave 2 -- API** (gates everything downstream)
- Update `openapi/*.yaml` for all new entities and routes
- Register routes in `routes.go`; add handler stubs
- Security gate: new routes use `environments.JWTMiddleware` (when auth enabled)
- Acceptance: `make test`, `make binary`, `make lint` clean

**Wave 3 -- SDK** (gates BE, CLI)
- Run SDK generator against updated `openapi.yaml`:
  ```bash
  cd scripts/sdk-generator
  go run . --spec ../../components/api-server/openapi/openapi.yaml \
           --go-out ../../components/sdk-go \
           --ts-out ../../components/sdk-typescript
  ```
- Commit generated types, builders, client methods (both Go and TypeScript)
- Verify nested resource paths for project-scoped resources
- Acceptance: `go build ./...` clean in sdk-go; TypeScript compiles

**Wave 4 -- BE + gRPC** (parallel after Wave 3)
- BE: migrations, DAOs, service logic, gRPC presenters
- gRPC: proto updates, `make proto`, handler/presenter implementation
- Security gate: all handler paths check user token (when auth enabled); no tokens in logs
- Acceptance: `make test`, `go vet ./... && golangci-lint run` clean

**Wave 5 -- CLI** (parallel after Wave 3)
- Implement all planned commands from spec CLI table
- Commands go in `components/cli/cmd/hsctl/{verb}/{resource}/cmd.go`
- Follow existing patterns: create, get, list, delete
- Use SDK client for all API calls
- Acceptance: CLI commands work against running API server

**Wave 6 -- CP** (after Wave 4)
- Watcher subscription for new Kinds
- Reconciler logic for new resources
- Acceptance: `go build ./...`, `go vet ./...` clean

**Wave 7 -- Integration**
- End-to-end smoke test in Kind cluster (`make kind-api-server-up` / `make kind-control-plane-up`) or OpenShift (`/deploy-cluster`)
- Test CLI commands against deployed API
- Verify CRUD on all affected Kinds via both API and CLI
- Run e2e test suite: `E2E_INFRA_DRIVER=kind bash tests/e2e/e2e-openshell.sh`
  (OpenShift: `E2E_INFRA_DRIVER=openshift`; pull-request CI is the ephemeral
  PR environment workflow. The legacy `components/pr-test/e2e-openshell.sh`
  script has been removed.)

For any wave containing web-console UI work, completion is also gated on the
Storybook visual-parity check above. A TypeScript build, lint pass, or Storybook
build alone is insufficient.

#### Mandatory Storybook screenshot hard stop

Read and execute `skills/build/ui-build-gate/SKILL.md` after the production
component and its production story render together. This pipeline must wait
for its terminal state. Do not mark
the UI wave complete unless `visual_parity_gate.py validate` exits zero for
the current task's manifest. Include that manifest path in the wave handoff.

This is an interactive implementation gate, not a post-build report or CI
check.

The production story is not evidence unless it renders the real production
component with deterministic providers and fixtures. A placeholder story,
story that throws because a provider is absent, story that waits on a live
API, or story that covers only the default state is a failed implementation
and must be fixed before capture.

For every new or materially changed web-console page or component:

1. Build the production Storybook and the approved mockup Storybook.
2. Capture the equivalent production and mockup stories from Storybook at the
   same desktop viewport.
3. Capture the equivalent production and mockup stories from Storybook at the
   same narrow viewport.
4. Use the `view_image` tool to open and visually inspect each of the four
   image files. Inspect them as pairs: production desktop vs mockup desktop and
   production narrow vs mockup narrow. Looking at source code, trusting a
   screenshot command, or merely listing image files does not satisfy this step.
5. Resolve every unexplained structural or visual difference in code or in the
   owning spec before continuing. Fixture values, names, counts, timestamps,
   and other data-dependent content MAY differ when the content type,
   hierarchy, and rendered treatment are equivalent.

Do not treat source inspection, a Storybook build, a TypeScript check, lint,
tests, or a running application as a substitute for the four Storybook
captures and pairwise review.

Do not mark the UI wave complete, stop implementation, or report completion
while any capture is missing, blank, still loading, taken from a non-Storybook
route, or differs from its paired mockup capture without a spec-backed
documented exception.

If you have not called `view_image` for all four captures during this task, the
visual gate is not complete. Continue working; do not hand off as incomplete
merely because the remaining step is review work.

Before sending the final response, verify every item in this section in the
current task. If any item is false, continue the implementation loop. Do not
send an `Implemented, incomplete` status for missing parity work. Use
`Blocked` only when an external failure prevents capture or image inspection
after all safe in-scope recovery attempts.

The wave handoff MUST record:

- production Storybook story URL or story id;
- approved mockup Storybook story URL or story id;
- desktop viewport and capture paths for both stories;
- narrow viewport and capture paths for both stories;
- pairwise review result;
- every fixed or spec-backed intentional difference; data-value differences do
  not require documentation when the content type and visual treatment match.

Hard completion rule for web-console UI:

- Do not mark the wave complete or report the feature complete until the production story exists, renders the real production code, covers all implemented material states, and passes the Storybook build.
- When an approved mockup exists, do not mark the wave complete until desktop and narrow production/mockup captures have been compared.
- The comparison MUST verify parity in page structure, section order, content and labels, design and colors, background treatments, spacing, typography hierarchy, controls, icons, status treatments, navigation, accessibility affordances, and responsive stacking.
- Treat every unexplained difference as an implementation gap. Do not mark the wave complete until the production story matches the mockup or the owning spec documents the intentional difference.
- Record the story path, state coverage, build command and result, and visual-comparison result in the wave handoff.

Each wave is a gate. Do not start downstream work against an unstable upstream.

### Kind Removal: Reverse-Dependency Execution

When a gap item is prefixed `RM-` (kind removal), the pipeline runs in **reverse** dependency order - the opposite of the normal forward order above. Use the Kind Removal Wave Pattern documented in `/reconcile` SKILL.md:

```
FE (RM-W1) -> CLI (RM-W2) -> CP (RM-W3) -> BE+gRPC (RM-W4) -> API+SDK (RM-W5) -> DB migration (RM-W6)
```

Key differences from an addition wave:
- Start from the leaf layers (UI/CLI) and work inward toward the data layer
- Gate: `go build ./...` + `go vet ./...` must pass after RM-W3 before deleting the backend plugin
- Gate: no application code may import the dropped model before adding the RM-W6 drop migration
- Verify each layer with `grep -r "<KindName>" components/` to confirm no stale references remain

### Step 4 -- Verify Each Wave

After each wave:
- Re-run the gap table for that component only
- If gaps remain, iterate
- If clean, mark complete and proceed

## Plugin Code Generation

New Kinds use the generator:

```bash
cd components/api-server
go run ./scripts/generator.go \
  --kind YourKind \
  --fields "name:string:required,cluster_id:string:required,status:string" \
  --project hypershell \
  --repo github.com/openshift-online/hypershell/components/api-server \
  --library github.com/openshift-online/rh-trex-ai/components/api-server
```

## Build and Deploy

### Image Builds

`rh-trex-ai` is a Go module dependency (not a local sibling). Dockerfiles use
`GOPRIVATE=github.com/openshift-online/rh-trex-ai` during `go mod download`.

Build all container images from the repository root:

```bash
make build-all  # Build all container images (API server + controller)
```

### Proto Regeneration

Proto `go_package` must use the full module path:
`github.com/openshift-online/hypershell/components/api-server/pkg/api/grpc/hypershell/v1`

Ensure `protoc-gen-go` version matches `google.golang.org/protobuf` in `go.mod`:
```bash
go install google.golang.org/protobuf/cmd/protoc-gen-go@$(go list -m -f '{{.Version}}' google.golang.org/protobuf)
cd proto && buf generate
```

### Deploy Targets

- **Kind**: `make kind-up` / `make kind-api-server-up` / `make kind-control-plane-up` (see `/dev-cluster` skill)
- **OpenShift**: Build, push to internal registry, `oc kustomize deploy/openshift/` (see `/deploy-cluster` skill)

## SDK Generator

The SDK generator reads OpenAPI specs and generates type-safe clients.

### Go SDK Generation

Located in `scripts/sdk-generator/`, generates:
- Types in `components/sdk-go/types/`
- Client methods in `components/sdk-go/client/`

Template files:
- `scripts/sdk-generator/templates/go/type.go.tmpl`
- `scripts/sdk-generator/templates/go/client.go.tmpl`

### TypeScript SDK Generation

Generates:
- Types in `components/sdk-typescript/src/types/`
- Client methods in `components/sdk-typescript/src/client.ts`

Template files:
- `scripts/sdk-generator/templates/ts/types.ts.tmpl`
- `scripts/sdk-generator/templates/ts/client.ts.tmpl`

### Common Pitfalls

- **Nested resource base path (TS):** Generator uses first path segment as base - wrong for nested resources like `/gateways/{gateway_id}/service_accounts`. May need hand-crafted extensions.
- **Required fields:** OpenAPI `required[]` must match spec ERD exactly
- **Generated variable names:** Ensure route path params match handler `mux.Vars()` keys
- **CLI output formats:** Always support `-o json` for scriptability

## Constraints

- **Pipeline order is strict**: no downstream wave starts until upstream is merged and SDK is regenerated
- **One active session per wave**: runs to completion before next wave begins
- **Spec is frozen during execution**: queue changes for next cycle
- **PRs are atomic per wave per component**: one PR per wave
- **SDK regeneration is mandatory**: after any OpenAPI change, regenerate SDKs before touching BE/CLI

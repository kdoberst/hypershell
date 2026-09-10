# Operational dashboard Prometheus migration

The operational dashboard aggregates fleet-wide operator metrics. HyperShell API
contracts will change significantly; aggregate widgets prefer Prometheus
where a collector already exists or can be added without coupling the UI to
REST list pagination.

This document tracks migration status and follow-up work. See also
`DATA_SOURCES.md` for the current widget-to-source mapping.

## Principles

1. **Fleet-wide operator view** - Dashboard operators (`hypershell-admins` or
   `platform:admin`) see fleet totals, not per-user RBAC-filtered lists.
2. **Prometheus for aggregates** - Counts, histograms, and utilization belong in
   metrics; reserve REST for row-level inventory that has no metric yet.
3. **BFF same-origin routes** - Browser code calls `/api/metrics/*` handlers in
   the web-console BFF, which query in-cluster Prometheus.
4. **Document trade-offs** - When a metric loses nuance (e.g. phase-only vs
   phase+status), record it here and in `DATA_SOURCES.md`.

## Status overview

| Widget / metric ID             | Source                                            | Prometheus metric / route                    | Status       |
| ------------------------------ | ------------------------------------------------- | -------------------------------------------- | ------------ |
| `provisioned-gateways`         | BFF `GET /api/metrics/gateways`                   | `hypershell_gateways_total{phase}`           | **Done**     |
| `gateway-status`               | Same as `provisioned-gateways`                    | Same                                         | **Done**     |
| `provision-time`               | BFF `GET /api/metrics/gateway-provision-duration` | `gateway_provision_duration_seconds`         | **Done**     |
| `provisioned-sandboxes`        | BFF `GET /api/metrics/gateway-sandboxes`          | `hypershell_gateways_active_sandboxes_total` | **Done**     |
| `registered-users`             | BFF `GET /api/metrics/user-activity`              | `hypershell_users_*` gauges                  | **Done**     |
| `managed-clusters`             | BFF `GET /api/metrics/platform-inventory`         | `hypershell_managed_clusters_*`              | **Done**     |
| `managed-databases`            | BFF `GET /api/metrics/platform-inventory`         | `hypershell_managed_databases_*`             | **Done**     |
| `memory`                       | BFF `GET /api/metrics/cluster-memory`             | node-exporter memory gauges                  | **Done**     |
| `cpu`                          | BFF `GET /api/metrics/cluster-cpu`                | node-exporter CPU rates                      | **Done**     |
| `pods`                         | BFF `GET /api/metrics/cluster-pods`               | kube-state-metrics pod gauges                | **Done**     |
| `nodes`                        | BFF `GET /api/metrics/cluster-nodes`              | kube-state-metrics node gauges               | **Done**     |
| Gateway/sandbox sparklines     | BFF `GET /api/metrics/gateway-trends`             | 30-day `query_range` on gateway totals       | **Done**     |
| Cluster utilization sparklines | Not implemented                                   | Time-range PromQL                            | **Deferred** |

## Completed: gateway counts via Prometheus

**Change:** `provisioned-gateways` and `gateway-status` no longer paginate
`GET /api/hypershell/v1/gateways`. They use `GET /api/metrics/gateways`, which
reads `hypershell_gateways_total` from the API server metrics collector
(`components/api-server/plugins/gateways/metrics.go`).

**Mapping:** Phase label counts map to dashboard display buckets via
`gatewayPhaseCountsToDisplayStatusCounts` in gateway-management-ui (Pending +
Provisioning → provisioning; Running → healthy; Degraded → degraded; Failed →
failed).

**Trade-off:** Prometheus exposes `phase` only. REST list rows combine
`phase` and `status` (e.g. Running + unhealthy status → degraded). Phase-only
mapping may under-count degraded gateways when phase is still Running.

**RBAC fix (API):** `hypershell-admins` now receives fleet-wide gateway list
access via `HasFleetWideGatewayListAccess` for any remaining gateway list
consumers. Prometheus gateway counts are fleet-wide by definition (DB aggregate
on scrape).

## Completed: sandboxes, platform inventory, and user activity

**Sandboxes:** `provisioned-sandboxes` loads from `GET /api/metrics/gateway-sandboxes`
(`hypershell_gateways_active_sandboxes_total`). The API server collector sums
`active_sandbox_count` across all gateways on each scrape
(`components/api-server/plugins/gateways/metrics.go`).

**Platform inventory:** `managed-clusters`, `managed-databases`, and derived
donuts load from `GET /api/metrics/platform-inventory`. Collectors in
`managedClusters/metrics.go` and `managedDatabases/metrics.go` expose fleet-wide
totals and labeled inventory buckets on scrape.

**Registered users:** `registered-users` loads from `GET /api/metrics/user-activity`.
The API server collector reuses `GetActivityStats()` and emits
`hypershell_users_registered_total`, rolling-window gauges, and daily series
gauges (`hypershell_users_registration_daily`, `hypershell_users_active_daily`).

The operational dashboard adapter no longer paginates REST list endpoints for
aggregate widgets.

## Task list

### Phase 1 - Gateway aggregates (complete)

- [x] Fix API RBAC: `hypershell-admins` bypasses gateway list visibility filter
- [x] Fix BFF metrics URL: `/api/metrics/gateways` (not under `/api/hypershell/v1`)
- [x] Add `gatewayPhaseCountsToDisplayStatusCounts` helper
- [x] Split dashboard adapter: `gateway-metrics` Prometheus source
- [x] Update `dashboard-metric-sources.ts` metric ID mappings
- [x] Unit tests: adapter, gateway-metrics fetch, phase mapping
- [x] Update `DATA_SOURCES.md`

### Phase 2 - Sandbox aggregate metric (complete)

- [x] Define `hypershell_gateways_active_sandboxes_total`
- [x] Implement collector in API server (`SumActiveSandboxCount`)
- [x] Add BFF route `GET /api/metrics/gateway-sandboxes`
- [x] Remove gateway list pagination from operational dashboard
- [x] Update tests and `DATA_SOURCES.md`

### Phase 3 - Platform inventory metrics (complete)

- [x] Add `hypershell_managed_clusters_total` and inventory gauges
- [x] Add `hypershell_managed_databases_total` and inventory gauges
- [x] Add BFF route `GET /api/metrics/platform-inventory`
- [x] Migrate `managed-clusters`, `managed-databases`, and derived donuts off REST
- [x] Update `operational-dashboard.spec.md`

### Phase 4 - User statistics (complete)

- [x] Add Prometheus gauges for registered users and login activity
- [x] Add BFF route `GET /api/metrics/user-activity`
- [x] Migrate `registered-users` widget and login sparkline
- [x] Preserve UTC-day login semantics from `users/stats`

### Phase 5 - Historical trends (sparklines) (complete for gateway widgets)

- [x] Gateway and sandbox cards use 30-day daily `query_range` trends; cluster
      utilization cards remain point-in-time only
- [x] Add BFF route `GET /api/metrics/gateway-trends`
- [x] Wire `provisioned-gateways` and `provisioned-sandboxes` sparklines; omit
      trends when the route fails or returns fewer than two points

Registered-user daily histograms continue to load from `GET /api/metrics/user-activity`.

### Phase 6 - Observability and ops (complete)

- [x] Document scrape interval and staleness expectations (see below)
- [x] Partial source degradation warning lists failed metric source labels
- [x] BFF route tests for `/api/metrics/gateways` and `/api/metrics/platform-inventory`
- [x] Kind e2e verifies API server `/metrics` exports dashboard collector series

## Staleness and refresh expectations

| Layer                                   | Interval | Notes                                                          |
| --------------------------------------- | -------- | -------------------------------------------------------------- |
| API server Prometheus scrape            | 30s      | `deploy/base/prometheus/servicemonitor.yaml`                   |
| Hub cluster exporters (node/kube-state) | 30s      | Same Prometheus Operator scrape config                         |
| Dashboard browser refresh               | 15 min   | `operationalDashboardRefreshMilliseconds` (`900_000` ms)       |
| Gateway trend lookback                  | 30 days  | Daily `query_range` step via `GET /api/metrics/gateway-trends` |

Point-in-time widgets may lag the database by up to one scrape interval plus
the dashboard refresh interval. Failed metric sources surface a warning alert
with human-readable source names; successful sources still render and stale
values from the prior refresh are preserved per OP-DASH-19.

## API server collector reference

| Metric                                                                | Source                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------- |
| `hypershell_gateways_total{phase}`                                    | `SELECT phase, count(*) FROM gateways GROUP BY phase`         |
| `hypershell_gateways_active_sandboxes_total`                          | `SELECT COALESCE(SUM(active_sandbox_count), 0) FROM gateways` |
| `hypershell_managed_clusters_total`                                   | `COUNT(*)` on managed clusters                                |
| `hypershell_managed_clusters_created_last_30_days_total`              | Clusters with `created_at` in rolling 30-day window           |
| `hypershell_managed_clusters_inventory_total{status,provider,region}` | Labeled inventory buckets                                     |
| `hypershell_managed_databases_total`                                  | `COUNT(*)` on managed databases                               |
| `hypershell_managed_databases_inventory_total{status}`                | Status buckets                                                |
| `hypershell_users_*`                                                  | `GetActivityStats()` on scrape                                |

All fleet-wide metrics are not RBAC-filtered. Keep collector SQL aligned with
dashboard display semantics when resource models change.

## Related files

- Dashboard adapter: `components/web-console/app/adapters/api/dashboard-control-plane.ts`
- BFF metrics routes: `components/web-console/bff/src/app.ts`
- Gateway metrics collector: `components/api-server/plugins/gateways/metrics.go`
- Gateway phase mapping: `packages/gateway-management-ui/src/gateways/gateway-data.ts`
- Metric source registry: `packages/operational-dashboard-ui/src/dashboard/dashboard-metric-sources.ts`
- Spec: `specs/web-console/operational-dashboard.spec.md`

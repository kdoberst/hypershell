# Operational dashboard Prometheus migration

The operational dashboard aggregates fleet-wide operator metrics. HyperShell API
contracts will change significantly; aggregate widgets should prefer Prometheus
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

| Widget / metric ID | Current source | Prometheus metric / route | Status |
| ------------------ | -------------- | ------------------------- | ------ |
| `provisioned-gateways` | BFF `GET /api/metrics/gateways` | `hypershell_gateways_total{phase}` | **Done** |
| `gateway-status` | Same as `provisioned-gateways` | Same | **Done** |
| `provision-time` | BFF `GET /api/metrics/gateway-provision-duration` | `gateway_provision_duration_seconds` | **Done** |
| `memory` | BFF `GET /api/metrics/cluster-memory` | node-exporter memory gauges | **Done** |
| `cpu` | BFF `GET /api/metrics/cluster-cpu` | node-exporter CPU rates | **Done** |
| `pods` | BFF `GET /api/metrics/cluster-pods` | kube-state-metrics pod gauges | **Done** |
| `nodes` | BFF `GET /api/metrics/cluster-nodes` | kube-state-metrics node gauges | **Done** |
| `provisioned-sandboxes` | HyperShell API gateway list (paginated) | None | **Blocked** - needs collector |
| `registered-users` | HyperShell API `users/stats` | None | **Blocked** - needs collector |
| `managed-clusters` | HyperShell API managed cluster list | None | **Blocked** - needs collector |
| `managed-databases` | HyperShell API managed database list | None | **Blocked** - needs collector |
| Sparkline trends on cards | Not implemented | Time-range PromQL | **Not started** |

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
consumers (e.g. sandbox sum). Prometheus gateway counts are fleet-wide by
definition (DB aggregate on scrape).

## Task list

### Phase 1 - Gateway aggregates (complete)

- [x] Fix API RBAC: `hypershell-admins` bypasses gateway list visibility filter
- [x] Fix BFF metrics URL: `/api/metrics/gateways` (not under `/api/hypershell/v1`)
- [x] Add `gatewayPhaseCountsToDisplayStatusCounts` helper
- [x] Split dashboard adapter: `gateway-metrics` source vs `gateway-list` (sandboxes only)
- [x] Update `dashboard-metric-sources.ts` metric ID mappings
- [x] Unit tests: adapter, gateway-metrics fetch, phase mapping
- [x] Update `DATA_SOURCES.md`

### Phase 2 - Sandbox aggregate metric

- [ ] Define Prometheus metric for fleet-wide active sandbox count (e.g.
      `hypershell_gateway_active_sandboxes_total` or sum across gateways)
- [ ] Implement collector in API server or control plane (source of truth for
      `active_sandbox_count`)
- [ ] Add BFF route `GET /api/metrics/gateway-sandboxes` (or extend `/gateways`)
- [ ] Remove gateway list pagination from operational dashboard entirely
- [ ] Update tests and `DATA_SOURCES.md`

### Phase 3 - Platform inventory metrics

- [ ] Add `hypershell_managed_clusters_total` (labels: inventory status, provider, region)
- [ ] Add `hypershell_managed_databases_total` (labels: inventory status)
- [ ] Add BFF routes or extend existing inventory metrics handlers
- [ ] Migrate `managed-clusters`, `managed-databases`, and derived donuts /
      `inventory-summary` off REST pagination
- [x] Update `operational-dashboard.spec.md` relationship table and OP-DASH-06/23

### Phase 4 - User statistics

- [ ] Add Prometheus counters/gauges for registered users and login activity
      (or export from API server metrics scrape)
- [ ] Migrate `registered-users` widget and login sparkline
- [ ] Confirm UTC-day login semantics match current `users/stats` contract

### Phase 5 - Historical trends (sparklines)

- [ ] Define which cards need time series vs point-in-time gauges
- [ ] Add BFF routes with `start`/`end`/`step` PromQL range queries
- [ ] Wire sparkline components to range data; handle empty/stale series

### Phase 6 - Observability and ops

- [ ] Document scrape interval and staleness expectations on the dashboard
- [ ] Alert when dashboard metric sources fail (partial source degradation UX)
- [ ] E2E: assert `/api/metrics/gateways` returns expected shape in Kind with
      seeded gateways

## API server collector reference

`hypershell_gateways_total` is populated on metrics scrape:

```sql
SELECT phase, count(*) FROM gateways GROUP BY phase
```

The metric is fleet-wide (not RBAC-filtered). Keep collector SQL aligned with
dashboard display semantics when gateway lifecycle phases change.

## Related files

- Dashboard adapter: `components/web-console/app/adapters/api/dashboard-control-plane.ts`
- BFF metrics routes: `components/web-console/bff/src/app.ts`
- Gateway metrics collector: `components/api-server/plugins/gateways/metrics.go`
- Gateway phase mapping: `packages/gateway-management-ui/src/gateways/gateway-data.ts`
- Metric source registry: `packages/operational-dashboard-ui/src/dashboard/dashboard-metric-sources.ts`
- Spec: `specs/web-console/operational-dashboard.spec.md`

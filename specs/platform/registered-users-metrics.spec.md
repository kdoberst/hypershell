# Registered Users Metrics

**Status:** Active
**Applies to:** `components/api-server` Prometheus metrics endpoint, `components/web-console` BFF, `packages/gateway-management-ui` shared component library

## Purpose

Expose the live count of registered HyperShell users — users auto-provisioned in the `users` table on first authenticated API access — to the web console data layer so future dashboard and summary views can display platform adoption without querying Prometheus directly or adding a public Users REST API.

The metric is collected by a custom Prometheus Collector in the API server that queries the database on each scrape; it is scraped by the Prometheus instance deployed per [`gateway-metrics-dashboard.spec.md`](gateway-metrics-dashboard.spec.md); and it is surfaced to the browser through a BFF proxy route and a shared fetch helper in `gateway-management-ui`.

This specification covers the API server metric, the BFF metrics route, and the UI data-layer export. It does **not** cover dashboard layout, SPA routes, sidebar navigation, or localized presentation components — those belong to a separate dashboard specification.

Gateway phase metrics, per-role user breakdowns, active-session counts, and user listing APIs are out of scope for this specification.

## Requirements

### Requirement: USR-01 -- Registered Users Metric

The API server SHALL expose a custom Prometheus Collector that reports `hypershell_users_registered_total` as a single unlabeled gauge representing the current number of User records in the database.

The Collector SHALL query the database once per scrape via `UserDao.Count` — a `SELECT count(*) FROM users` — and emit one `GaugeValue` sample. When the table is empty, the Collector SHALL emit `0`.

When the database query fails, the Collector SHALL emit a `prometheus.NewInvalidMetric` so the scrape registers as failed and the error is surfaced to Prometheus rather than silently dropped.

The Collector SHALL be registered exactly once using `sync.Once`; subsequent calls to `RegisterUserMetrics` SHALL be no-ops.

A registered user, for the purposes of this metric, is any row in the `users` table created by the RBAC middleware's auto-provisioning path (see [`security/rbac-enforcement.spec.md`](../security/rbac-enforcement.spec.md)).

#### Scenario: Healthy scrape reports the current user count

- GIVEN the API server is running with a reachable database containing 12 User records
- WHEN Prometheus scrapes `GET :4433/metrics`
- THEN the response SHALL contain `hypershell_users_registered_total 12`

#### Scenario: Empty database reports zero

- GIVEN no User records exist in the database
- WHEN Prometheus scrapes the metrics endpoint
- THEN `hypershell_users_registered_total` SHALL be present with value `0`

#### Scenario: Database error surfaces as a scrape failure

- GIVEN the database is unreachable at scrape time
- WHEN Prometheus scrapes the metrics endpoint
- THEN the scrape SHALL record a failure rather than silently returning stale or absent data

---

### Requirement: USR-02 -- Prometheus Scrape via Existing Stack

The `hypershell_users_registered_total` series SHALL be available in Prometheus when the Prometheus Operator, Prometheus instance, API server metrics bind address, and `ServiceMonitor` requirements from [`gateway-metrics-dashboard.spec.md`](gateway-metrics-dashboard.spec.md) (DASH-02 through DASH-04) are satisfied.

No additional `ServiceMonitor`, scrape job, or deploy manifest SHALL be required for this metric. The existing `hypershell-api-server` `ServiceMonitor` scrapes `/metrics` and SHALL pick up `hypershell_users_registered_total` alongside other API server collectors.

#### Scenario: Metric appears in Prometheus TSDB

- GIVEN DASH-02 through DASH-04 are deployed and the API server is running
- WHEN 30 seconds elapse after deployment
- THEN `hypershell_users_registered_total` SHALL appear in Prometheus's TSDB

---

### Requirement: USR-03 -- BFF Metrics Proxy Route

The web-console BFF SHALL expose `GET /api/metrics/users` as a same-origin proxy route that queries Prometheus and returns the `hypershell_users_registered_total` value as JSON. The browser SHALL never contact Prometheus directly.

The BFF SHALL use the same `PROMETHEUS_URL` configuration as `GET /api/metrics/gateways` (see DASH-05 in [`gateway-metrics-dashboard.spec.md`](gateway-metrics-dashboard.spec.md)). The route SHALL query `GET {PROMETHEUS_URL}/api/v1/query?query=hypershell_users_registered_total` with a 10-second timeout.

The response SHALL be `{ "count": N }` where `N` is a non-negative integer. When Prometheus returns no sample for the metric, the BFF SHALL set `count` to `0`.

When Prometheus is unreachable or returns a non-`200` status, or when the Prometheus response body has `status != "success"`, the BFF SHALL respond with HTTP `502` and `{ "error": "Metrics unavailable", "statusCode": 502 }`. The BFF SHALL NOT propagate raw Prometheus error messages to the browser.

The `/api/metrics/users` route SHALL be registered before the general `/api/*` proxy handler. It SHALL NOT forward to the API server, SHALL NOT require or forward a bearer token, and SHALL NOT require a Prometheus authentication header in its current form.

When OIDC is enabled, the route handler SHALL require a valid BFF session with a present `accessToken`. When OIDC is disabled, no session is required. An unauthenticated request when OIDC is enabled SHALL receive HTTP `401` with `{ "error": "Unauthorized", "statusCode": 401 }`.

#### Scenario: Successful metrics fetch

- GIVEN Prometheus is reachable at `PROMETHEUS_URL` and returns `hypershell_users_registered_total 12`
- WHEN the SPA calls `GET /api/metrics/users` with a valid session
- THEN the BFF SHALL respond with HTTP `200` and `{ "count": 12 }`

#### Scenario: Prometheus unreachable

- GIVEN the BFF cannot connect to Prometheus within 10 seconds
- WHEN the SPA calls `GET /api/metrics/users`
- THEN the BFF SHALL respond with HTTP `502` and `{ "error": "Metrics unavailable", "statusCode": 502 }`
- AND no Prometheus error detail SHALL appear in the response body

#### Scenario: Missing sample is zero-filled by the BFF

- GIVEN Prometheus returns an empty `result` array for `hypershell_users_registered_total`
- WHEN the SPA calls `GET /api/metrics/users`
- THEN the BFF SHALL respond with HTTP `200` and `{ "count": 0 }`

#### Scenario: Unauthenticated metrics request is rejected when OIDC is enabled

- GIVEN OIDC is enabled on the BFF
- AND the caller has no valid session
- WHEN the SPA calls `GET /api/metrics/users`
- THEN the BFF SHALL respond with HTTP `401` and `{ "error": "Unauthorized", "statusCode": 401 }`

---

### Requirement: USR-04 -- UI Metrics Data Layer

The `gateway-management-ui` shared library SHALL export a `fetchRegisteredUserMetrics` function and a `userMetricsQueryKey` constant so consuming applications can load registered-user counts through TanStack Query without duplicating fetch logic.

`fetchRegisteredUserMetrics` SHALL call `GET /api/metrics/users` with `credentials: "same-origin"` and SHALL return a `Promise<number>` resolving to the `count` field from the JSON body. When the response is not OK, the function SHALL throw an Error that includes the HTTP status code.

`userMetricsQueryKey` SHALL be `["users", "metrics"]`.

This requirement does not mandate a dashboard component, SPA route, or navigation entry. Future dashboard work SHALL consume this data layer rather than calling the BFF route directly from ad hoc fetch code.

#### Scenario: Fetch helper returns the registered user count

- GIVEN `GET /api/metrics/users` returns HTTP `200` with `{ "count": 7 }`
- WHEN `fetchRegisteredUserMetrics()` is called
- THEN it SHALL resolve to `7`

#### Scenario: Fetch helper surfaces HTTP errors

- GIVEN `GET /api/metrics/users` returns HTTP `502`
- WHEN `fetchRegisteredUserMetrics()` is called
- THEN it SHALL reject with an Error

---

## Verification

**Verification:** Unit-test BFF Prometheus response parsing for `hypershell_users_registered_total`. Integration-test `GET /api/metrics/users` against a mocked Prometheus HTTP server. Confirm the API server emits `hypershell_users_registered_total` on `/metrics` and that the series appears in Prometheus when DASH-02 through DASH-04 are deployed.

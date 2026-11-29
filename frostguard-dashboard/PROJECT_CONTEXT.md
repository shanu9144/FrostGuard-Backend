# FrostGuard AI — Project Context

## Product

FrostGuard AI is a hackathon prototype for vehicle security and cold-chain operations. The React app connects through a shared FastAPI REST/WebSocket observer, which consumes configured Kafka output topics. Live records in the current demo are synthetic simulator telemetry and are labeled as such. The interface is permanently dark.

## Current phase

The React shell and Phase 2 client contracts are present. Phase 3 adds a Python monitoring API and read-only Kafka consumer. The backend is local-first, in-memory, and does not duplicate correlator logic. Live credentials and broker access are operator supplied.

Phase 4 implements the Operations Overview with metrics derived from backend-observed records, temperature history, risk distribution, fleet search/filter, read-only vehicle/incident drawers, telemetry integrity, and observed pipeline topic counts. Phases 5–8 complete the remaining six routes.

Phase 5 implements `/fleet` as a shared-provider master-detail view. Vehicle and shipment selection can be shared using `?vehicle=...&shipment=...`. Geography is textual because the verified status contract has geofence IDs but no coordinates or boundary definitions; mapping packages were not added.

Phase 6 implements `/cold-chain` and `/security` using the same shared live context. Thermal and security metrics count unique incident records; thermal exposure retains its reported unit; recovery appears only for explicit RESOLVED records. Security guidance is generic operator guidance, not AI analysis. No browser detection logic or unsupported vehicle-control actions are added.

Phase 7 adds `/incidents` with URL-selected live incident records and a digital cargo incident passport. Passport content uses bounded incident evidence/event references, associated status, related records, and deterministic generic operator guidance. Copy, JSON download, and print use native browser APIs. First/last-seen are shown as actual incident boundaries; no intermediate timeline events are fabricated.

Phase 8 adds `/pipeline` and `/settings`, finalizes all seven route destinations, and keeps API REST, browser WebSocket and backend Kafka states distinct. Topic counts and metadata are backend observations only; `telemetry.v2` is upstream and unmonitored by this consumer. DLQ summaries contain no payload content. Browser preferences are stored in localStorage. Condense health, throughput, lag, processing latency and system utilization are not exposed by the current API and are shown as unknown/unavailable.

Phase 9 locks the interface to dark mode and prepares the project for submission. Point-in-time local verification confirmed FastAPI/Kafka readiness, REST records, combined correlator incidents, a WebSocket snapshot/event, and SPA fallback for all seven route URLs. See `VERIFICATION.md` for exact results and checks that still need a real browser.

## Technical decisions

- React + Vite, JavaScript/JSX only.
- Tailwind CSS 4 through `@tailwindcss/vite`; daisyUI 5 through its CSS plugin, following official Vite installation docs.
- React Router for the seven requested application routes.
- Lucide React for interface icons.
- The shared `FleetDataProvider` owns the single REST snapshot/WebSocket connection; `src/data/dataSource.js` remains the original transport abstraction reference.

## Design tokens

Dark palette: background `#080F1C`, surface `#101B2B`, elevated surface `#162336`, border `#26364A`, accent `#38BDF8`, success `#22C55E`, warning `#F59E0B`, critical `#EF4444`, text `#F1F5F9`, muted text `#94A3B8`. Theme switching is intentionally unavailable; only table density and timestamp format are browser-local preferences.

## Data integrity

Live application data comes from the configured FastAPI snapshot and shared WebSocket. The UI does not substitute fixtures when the backend is unavailable. Metrics with no backend observation remain unavailable; only demo chart reference thresholds are labeled as demonstrations. No coordinates are shown without verified GPS fields.

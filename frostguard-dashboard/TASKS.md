# FrostGuard AI — Task Tracking

## Phase 1: Frontend foundation

- [x] Inspect the existing Vite project and retain its working setup.
- [x] Add responsive navigation shell, header, footer, and seven routes.
- [x] Add reusable page header, metric, badge, connection, empty, loading, and error components.
- [x] Add the fixed dark FrostGuard daisyUI theme.
- [x] Add a disconnected data-source abstraction and clear demo labeling.
- [x] Add project documentation and run install/build/lint verification.

## Phase 3: Backend foundation

- [x] Add FastAPI skeleton, configuration, bounded state, Kafka worker, REST routes and WebSocket endpoint.
- [x] Add backend setup files, local-only environment example, Dockerfile and state tests.
- [x] Finish frontend live provider/reconnection and event delivery.
- [x] Run backend tests with installed requirements.
- [x] Verify connectivity with operator-supplied Kafka credentials and report observed records.

## Phase 4: Operations Overview

- [x] Replace root placeholder with a data-driven overview and six observed fleet/incident metrics.
- [x] Add temperature history chart, selectable shipment series, demonstration thresholds, and risk distribution.
- [x] Add searchable/risk-filtered fleet table and vehicle/incident detail drawers.
- [x] Add priority incident panel, telemetry quality summary, and observed pipeline counts.
- [x] Add snapshot refresh, loading/error states, duplicate sample suppression, and Recharts code splitting.
- [ ] Verify responsive visuals in a browser at desktop/tablet/mobile sizes.

## Phase 5: Live Fleet

- [x] Add the `/fleet` master-detail view using the shared fleet provider.
- [x] Add unique-vehicle directory, shipment selection, search, health/risk filters, and sorting.
- [x] Add actual vehicle telemetry, per-shipment temperature statistics/history, incident timeline, and quality detail.
- [x] Add GPS-unavailable geographic context and overview-to-fleet URL navigation.
- [ ] Verify desktop/tablet/mobile layout and query-parameter flows in a browser.

## Phase 6: Cold Chain and Security Center

- [x] Implement observed shipment temperature KPIs, shipment-specific history, thermal incident table and evidence drawer.
- [x] Show source thermal exposure units and only explicitly reported RESOLVED states.
- [x] Implement security KPIs, prioritized searchable incident feed/table, and vehicle/shipment evidence drawer.
- [x] Add evidence-based correlation explanation and clearly labeled generic operator guidance.
- [x] Preserve GPS/missing-data boundaries and use shared context/WebSocket state.
- [ ] Verify route interactions and responsive layouts in a browser.

## Phase 7: Incident Explorer and Cargo Incident Passport

- [x] Add unique-incident metrics and searchable/filterable/prioritized incident directory.
- [x] Add deep-link selection by incident ID, evidence dossier, related records, actual first/last-seen bounds, and associated status quality details.
- [x] Add combined incident evidence flow without frontend correlation rules.
- [x] Add passport preview, copy summary, JSON download, and print/PDF browser flow.
- [x] Link incident selection from Overview, Live Fleet, Cold Chain, and Security Center.
- [ ] Verify clipboard/download/print and responsive behavior interactively in browser.

## Phase 8: Pipeline Monitor, Settings and final polish

- [x] Explain the Condense, simulator, Kafka, correlator, FastAPI and React architecture without implying deployment health.
- [x] Display configured topic observations, subscription state, receipt metadata and bounded activity; mark telemetry.v2 as upstream and unmonitored.
- [x] Separate REST API, browser WebSocket and backend Kafka states; preserve reconnect through the shared provider.
- [x] Display redacted DLQ summaries and state the current-session observation boundary.
- [x] Fix the dark theme and persist browser density/timestamp preferences plus read-only data-source/system settings.
- [x] Review all seven routes, align application version, and update project docs.
- [ ] Verify layouts and native browser controls interactively at desktop/tablet/mobile sizes.

## Phase 9: Final submission readiness

- [x] Lock the interface to the dark FrostGuard theme and remove the nonfunctional global header search/notification controls.
- [x] Verify all seven SPA paths return the application entrypoint over the running Vite server.
- [x] Verify FastAPI health/readiness, Kafka connectivity, observed REST records, combined classification counts and live WebSocket event delivery.
- [x] Distinguish live synthetic simulator telemetry from fallback/demo values and unverified metrics.
- [x] Add submission README architecture/setup/limitations, demo guide and AI usage disclosure.
- [x] Ignore local environment files and replace credential-like values in the backend example with placeholders.
- [ ] Browser-driven visual and passport action checks remain unverified; no browser automation is configured.

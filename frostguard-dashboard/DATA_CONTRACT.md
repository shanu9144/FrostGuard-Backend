# FrostGuard Kafka Data Contract

Verified topic names: `x0-team_frostguard.status`, `x0-team_frostguard.incidents`, `x0-team_frostguard.dlq`. Status and incident payloads are JSON envelopes with `schema_version: "1.0"` and nested `status` / `incident` objects. See source examples in the Phase 2 contract request.

Kafka `timestamp`, `first_seen`, and `last_seen` values are Unix seconds and convert to JavaScript dates by multiplying by 1000. Adapters preserve these as event/first/last seen times separately from local message `receivedAt`.

Status fields include identifiers, sequence, risk category, temperature °C, door/movement/authorization booleans, geofence ID, health, duplicate/out-of-order flags, and reported incident counts/types. Coordinates, speed, and numeric risk scores are absent and represented as `null`.

The API snapshot also exposes bounded `temperature_history` grouped by shipment. Each sample has `event_time` in source Unix seconds, `received_at` as backend ISO-8601 UTC, and `temperature_c`. The dashboard sorts samples by source event time and suppresses repeated event IDs in its live status store.

Incident fields include ID/type, vehicle/shipment, categorical severity, lifecycle status (`OPEN` is confirmed), first/last seen, evidence, event references, optional thermal exposure and its source unit, and optional details. Client adapters retain at most 20 evidence and event ID preview values while preserving reference counts. Thermal exposure remains in its source unit; no lifecycle transitions are inferred. DLQ schema is unverified and must not be assumed.

Fixtures reproduce the nested envelopes and are explicitly labeled demo data. Their event timestamps are historical simulator event times, distinct from receipt time. No Kafka credentials or live transport are present in the frontend.

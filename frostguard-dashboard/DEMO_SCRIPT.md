# FrostGuard AI — Demo Script

Target: 4–5 minutes. Use a running dashboard connected to the configured FastAPI observer. If Kafka is not connected, state that clearly and present the empty/disconnected states as such; do not imply the UI is receiving live data.

## 1. Operations Overview — 45 seconds

Open `/`. Introduce FrostGuard as a vehicle-security and cold-chain operations view. Point out the connection indicator and distinguish backend-observed synthetic telemetry from demo reference thresholds. Show a fleet or incident detail only when a record is actually present.

## 2. Fleet and cold chain — 60 seconds

Open **Live Fleet** and select an available vehicle/shipment. Explain the source event time versus backend receipt time, and the duplicate/out-of-order quality labels. Then open **Cold Chain** and show a shipment’s actual reported temperature history. If GPS is unavailable, call that out rather than implying a location.

## 3. Security and incident review — 75 seconds

Open **Security Center** and select an available incident. Explain that security or combined classification comes from the correlator. Open **Incident Explorer** from the incident link, review the reported status, evidence and first/last-seen bounds, then generate the Cargo Incident Passport. Demonstrate copy, JSON download or print only if the browser permission/action succeeds. The passport is an evidence summary, not a certified theft or cargo-quality determination.

## 4. Streaming architecture — 60 seconds

Open **Pipeline Monitor**. Walk through simulator → Kafka input → correlator → output topics → FastAPI → browser. Point out that `telemetry.v2` is upstream and not directly monitored by the dashboard consumer. Explain that counts and offsets are observations from this backend only. Condense hosts the containerized workflow; deployment health is not currently exposed.

## 5. Settings and close — 30 seconds

Open **Settings** to show the fixed dark theme, browser-local density/time preferences and read-only endpoints. Close with the intended value: a unified, evidence-oriented operator workflow. State the prototype limitations: in-memory observation state, no map without verified coordinates, and no exposed lag/throughput/latency metrics.

## Pre-demo check

1. Start the backend and confirm `/ready` reports its real Kafka state.
2. Start Vite and confirm the browser shows the real API/WebSocket state.
3. Check whether actual status and incident records exist; adapt the walkthrough to what is available.
4. Test the passport action you plan to demonstrate and verify the downloaded/printed result.
5. Keep `.env` files private. Never show secrets in a screen share.

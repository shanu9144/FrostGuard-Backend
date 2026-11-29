# FrostGuard AI

FrostGuard AI is a logistics operations prototype for monitoring vehicle security signals and cold-chain conditions from streaming telemetry. The dashboard helps an operations team review fleet status, temperature history, incidents and the health of the observation pipeline in one place.

## Problem and proposed solution

Fleet and cold-chain teams need timely visibility when vehicle, cargo or security signals require attention. FrostGuard combines simulator events, a correlator and an operator dashboard so a reviewer can inspect status and supporting incident evidence. The dashboard is read-only; it does not remotely control vehicles or independently diagnose cargo quality.

## Business value

- Puts vehicle, shipment, thermal and security context in a single operator workflow.
- Makes observed event flow and connection boundaries visible during incident review.
- Helps reduce manual switching between telemetry, correlation output and incident evidence.
- Provides a portable incident summary for review and handoff.

These are intended workflow benefits. The prototype has no measured customer outcomes or quantified savings.

## Key features

- **Operations Overview:** backend-observed fleet and incident metrics, bounded temperature history and linked details.
- **Live Fleet:** searchable vehicle/shipment view, latest status, history, event quality and incident context.
- **Cold Chain:** shipment temperature information and correlator-reported thermal incidents.
- **Security Center:** searchable security incident review with evidence and vehicle/shipment context.
- **Incident Explorer:** filters, deep links, evidence review and a Cargo Incident Passport with copy, JSON download and browser print.
- **Pipeline Monitor:** architecture explanation, observed topic counters, connection diagnostics, bounded activity and payload-redacted DLQ summaries.
- **Settings:** fixed dark theme, browser-local table density and timestamp preferences, plus read-only connection and stack information.

## System architecture

```mermaid
flowchart LR
  SIM[FrostGuard Simulator] -->|synthetic telemetry| INPUT[(Kafka: telemetry.v2)]
  INPUT --> CORR[FrostGuard Correlator]
  CONDENSE[Condense runtime] -. hosts workflow .-> CORR
  CORR --> STATUS[(Kafka: status)]
  CORR --> INCIDENTS[(Kafka: incidents)]
  CORR --> DLQ[(Kafka: DLQ)]
  STATUS --> API[FastAPI read-only observer]
  INCIDENTS --> API
  DLQ --> API
  API -->|REST snapshot and diagnostics| UI[React dashboard]
  API -->|WebSocket events| UI
```

The dashboard consumer observes the configured `status`, `incidents` and `dlq` topics. Raw `telemetry.v2` is upstream and is not directly consumed by this backend. Topic totals and receipt metadata are observations from this backend process, not global Kafka metrics.

### Role of Condense

Condense is the containerized application/runtime environment for the correlator and streaming workflow in the project architecture. FrostGuard does not query Condense deployment health through the current monitoring API, so the UI reports that state as unknown. Incident classification is produced by the correlator; the browser presents its reported classification and evidence without re-running detection logic.

## Technology stack

- React 19, JavaScript/JSX, Vite 8
- Tailwind CSS 4, daisyUI 5, Lucide React
- React Router 7, Recharts 3
- FastAPI, Uvicorn, `confluent-kafka`, `python-dotenv`
- Kafka output topics and a shared REST/WebSocket observer

No TypeScript, Redux, shadcn/ui, or new database is used. The backend state is bounded and in-memory; restarting it clears accumulated observations.

## Setup and execution

### Prerequisites

- Node.js and npm (use an active LTS release)
- Python 3.11 or newer available as `python`
- Access to the project Kafka broker and its configured output topics for live synthetic events

### Frontend

From `frostguard-dashboard`:

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Set the public API and WebSocket addresses in the local `.env` file, for example:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_WS_URL=ws://127.0.0.1:8000/ws/events
```

Vite reads these values at startup. Restart the frontend after changing them.

For a Render Static Site, add `VITE_API_BASE_URL=https://frostguard-backend.onrender.com` and `VITE_WS_URL=wss://frostguard-backend.onrender.com/ws/events` under the site's Environment settings, then deploy again so Vite rebuilds with those public endpoints. In the backend Render service, set `CORS_ORIGINS` to the frontend site's exact origin (for example, `https://your-dashboard.onrender.com`); this is the frontend URL, not the backend URL.

### Backend

Open a second terminal in `frostguard-dashboard\backend`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Fill in the local `backend\.env` with operator-provided Kafka settings and then start the observer:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Check `http://127.0.0.1:8000/health`, `/ready`, `/api/v1/snapshot`, `/api/v1/pipeline` and `/api/v1/dlq`. `/ready` reports whether the backend has connected to Kafka and verified its configured output topics. Do not put Kafka credentials in the frontend `.env` or commit either `.env` file.

### Verification commands

Run from the frontend project directory:

```powershell
npm run build
npm run lint
```

Run the existing backend tests from `backend`:

```powershell
.\.venv\Scripts\python.exe -m pytest -q -p no:cacheprovider
```

## Actual testing results

Phase 9 check on 2026-11-29: production build and lint passed; all 3 backend tests passed. The local API reported ready/Kafka-connected, REST returned 24 vehicle and 42 incident records (including 6 combined classifications), and the WebSocket delivered a snapshot and a Kafka event. All seven route URLs returned HTTP 200 from Vite. These are time-specific local synthetic-demo observations. Browser automation is not configured; detailed checks and limitations are recorded in [VERIFICATION.md](VERIFICATION.md).

## Screenshots

No verified screenshots are included in this workspace. Capture the seven routes from a running demo before submission and add the unaltered captures here. Do not use mockups as evidence of a live connection.

## Known limitations

- The backend stores bounded observations in memory; a restart clears them.
- `telemetry.v2` is not monitored by the dashboard consumer.
- Condense deployment health, Kafka lag, throughput, stage latency and host utilization are not exposed by the API.
- Location coordinates are absent from the verified telemetry; no map is shown.
- DLQ schemas are unverified. The API reports redacted summaries only.
- The dashboard is read-only and does not change detection thresholds or issue vehicle commands.
- This is a hackathon prototype; no production availability, security or business-impact claims are established.

## Future enhancements

- Add operator-authenticated access and an auditable incident acknowledgement workflow.
- Add verified lag/throughput/runtime health metrics from supported platform APIs.
- Add retention and durable storage for historical incidents.
- Add mapping only after trusted GPS and geofence contracts are available.
- Add browser-driven regression and responsive viewport coverage.

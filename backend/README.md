# FrostGuard Monitoring API

FastAPI observer for FrostGuard. It consumes configured Kafka output topics, keeps bounded in-memory state, and serves REST snapshots and WebSocket updates to the dashboard. It does not run correlator or incident-detection logic.

## Run locally (PowerShell)

From this `backend` folder:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Add your Kafka broker settings and credentials to the local `.env`, then start the API:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Never commit `.env` or expose Kafka credentials to the frontend. `.env.example` contains placeholders.

## Endpoints

- Health/readiness: `/health`, `/ready`
- Data: `/api/v1/overview`, `/api/v1/snapshot`, `/api/v1/vehicles`, `/api/v1/incidents`
- Pipeline and redacted DLQ summaries: `/api/v1/pipeline`, `/api/v1/dlq`
- Live updates: `/ws/events`

Check readiness with `Invoke-RestMethod http://127.0.0.1:8000/ready`. A ready response means the Kafka consumer connected and its configured output topics were accessible.

## Deploy on Render

For a Docker Web Service, set the service root directory to `backend` and use its `Dockerfile`. The container listens on `0.0.0.0` and uses Render's `PORT` value (defaulting to `8000` for local Docker runs). For Render's native Python runtime, set the build command to `pip install -r requirements.txt` and use this start command:

```sh
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Set the Kafka variables from `.env.example` in the Render service's environment settings. `CORS_ORIGINS` lists exact origins (local development by default). `CORS_ORIGIN_REGEX` allows the production FrostGuard Cloudflare Pages hostname and its deployment/branch aliases for REST and WebSocket requests. Set it in Render if overriding the default. Use `/health` as the optional HTTP health-check path; Kafka reconnects independently, so readiness should not make the API process unhealthy during a broker interruption.

The repository's `.github/workflows/render-keepalive.yml` requests `/health` every 10 minutes to reduce cold starts on a Free Render service. GitHub scheduled runs are best-effort and can be delayed or skipped, so this does not guarantee continuous availability. Render's paid web service plans avoid Free-instance idle spin-down.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pytest -q -p no:cacheprovider
```

## Notes

State is bounded, held in memory, and cleared when the API restarts. Counts describe records observed by this backend, not global Kafka totals or consumer lag. The consumer uses its own group ID; `latest` only applies when no valid committed offset exists. DLQ payloads are redacted because their schema is not verified. The API is configured for local use; add authentication and authorization before public deployment.

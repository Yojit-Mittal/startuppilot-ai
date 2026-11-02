# Monitoring Integration Points

StartupPilot AI includes internal monitoring surfaces and documented integration points. It does not bundle third-party monitoring SDKs.

## Logging

`LoggingService` records structured logs with sensitive context redaction. Platform log drains can collect stdout/stderr without application code changes.

## Health Endpoints

- `/health`: dependency and subsystem health.
- `/ready`: readiness for traffic routing.
- `/status`: health plus performance metrics.

## Metrics

`PerformanceService` records request, database, server action, and operation timings. `MonitoringService` exposes performance snapshots to admin surfaces and `/status`.

## Error Reporting

Use platform-level log capture for uncaught errors and application logs. `app/global-error.tsx`, route error handling, and logging services create the main handoff points for future error reporting.

## Performance Monitoring

Monitor request latency, database query timing, job queue depth, failed jobs, build duration, and health endpoint status. Add provider dashboards through platform configuration rather than app SDKs.

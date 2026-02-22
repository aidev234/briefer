# OSINT SaaS Monthly Admin Dashboard

Local dark-mode dashboard for a monthly admin summary report with sample data.

## Run locally

```bash
python3 briefer.py
```

This starts a local server and opens `http://127.0.0.1:8000/` in your browser.

## Exports

- `Export PDF`: opens print dialog with a formatted title page and landscape report layout.
- `Export PowerPoint`: exports a `.pptx` file (landscape) with:
  - Title slide
  - Monthly summary slide with KPI cards, charts, and top volume lists

## Incident map (Mapbox)

The map panel always shows sample fake incident pins.

1. Click `Set Mapbox Token` in the dashboard.
2. Paste a Mapbox public token (`pk...`).
3. The page reloads and plots incidents on the map.

If no token is set (or token fails), a styled fallback map with fake pins is shown.

## Included sections

- KPI Snapshot with highlighted key metrics
- Alerts Triggered (Signal + Global Feed) with MoM deltas
- Incidents Flagged and Investigations Opened with MoM deltas
- Monthly Usage (Data, AI Triage, Investigative Search) with MoM deltas
- Status (Active Searches, Active Alerts, Invalid Searches)
- Activity (Active Users excluding signal/eb, Inactive Users)
- Incident Map (Mapbox)
- User Logins graph
- New Searches trend graph
- Highest volume searches and alerts

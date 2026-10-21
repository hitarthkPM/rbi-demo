# RBI Circular Intelligence — demo

A walkthrough of Meridian's four RBI compliance agents, one after another, for a live demo. Each step
shows exactly what the agent was given and what it handed back:

1. **The source** — links to the RBI Notifications and Master Directions pages.
2. **Collect** (`rbi-ingestion`) — look-back days in, the circulars it recorded out (a table).
3. **Does it apply?** (`rbi-finder`) — each circular in, "applies / not for us" and the reason out. A
   circular it sets aside waits for Compliance's "Not for us?" in Meridian.
4. **Analyse** (`rbi-analyser`) — each circular that applies in, its card out: reference, type, topic,
   priority with its reason, departments, dates, and every obligation with its paragraph.
5. **Notes, approved and sent** (`rbi-summariser`) — waits for Compliance's approval in Meridian, then
   shows what was approved and each department's email, and how many were sent.

Approvals are made **in Meridian** — a waiting step links straight to it and notices the decision by
itself. Every run is Meridian's; this app keeps no data. A reload shows every step again; **Start over**
forgets them in this browser.

## Running it

```bash
cp .env.example .env.local     # then fill MERIDIAN_KEY
npm install
npm run dev                    # http://localhost:3007
```

| Setting | What it is |
|---|---|
| `MERIDIAN_URL` | the Meridian console to drive — the BFSI installation |
| `MERIDIAN_KEY` | a calling-system key (`usk_…`) from an RBI agent's **Invoke** page, allowed the four RBI agents |

Both are read on the server only; the key never reaches the browser.

## Deploying on Render

`render.yaml` is a Blueprint for one Node web service (`npm ci && npm run build`, `npm start`, health
check `/api/health`). In Render: **New → Blueprint**, pick this repo, then set `MERIDIAN_URL` and
`MERIDIAN_KEY` on the service — never in the repo.

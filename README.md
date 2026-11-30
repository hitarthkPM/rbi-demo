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
cp .env.example .env.local     # then fill MERIDIAN_PRIVATE_KEY
npm install
npm run dev                    # http://localhost:3007
```

| Setting | What it is |
|---|---|
| `MERIDIAN_URL` | the Meridian console to drive — the BFSI installation |
| `MERIDIAN_CLIENT_ID` | this app's Client ID in Meridian — `rbi-demo`, the system's name as Meridian slugs it |
| `MERIDIAN_PRIVATE_KEY` | this app's PRIVATE key (EC P-256, PKCS#8 PEM). Every call to Meridian carries a token it signs, good for 5 minutes; Meridian holds only the public half — an RBI agent → **Invoke** → **Add a system** → "RBI demo", paste the public key. Every run is recorded as started by RBI demo |

All are read on the server only; the private key never reaches the browser. A key pair (allow the
system on all four RBI agents):

```bash
openssl ecparam -name prime256v1 -genkey -noout | openssl pkcs8 -topk8 -nocrypt > private.pem
openssl pkey -in private.pem -pubout      # the PUBLIC key — paste it in Meridian
```
Put the private key in `MERIDIAN_PRIVATE_KEY` (its line breaks as they are, or as `\n`) and delete
the file. Or press **Generate a key pair** in Meridian's Add a system and use the file it downloads.

## Deploying on Render

`render.yaml` is a Blueprint for one Node web service (`npm ci && npm run build`, `npm start`, health
check `/api/health`). In Render: **New → Blueprint**, pick this repo, then set `MERIDIAN_URL`,
`MERIDIAN_CLIENT_ID` and `MERIDIAN_PRIVATE_KEY` on the service — never in the repo, and a key pair of
its own for that installation, never the laptop's.

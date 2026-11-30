@AGENTS.md

# RBI Circular Intelligence — demo (mock compliance desk)

See `README.md`. Rules this app keeps:

- **Only `src/lib/meridian.ts` talks to Meridian**, server-side, as this app's own calling system (a key
  pair: `MERIDIAN_CLIENT_ID` + `MERIDIAN_PRIVATE_KEY`, a 5-minute token signed per call). Never from a
  client component; the private key never reaches the browser.
- **No data of its own.** Each step is one published agent, started with that agent's run inputs and
  shown from what it RETURNS (its End card). Run ids are kept in the browser (localStorage) so a reload
  shows every step again; Start over forgets them.
- **Approvals happen in Meridian**, never here — a waiting step links to Meridian's Approvals.
- A Finder run **rejected** in Meridian means Compliance overruled the set-aside: the circular applies
  and goes on to the Analyser (`finder-step.tsx::applies`). It is not a failure.
- Keep it small and readable: short files, Tailwind only, colour means state.

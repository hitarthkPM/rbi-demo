/** Render's health check — the app is up. Says nothing about Meridian. */
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ ok: true });
}

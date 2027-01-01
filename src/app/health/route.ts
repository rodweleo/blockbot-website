// Liveness for the platform's probes: answers while this server runs, whatever the API's state.
export function GET() {
  return Response.json({ status: "ok" }, { headers: { "cache-control": "no-store" } });
}

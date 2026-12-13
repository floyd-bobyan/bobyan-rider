import { getRiderPerformance } from "../../../lib/performance-connect/client";

export async function GET(request) {
  // TODO: check the logged-in user may see this rider id
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  const sheet = searchParams.get("sheet") ?? undefined;

  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "A numeric rider id is required" }, { status: 400 });
  }

  try {
    const rider = await getRiderPerformance(id, sheet);
    if (!rider) return Response.json({ error: "Rider not found" }, { status: 404 });
    return Response.json({ rider });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    return Response.json({ error: "Could not load performance" }, { status: 502 });
  }
}
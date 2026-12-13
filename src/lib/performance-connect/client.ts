import "server-only";

export type RiderPerformance = {
  id: string;
  name: string;
  fleet: string;
  zone: string;
  days: { date: string; orders: number | string | null }[];
  total: number;
};

export async function getRiderPerformance(
  id: string,
  sheet?: string
): Promise<RiderPerformance | null> {
  const base = process.env.NEXT_PUBLIC_APPS_PERFORMANCE_URL;
  const key = process.env.NEXT_PUBLIC_APPS_PERFORMANCE_TOKEN;
  if (!base || !key) throw new Error("Performance env variables are missing");

  const url = new URL(base);
  url.searchParams.set("key", key);
  url.searchParams.set("id", id);
  if (sheet) url.searchParams.set("sheet", sheet);

  // Our script only has doGet, so this must be a GET request
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Performance request failed");

  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data[0] ?? null;
}
import { rateLimits } from "@/config/limits";
import { consumeRateLimit } from "@/server/rate-limit";
import { clientIp, hashIp } from "@/server/request";
import { recordStatEvent, statEvent } from "@/server/stats/beacon";

/**
 * The cookieless statistics endpoint (D-34; REQ-031, BR-IST-001, NFR-10). The menu page sends
 * events with navigator.sendBeacon (text/plain JSON, same origin). Always 204: a dropped or
 * limited event tells the sender nothing, and the page never waits for it. The rate limit keys
 * on the salted IP hash, kept only for the window (action_rate_limits, purged by the daily cron).
 */
const NO_CONTENT = () =>
  new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 1_000) return NO_CONTENT();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NO_CONTENT();
  }
  const parsed = statEvent.safeParse(body);
  if (!parsed.success) return NO_CONTENT();
  const limit = await consumeRateLimit(rateLimits.statsBeacon, hashIp(await clientIp()));
  if (!limit.allowed) return NO_CONTENT();
  await recordStatEvent(parsed.data);
  return NO_CONTENT();
}

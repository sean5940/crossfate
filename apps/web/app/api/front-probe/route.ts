/** 앞단을 거친 요청이 나라·쿠키·본문을 잃지 않는지 재는 자리다. 저장소를 건드리지 않는다. */
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { frontProbeOf, PROBE_BODY_LIMIT } from "@/server/front/probe";

export const dynamic = "force-dynamic";

function cfOf(): Parameters<typeof frontProbeOf>[1] {
  try {
    return getCloudflareContext().cf as Parameters<typeof frontProbeOf>[1];
  } catch {
    return null;
  }
}

export async function GET(request: Request): Promise<Response> {
  return Response.json(frontProbeOf(request, cfOf(), null), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  const length = Number(request.headers.get("content-length"));
  if (!Number.isInteger(length) || length <= 0 || length > PROBE_BODY_LIMIT) {
    return Response.json({ error: "body" }, { status: 413, headers: { "Cache-Control": "no-store" } });
  }
  const bytes = (await request.arrayBuffer()).byteLength;
  const headers = new Headers({ "Cache-Control": "no-store" });
  // 쿠키 두 줄이 한 줄로 합쳐지지 않고 그대로 오는지 본다. 1분 뒤 사라지고 다른 주소에는 실리지 않는다.
  headers.append("Set-Cookie", "cf_probe_a=1; Path=/api/front-probe; Max-Age=60; SameSite=Lax; Secure");
  headers.append("Set-Cookie", "cf_probe_b=2; Path=/api/front-probe; Max-Age=60; SameSite=Lax; Secure");
  return Response.json(frontProbeOf(request, cfOf(), bytes), { headers });
}

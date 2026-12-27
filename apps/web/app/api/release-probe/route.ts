/** 배포 감시가 부르는 자리다. 운영 저장소를 한 번 읽어 되면 200, 안 되면 503 을 낸다. */
import { d1Binding } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  let ok = false;
  try {
    const db = d1Binding();
    if (db !== null) {
      await db.prepare("select 1 as ok from readings limit 1").first();
      ok = true;
    }
  } catch {
    // 까닭은 밖에 내지 않는다. 감시는 상태만 본다.
    console.error("release_probe_failed");
  }
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}

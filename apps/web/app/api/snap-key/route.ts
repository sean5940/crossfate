/** 앞단이 저장본을 계속 내도 되는지 묻는 자리다. 저장소를 읽지 않는다. 부르는 것만으로 잠든 서버도 깨어난다. */
import { readBoundEnv } from "@/lib/payment/env";
import { snapKeyOf } from "@/server/front/snap-key";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(): Promise<Response> {
  // OpenNext 가 서버를 띄울 때 넣는 값이다. 이름을 변수로 읽어야 빌드가 다른 값으로 바꿔 적지 않는다.
  const name = "NEXT_BUILD_ID";
  const build = process.env[name];
  const key = await snapKeyOf(build, readBoundEnv());
  if (key === null) return Response.json({ error: "unavailable" }, { status: 503, headers: NO_STORE });
  return Response.json({ build, key }, { headers: NO_STORE });
}

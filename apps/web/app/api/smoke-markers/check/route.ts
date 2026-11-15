// 연기 테스트 표지 확인 요청(ADR-0031 6절). 판정과 조회는 handleSmokeMarkerCheck 가 맡는다.
// 200 이면 JSON { unmarked }, 그 밖이면 빈 본문과 그 상태 코드를 낸다.
import { handleSmokeMarkerCheck } from "@/server/smoke-marker/handle-check";

export async function POST(request: Request): Promise<Response> {
  const result = await handleSmokeMarkerCheck(request);
  if (result.status === 200) return Response.json({ unmarked: result.unmarked });
  return new Response(null, { status: result.status });
}

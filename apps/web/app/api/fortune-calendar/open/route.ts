/**
 * 기간 상세 열어보기 요청을 받는 route 다 (ADR-0006 6절 `POST /api/fortune-calendar/open`).
 *
 * 요청 본문 `{ product, subjectId, periodKey, viewerResultId? }` 를 읽어 `openPeriodDeep` 에 넘기고 `httpStatusOfPeriodOpen` 이 정한 상태 코드로 답한다.
 * 본문이 JSON 이 아니거나 객체가 아니거나 필드가 모자라면 서비스를 부르지 않고 `invalid_input` 과 400 으로 답한다.
 * 쿠키 헤더는 그대로 서비스에 넘긴다. 단계 표지는 보지 않는다.
 */

import { httpStatusOfPeriodOpen, isPeriodOpenInput, openPeriodDeep } from "@/server/fortune-calendar/open-period-deep";
import type { OpenPeriodDeepResult } from "@/server/fortune-calendar/open-period-deep";

export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.clone().json().catch(() => null);
  const result: OpenPeriodDeepResult = isPeriodOpenInput(body)
    ? await openPeriodDeep(body, request.headers.get("cookie"))
    : { status: "error", code: "invalid_input" };

  return Response.json(result, { status: httpStatusOfPeriodOpen(result) });
}

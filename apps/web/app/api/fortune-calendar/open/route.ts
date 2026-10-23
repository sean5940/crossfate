/**
 * 기간 상세 열어보기 요청을 받는 route 의 스텁이다 (ADR-0006 6절 `POST /api/fortune-calendar/open`). TASK-7 이후 채운다.
 * 스텁은 요청을 읽지 않고 저장소 오류 응답만 돌려준다. 채울 때 본문은 `{ product, subjectId, periodKey, viewerResultId? }` 이고 상태 코드는 `httpStatusOfPeriodOpen` 이 정한다.
 */

import type { OpenPeriodDeepResult } from "@/server/fortune-calendar/open-period-deep";

export async function POST(_request: Request): Promise<Response> {
  const result: OpenPeriodDeepResult = { status: "error", code: "store_failed" };
  return Response.json(result, { status: 500 });
}

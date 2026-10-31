/**
 * 열어보기 요청을 받는 route 다 (ADR-0001 6절 `POST /api/open-step/open`).
 *
 * 요청 본문 `{ product, subjectId, locale? }` 를 읽어 `openReport` 에 넘기고 결과를 `httpStatusOf` 가 정한 상태 코드로 돌려준다.
 * 본문이 JSON 이 아니거나 객체가 아니거나 필드가 모자라면 서비스를 부르지 않고 `invalid_input` 과 400 으로 답한다.
 * 본문은 `clone()` 으로 읽는다. 원본 요청의 본문이 남아 있어야 접근 판정이 요청을 쓸 수 있다.
 */

import { httpStatusOf, isOpenInput, openLocaleOf, openReport } from "@/server/open-step/open-report";
import type { OpenReportResult } from "@/server/open-step/open-report";

export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.clone().json().catch(() => null);
  const result: OpenReportResult = isOpenInput(body)
    ? await openReport(
        { product: body.product, subjectId: body.subjectId, locale: openLocaleOf((body as { locale?: unknown }).locale) },
        request,
      )
    : { status: "error", code: "invalid_input" };

  return Response.json(result, { status: httpStatusOf(result) });
}

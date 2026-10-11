/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 요청을 받는 `POST /api/open-step/open`.
 *
 * 요청 본문은 `{ product, subjectId }` 이고 응답 본문은 `OpenReportResult` 다. 상태
 * 코드는 `httpStatusOf` 가 정한다.
 *
 * 이 파일은 스텁이다. 요청을 읽지 않고 접근 판정도 하지 않는다. 본문을 열지 않고
 * 항상 저장 실패(500 과 `store_failed`)를 돌려준다. 요청 본문 파싱과 접근 판정은
 * 구현 task 가 채운다.
 */

import { httpStatusOf, type OpenReportResult } from "@/server/open-step/open-report";

const STUB_RESULT: OpenReportResult = { status: "error", code: "store_failed" };

export async function POST(request: Request): Promise<Response> {
  return Response.json(STUB_RESULT, { status: httpStatusOf(STUB_RESULT) });
}

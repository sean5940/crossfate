/**
 * 열어보기 요청을 받는 route 다 (ADR-0001 6절 `POST /api/open-step/open`).
 *
 * 지금은 스텁이다. 요청 본문도 저장소도 읽지 않고 `{ status: "error", code: "store_failed" }` 와 500 만 낸다.
 * 구현 task 가 `openReport` 와 `httpStatusOf` 에 연결한다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

export async function POST(request: Request): Promise<Response> {
  return Response.json({ status: "error", code: "store_failed" }, { status: 500 });
}

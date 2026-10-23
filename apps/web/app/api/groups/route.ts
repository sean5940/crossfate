/**
 * 그룹 만들기 요청을 받는 route 의 스텁이다 (ADR-0007 6절 `POST /api/groups`). TASK-11 이후 채운다.
 * 스텁은 요청을 읽지 않고 저장소 오류 응답만 돌려준다. 채울 때 본문은 `{ resultId, requestId, locale }` 이고 group 단계가 닫혀 있으면 404 다.
 */

import type { CreateGroupResult } from "@/server/groups/group-actions";

export async function POST(_request: Request): Promise<Response> {
  const result: CreateGroupResult = { status: "error", code: "store_failed" };
  return Response.json(result, { status: 500 });
}

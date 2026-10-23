/**
 * 그룹 들어오기 요청을 받는 route 의 스텁이다 (ADR-0007 6절 `POST /api/groups/[id]/join`). TASK-11 이후 채운다.
 * 스텁은 요청을 읽지 않고 저장소 오류 응답만 돌려준다. 채울 때 본문은 multipart/form-data 이고 `setCookie` 칸은 Set-Cookie 헤더로 옮긴다.
 */

import type { JoinGroupResult } from "@/server/groups/group-actions";

export async function POST(_request: Request, _ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  const result: JoinGroupResult = { status: "error", code: "store_failed" };
  return Response.json(result, { status: 500 });
}

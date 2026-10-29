/**
 * 그룹 지우기 요청을 받는 route 다 (ADR-0007 6절 `POST /api/groups/[id]/delete`). 본문은 없다.
 * group 단계가 닫혀 있으면 저장소를 읽지 않고 404 로 답한다.
 */

import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { deleteGroup, groupHttpStatus } from "@/server/groups/group-actions";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!isPhaseReleased("group")) return new Response(null, { status: 404 });
  const { id } = await ctx.params;
  const result = await deleteGroup({ groupId: id }, request.headers.get("cookie"));
  return Response.json(result, { status: groupHttpStatus(result) });
}

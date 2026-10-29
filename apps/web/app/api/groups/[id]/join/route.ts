/**
 * 그룹 들어오기 요청을 받는 route 다 (ADR-0007 6절 `POST /api/groups/[id]/join`).
 * 본문은 multipart/form-data 이고 `setCookie` 칸은 본문에서 빼서 Set-Cookie 헤더로 옮긴다. group 단계가 닫혀 있으면 404 다.
 */

import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { groupHttpStatus, joinGroup, type JoinGroupResult } from "@/server/groups/group-actions";

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!isPhaseReleased("group")) return new Response(null, { status: 404 });
  const { id } = await ctx.params;
  const form = await request.formData().catch(() => null);
  if (form === null) {
    const invalid: JoinGroupResult = { status: "error", code: "invalid_input" };
    return Response.json(invalid, { status: groupHttpStatus(invalid) });
  }
  const result = await joinGroup({
    groupId: id,
    requestId: String(form.get("requestId") ?? ""),
    form,
    locale: String(form.get("locale") ?? ""),
  });
  const status = groupHttpStatus(result);
  if (result.status !== "joined") return Response.json(result, { status });
  const { setCookie, ...body } = result;
  const response = Response.json(body, { status });
  if (setCookie !== "") response.headers.append("Set-Cookie", setCookie);
  return response;
}

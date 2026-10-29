/**
 * 그룹 만들기 요청을 받는 route 다 (ADR-0007 6절 `POST /api/groups`).
 * 본문은 `{ resultId, requestId, locale }` 이고 group 단계가 닫혀 있으면 저장소를 읽지 않고 404 로 답한다.
 */

import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { createGroup, groupHttpStatus, type CreateGroupResult } from "@/server/groups/group-actions";

export async function POST(request: Request): Promise<Response> {
  if (!isPhaseReleased("group")) return new Response(null, { status: 404 });
  const body: unknown = await request.json().catch(() => null);
  const fields = body !== null && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const { resultId, requestId, locale } = fields;
  if (typeof resultId !== "string" || typeof requestId !== "string" || typeof locale !== "string") {
    const invalid: CreateGroupResult = { status: "error", code: "invalid_input" };
    return Response.json(invalid, { status: groupHttpStatus(invalid) });
  }
  const result = await createGroup({ resultId, requestId, locale }, request.headers.get("cookie"));
  return Response.json(result, { status: groupHttpStatus(result) });
}

// 결과 반응 저장·지우기 요청(ADR-0017 2절). 판정과 저장은 handleReactionRequest 가 맡는다.
import { handleReactionRequest, httpStatusOfReaction } from "@/server/reactions/handle-reaction";

export async function POST(request: Request): Promise<Response> {
  const result = await handleReactionRequest(request);
  return Response.json(result, { status: httpStatusOfReaction(result) });
}

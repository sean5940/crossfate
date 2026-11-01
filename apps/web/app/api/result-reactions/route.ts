// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import { handleReactionRequest, httpStatusOfReaction } from "@/server/reactions/handle-reaction";

export async function POST(request: Request): Promise<Response> {
  const result = await handleReactionRequest(request);
  return Response.json(result, { status: httpStatusOfReaction(result) });
}

/**
 * 뽑기 발급 요청을 받는다 (ADR-0035 2.4·6절). 판정은 `handleDrawRequest` 가 하고 여기서는 응답으로 옮긴다.
 */

import { drawResponse, handleDrawRequest } from "@/server/omikuji/handle-draw";

export async function POST(request: Request): Promise<Response> {
  return drawResponse(await handleDrawRequest(request));
}

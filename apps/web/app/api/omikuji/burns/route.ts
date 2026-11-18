/**
 * 불태우기 요청을 받는다 (ADR-0041 2.6·6절). 판정은 `handleBurnRequest` 가 하고 여기서는 응답으로 옮긴다.
 */

import { jsonNoStore } from "@/server/ad-unlock/handlers";
import { handleBurnRequest } from "@/server/omikuji/burn";

export async function POST(request: Request): Promise<Response> {
  return jsonNoStore(await handleBurnRequest(request));
}

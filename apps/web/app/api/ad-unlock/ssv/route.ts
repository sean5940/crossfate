/**
 * 보상형 광고 서버 측 확인(SSV) 콜백을 받는다 (ADR-0037 2.4·6절). 스텁 처리기를 감싼다. TASK-1 이 처리기를 채운다.
 */

import { handleSsvCallback, jsonNoStore } from "@/server/ad-unlock/handlers";

export async function GET(request: Request): Promise<Response> {
  return jsonNoStore(await handleSsvCallback(request));
}

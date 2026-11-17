/**
 * 광고로 열기 요청을 받는다 (ADR-0037 2.5·6절). 판정은 `handleAdRequest` 가 하고 여기서는 응답으로 옮긴다.
 */

import { handleAdRequest, jsonNoStore } from "@/server/ad-unlock/handlers";

export async function POST(request: Request): Promise<Response> {
  return jsonNoStore(await handleAdRequest(request));
}

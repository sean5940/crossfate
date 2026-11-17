/**
 * 광고로 열기 요청의 확정 여부를 알려 준다 (ADR-0037 2.5·6절).
 */

import { handleAdRequestStatus, jsonNoStore } from "@/server/ad-unlock/handlers";

export async function GET(request: Request, { params }: { params: Promise<{ requestId: string }> }): Promise<Response> {
  const { requestId } = await params;
  return jsonNoStore(await handleAdRequestStatus(request, requestId));
}

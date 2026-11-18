/**
 * 불태우기 요청의 확정 여부를 알려 준다 (ADR-0041 2.6·6절).
 */

import { jsonNoStore } from "@/server/ad-unlock/handlers";
import { handleBurnStatus } from "@/server/omikuji/burn";

export async function GET(request: Request, { params }: { params: Promise<{ requestId: string }> }): Promise<Response> {
  const { requestId } = await params;
  return jsonNoStore(await handleBurnStatus(request, requestId));
}

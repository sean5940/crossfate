/**
 * 무료 열기 동안 결제 화면 주소를 307 로 돌려보낸다 (ADR-0069 2.8).
 *
 * `next.config.ts` 의 `beforeFiles` rewrite 가 결과·궁합·그룹 결제 화면 주소를 여기로 돌린다.
 * 보낼 곳은 `checkoutRedirectPath` 가 정한다. 결제 화면을 그리지 않으므로 결제 대행 요청과 구매 이벤트가 생기지 않는다.
 */

import { checkoutRedirectInputOf, checkoutRedirectPath } from "@/server/paid-sale/checkout-redirect";
import { checkoutRedirectLookup } from "@/server/paid-sale/checkout-redirect-lookup";

export async function GET(request: Request): Promise<Response> {
  const location = await checkoutRedirectPath(checkoutRedirectInputOf(new URL(request.url)), checkoutRedirectLookup());
  return new Response(null, { status: 307, headers: { Location: location, "cache-control": "no-store" } });
}

/**
 * 결제 화면 주소 판정(`checkoutRedirectPath`)이 쓰는 저장소 조회다.
 * 판정 모듈은 `next.config.ts` 가 읽어 저장소를 가져오지 않으므로 조회는 이 파일에 따로 둔다.
 */

import "server-only";

import { getMatch, getReading } from "@/lib/store";

import type { CheckoutRedirectLookup } from "./checkout-redirect";

export function checkoutRedirectLookup(): CheckoutRedirectLookup {
  return {
    readingExists: async (id) => (await getReading(id)) !== null,
    matchExists: async (id) => (await getMatch(id)) !== null,
  };
}

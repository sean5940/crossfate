import "server-only";

/**
 * 요청 헤더에서 접속 나라를 읽는 유일한 곳이다. 테스트가 `vi.mock` 으로 이 모듈을
 * 대체해 나라를 바꾼다(ADR-0012 2절).
 */
import { headers } from "next/headers";

import { isGlobalSalesOpen, type AppLocale } from "@/i18n/config";
import { readAccessCountry } from "@/lib/geo/access-country";

import { isOverseasSalesEnabled, saleContextFor, type SaleContext } from "./sale-offer";

export async function getAccessCountry(): Promise<string | null> {
  return readAccessCountry(await headers());
}

export async function getSaleContext(locale: AppLocale): Promise<SaleContext> {
  return saleContextFor({
    country: await getAccessCountry(),
    locale,
    // 판매 스위치(GLOBAL_SALES)다. 영어판 스위치(GLOBAL_LAUNCH)와 따로 켠다(ADR-0014 6절).
    salesOpen: isGlobalSalesOpen(),
    overseasSales: isOverseasSalesEnabled(),
  });
}

import "server-only";

// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";

import { saleContextFor, type SaleContext } from "./sale-offer";

export async function getAccessCountry(): Promise<string | null> {
  return null;
}

export async function getSaleContext(locale: AppLocale): Promise<SaleContext> {
  return saleContextFor({ country: null, locale, globalLaunch: false });
}

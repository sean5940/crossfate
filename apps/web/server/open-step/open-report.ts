/**
 * 열어보기 요청을 처리하는 서비스다 (ADR-0001 6절 `openReport`·`httpStatusOf`).
 *
 * 판정 순서는 입력 검증, 접근 판정, 구매 찾기, 리포트 존재 확인, 열람 시각 저장, 본문·궁합 유료 항목 읽기다.
 * 존재 확인은 `loadReportOutline` 으로 제목과 목차만 읽는다. 리포트가 없으면 열람 시각을 저장하기 전에 `not_found` 로 끝낸다.
 * 이 단계가 없으면 결과를 지운 뒤에 누른 구매자가 볼 본문 없이 환불 기회만 잃는다.
 * 본문(`loadReportSections`)은 `markOpened` 가 `opened` 나 `already_opened` 를 돌려준 뒤에만 읽는다.
 * 궁합이면 같은 때에 유료 항목(`loadMatchPaidItems`)도 읽고 운세는 읽지 않아 `paidItems` 가 null 이다.
 * 동시에 온 두 요청이 `opened` 와 `already_opened` 를 하나씩 받아도 둘 다 본문과 항목을 받는다.
 * 접근이 막힌 요청은 저장소를 읽지 않는다.
 * 입력이 어긋나면 `invalid_input`, 접근이 막히면 `forbidden`, 구매나 리포트가 없으면 `not_found`,
 * 열 수 없는 구매이면 `not_openable` 이다. 접근 판정·구매 읽기·존재 확인(리포트 없음 밖의 오류)·열람 시각 저장·본문과 항목 읽기가 던지면
 * `store_failed` 이고 서버 로그에 오류 메시지만 남긴다. 본문과 항목은 로그에 싣지 않는다.
 * 본문이나 항목 읽기가 열람 시각 저장 뒤에 던지면 열람 시각은 남은 채 `store_failed` 가 난다. 다시 누르면 `already_opened` 로 둘 다 받는다.
 * `deps` 를 빼면 `getPurchaseStore()`·`systemClock`·`getReportAccess()` 를 쓴다.
 */

import { isLocaleEnabled } from "@/i18n/config";
import type { AppLocale } from "@/i18n/config";
import { isPremiumProduct } from "@/server/purchases/purchase-rules";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";
import type { Clock } from "@/server/time";

import { getReportAccess } from "./report-access";
import type { ReportAccess } from "./report-access";
import { ReportUnavailableError, loadMatchPaidItems, loadReportOutline, loadReportSections } from "./report-content";
import type { MatchPaidItems, ReportSection } from "./report-content";

export type OpenReportErrorCode = "invalid_input" | "forbidden" | "not_found" | "not_openable" | "store_failed";

export type OpenReportResult =
  | { status: "opened"; sections: ReportSection[]; paidItems: MatchPaidItems | null }
  | { status: "error"; code: OpenReportErrorCode };

export interface OpenReportDeps {
  store: PurchaseStore;
  clock: Clock;
  access: ReportAccess;
}

const HTTP_STATUS_OF_ERROR = {
  invalid_input: 400,
  forbidden: 403,
  not_found: 404,
  not_openable: 409,
  store_failed: 500,
} as const;

const failure = (code: OpenReportErrorCode): OpenReportResult => ({ status: "error", code });

/** 요청 본문이 열어보기 입력인지 본다. 상품이 두 상품 안이고 `subjectId` 가 빈 문자열이 아닌 문자열일 때만 참이다. 여분 칸은 무시한다. */
export function isOpenInput(value: unknown): value is { product: PremiumProduct; subjectId: string } {
  if (typeof value !== "object" || value === null) return false;
  const { product, subjectId } = value as { product?: unknown; subjectId?: unknown };
  return isPremiumProduct(product) && typeof subjectId === "string" && subjectId !== "";
}

/** 요청 본문의 locale 값을 읽는다. 켜진 로케일 문자열일 때만 그 값이고 없음·타입 어긋남·꺼진 로케일은 ko 다. */
export function openLocaleOf(value: unknown): AppLocale {
  return typeof value === "string" && isLocaleEnabled(value) ? value : "ko";
}

export async function openReport(
  input: { product: PremiumProduct; subjectId: string; locale?: AppLocale },
  request: Request,
  deps?: OpenReportDeps,
): Promise<OpenReportResult> {
  if (!isOpenInput(input)) return failure("invalid_input");

  try {
    const { store, clock, access } = deps ?? { store: getPurchaseStore(), clock: systemClock, access: getReportAccess() };
    if (!(await access.canView(input.product, input.subjectId, request))) return failure("forbidden");

    const purchase = await store.findBySubject(input.product, input.subjectId);
    if (purchase === null) return failure("not_found");

    // 없으면 undefined 그대로 넘긴다. 읽기 함수가 ko 로 읽는다.
    const locale = input.locale;

    try {
      await loadReportOutline(input.product, input.subjectId, locale);
    } catch (error) {
      if (error instanceof ReportUnavailableError) return failure("not_found");
      throw error;
    }

    const marked = await store.markOpened(purchase.id, clock.now());
    if (marked.result === "not_openable") return failure("not_openable");

    const [sections, paidItems] = await Promise.all([
      loadReportSections(input.product, input.subjectId, locale),
      // 유료 항목은 궁합에만 있다. 운세는 읽지 않고 null 이다.
      // locale 이 없으면 인자를 빼고 불러 이 에픽 전 호출 모양을 지킨다.
      input.product !== "match-deep"
        ? Promise.resolve(null)
        : locale === undefined
          ? loadMatchPaidItems(input.subjectId)
          : loadMatchPaidItems(input.subjectId, locale),
    ]);
    return { status: "opened", sections, paidItems };
  } catch (error) {
    console.error("[open-step] store_failed", error instanceof Error ? error.message : String(error));
    return failure("store_failed");
  }
}

export function httpStatusOf(result: OpenReportResult): 200 | 400 | 403 | 404 | 409 | 500 {
  return result.status === "opened" ? 200 : HTTP_STATUS_OF_ERROR[result.code];
}

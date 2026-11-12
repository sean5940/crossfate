/**
 * epic-20261104 인수 테스트의 브라우저·언어·판매 문맥이다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다(`fixtures.ts` 머리의 전체 목록에서 이 모듈 몫).
 * 상대 경로는 `integration_test/acceptance/epic-20261104/` 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
 *   vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
 *   vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
 *
 * - 영어 켬: `enabledLocales`·`isEnabledLocale`·`isLocaleEnabled` 를 ko·en 켬으로 바꾼다. 환경 값(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`)은 건드리지 않는다.
 * - 판매 열림/꺼짐: `isPaidSaleOpen` 의 낸 값을 `useSaleOpen` 으로 정한다. 정하지 않으면 원래 판정(ko 열림, en 닫힘)이다.
 * - 판매가 꺼진 「`ko` + 꺼진 나라」 판은 `ko` 렌더에 `isPaidSaleOpen` false 를 강제해 흉내 낸다.
 *   시험 진입점에 접속 나라 칸이 없고 `fixtureHeadersModule` 은 쿠키 헤더만 낸다(구현 문서 판정 요약 2번).
 * - 머리 단언은 TC 시험 몸체 첫머리에서 부른다. 파일 머리나 `beforeAll` 에 두지 않는다. 한 문맥이 어긋나도 다른 TC 가 함께 빨개지지 않게 하려는 규칙이다.
 * - 끝은 `afterEach(resetEpicContext)` 로 되돌린다. `afterEach` 를 이 모듈이 직접 등록하지 않는다.
 */

import {
  creatorContext,
  otherBrowserContexts,
  restoreOwnerSecret,
  useBrowserContext,
  useOwnerSecret,
} from "../../result-expectation-gap/support/browser-context";
import { resetModuleHolders, useSaleOpen } from "../../e2-e3-54-23/support/module-holders";

export { requestCookieModule } from "../../result-expectation-gap/support/browser-context";
export { englishConfigModule } from "../../result-expectation-gap/support/english-context";
export { paidSaleGateModuleOf, useSaleOpen } from "../../e2-e3-54-23/support/module-holders";

/** 다른 브라우저의 세 꼴이다. 쿠키 없음, 다른 결과의 소유 쿠키, 변조한 소유 쿠키. */
export type OtherBrowserKind = "none" | "other-result" | "tampered";

/** 판매가 꺼진 두 판이다. `en` 판과 `ko` + 꺼진 나라 판이다. */
export type SalesOffKind = "en" | "ko-foreign";

/** 결과를 만든 브라우저 문맥을 고른다. 그 결과의 소유 쿠키를 내고 소유 확인 열쇠를 시험 값으로 둔다. */
export function useCreatorBrowser(resultId: string): void {
  useBrowserContext(creatorContext(resultId));
  useOwnerSecret();
}

/** 다른 브라우저 문맥을 고른다. `resultId` 는 창작자 쿠키를 변조하거나 비켜 갈 때 기준이 되는 결과 아이디다. */
export function useOtherBrowser(resultId: string, kind: OtherBrowserKind = "none"): void {
  const context = otherBrowserContexts(resultId).find((candidate) => candidate.name === kind);
  if (context === undefined) throw new Error(`알 수 없는 다른 브라우저 꼴: ${kind}`);
  useBrowserContext(context);
  useOwnerSecret();
}

/** 판매가 열린 `ko` 판을 만들고 렌더할 로캘을 낸다. */
export function useSalesOpenKo(): "ko" {
  useSaleOpen(true);
  return "ko";
}

/** 판매가 꺼진 판을 만들고 렌더할 로캘을 낸다. `ko-foreign` 은 `ko` 렌더에 판매 꺼짐을 강제한 것이다. */
export function useSalesOff(kind: SalesOffKind): "ko" | "en" {
  useSaleOpen(false);
  return kind === "en" ? "en" : "ko";
}

/** 브라우저 문맥, 소유 확인 열쇠, 판매 여부를 처음 상태로 돌린다. */
export function resetEpicContext(): void {
  restoreOwnerSecret();
  useBrowserContext(null);
  resetModuleHolders();
}

/**
 * 결과를 만든 브라우저 문맥의 머리 단언이다. `readRequestCookieHeader()` 가 낸 쿠키 헤더를 운영 소유 확인(`getCreatorCheck().isCreator`)이 그 결과의 만든 사람으로 읽어야 한다.
 * TC 파일이 request-cookie 모듈 대체 줄을 빠뜨리면 화면이 「다른 브라우저」 로 그려져 「없다」 류 단언이 거짓 통과하는 일을 막는다.
 */
export async function assertCreatorBrowserHead(resultId: string): Promise<void> {
  const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
  const { getCreatorCheck } = await import("@/server/result-view/creator-check");
  const header = await readRequestCookieHeader();
  if (!(await getCreatorCheck().isCreator(resultId, header))) {
    throw new Error(`결과를 만든 브라우저 문맥이어야 하는데 쿠키 헤더가 ${resultId} 의 소유로 읽히지 않는다. request-cookie 모듈 대체 줄과 useCreatorBrowser() 호출을 본다.`);
  }
}

/** 판매가 열린 판의 머리 단언이다. `ko` 에서 `isPaidSaleOpen` 이 true 여야 한다. */
export async function assertSalesOpenHead(): Promise<void> {
  const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");
  if (!isPaidSaleOpen("ko")) throw new Error("판매가 열린 판이어야 하는데 isPaidSaleOpen('ko') 가 false 다. 이 TC 앞에서 useSalesOpenKo() 를 불렀는지 본다.");
}

/** 판매가 꺼진 판의 머리 단언이다. `en` 이 켜져 있고 해당 로캘에서 `isPaidSaleOpen` 이 false 여야 한다. */
export async function assertSalesOffHead(kind: SalesOffKind): Promise<void> {
  const { enabledLocales } = await import("@/i18n/config");
  const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");
  const locale = kind === "en" ? "en" : "ko";
  if (!enabledLocales().includes("en")) throw new Error("enabledLocales() 에 en 이 없다. 영어 켬 모듈 대체가 걸렸는지 본다.");
  if (isPaidSaleOpen(locale)) throw new Error(`판매가 꺼진 판이어야 하는데 isPaidSaleOpen('${locale}') 가 true 다. 이 TC 앞에서 useSalesOff('${kind}') 를 불렀는지 본다.`);
}

/**
 * 결과 페이지(`resultPageElement`)를 vitest 에서 HTML 로 렌더하는 도우미다.
 *
 * 앞 에픽 `page-env.ts` 의 대체 값을 그대로 쓰되 두 가지가 다르다.
 * (1) 저장된 결과에 성별(`female`)과 닉네임(`시험`)을 넣는다. 성별이 있어야 사지 않음 상태에서 결제 진입이 나온다.
 * (2) 소유 쿠키는 `next/headers` 대체(`sessions.ts`)가 낸다. 문맥(`BrowserContext`)의 cookie 문자열을 세션으로 바꿔 쓴다.
 *
 * `vi.mock` 은 호이스팅 때문에 도우미가 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/result-expectation-gap/ 바로 아래 시험 파일 기준이다.
 * test/acceptance/result-expectation-gap/ 아래 파일은 `./` 를 `../../../integration_test/acceptance/result-expectation-gap/` 로 바꾼다.
 * 이 base 에서 `en` 은 꺼져 있어 `resultPageElement("en", …)` 가 던진다. 영어를 렌더하는 시험은 영어 문맥 도우미로 켠다.
 *   (`./support/english-context` 의 `englishConfigModule` 을 `@/i18n/config` 대체로 걸고 `afterAll` 에서 되돌린다. 환경 값 대입은 쓰지 않는다.)
 *
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/english-context")).englishConfigModule(await importOriginal()));
 *   afterAll(() => { vi.doUnmock("@/i18n/config"); vi.resetModules(); });
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
 *   vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
 *   vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("./support/store-swap")).reactionStoreModule(await importOriginal()));
 *   vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-swap")).holderPurchaseStoreModule);
 *   vi.mock("@/server/open-step/report-content-source", async () => (await import("./report-source-ids")).reportContentSourceModule);
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
 *   }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
 *   vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
 *   vi.mock("@/lib/db", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./page-render")).pageLibDbModule,
 *   }));
 *
 * 시험은 beforeEach 에서 `useStore(구매 저장소)` 와 `useRenderContext(문맥, 결과 id)` 로 상태를 고르고 `afterEach(resetRenderContext)` 로 되돌린다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { Locale as AppLocale } from "@crossfate/narrate";

import { T_NEW } from "../epic-20261104/support/clock";
import { libDbModule, renderToHtmlStream } from "../open-to-unlock/support/page-env";
import { OWNER_SECRET_FOR_TESTS, resetSession, useSession } from "../open-to-unlock/support/sessions";
import type { BrowserSession } from "../open-to-unlock/support/sessions";

import { restoreOwnerSecret, useBrowserContext } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";

/** 골든과 도우미가 쓰는 고정 결과 id 다. `r-reg-` 결과가 아니라 읽기 원천 없이도 그려진다. */
export const GOLDEN_RESULT_ID = "golden-result";

const SAVED_AT = "2026-09-06T00:00:00.000Z";

/** 성별이 있는 저장된 결과다. */
function savedGoldenReading(id: string) {
  return { id, nickname: "시험", input: { date: "1990-05-15", gender: "female" as const }, createdAt: SAVED_AT };
}

/** `libDbModule` 을 펼치고 `getReading` 만 성별이 있는 결과로 바꾼 `@/lib/db` 대체 값이다. */
export const pageLibDbModule = {
  ...libDbModule,
  store: () => ({ ...libDbModule.store(), getReading: async (id: string) => savedGoldenReading(id) }),
};

/** `이름=값; 이름=값` 꼴 cookie 문자열을 `next/headers` 대체가 읽는 세션으로 바꾼다. 쿠키가 없으면 빈 세션이다. */
export function sessionForContext(context: BrowserContext): BrowserSession {
  const cookies = new Map<string, string>();
  for (const pair of (context.cookie ?? "").split("; ")) {
    const at = pair.indexOf("=");
    if (at > 0) cookies.set(pair.slice(0, at), pair.slice(at + 1));
  }
  return { name: context.name === "creator" ? "P" : "O", cookies };
}

/** 렌더 문맥을 고른다. 요청 쿠키 대체와 `next/headers` 세션과 시험 열쇠를 함께 맞춘다. */
export function useRenderContext(context: BrowserContext, _resultId: string): void {
  useBrowserContext(context);
  useSession(sessionForContext(context));
}

/** `useRenderContext` 가 바꾼 상태를 되돌린다. 시험 파일이 afterEach 에서 부른다. */
export function resetRenderContext(): void {
  resetSession();
  restoreOwnerSecret();
}

/** 시험 열쇠 값이다. 다시 내보낸다. */
export { OWNER_SECRET_FOR_TESTS };

/** 결과 페이지를 끝까지 렌더한 HTML 문자열이다. 던지면 그대로 던진다. */
export async function renderResultHtml(locale: AppLocale, id: string): Promise<string> {
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return renderToHtmlStream(await resultPageElement(locale, id));
}

/**
 * 사지 않은 결과의 유료 안내 자리 안 결제 화면 진입 버튼 Key 다.
 * epic-20261104 가 결과 화면의 결제 구획(옛 Key `01.paid_checkout_entry`)을 걷고 안내 카드의 이 버튼을 뒀다(ADR-0029 2.1·2.3·2.9).
 */
export const GUIDE_BUTTON_KEY = "ux.epic_20261104.03.guide_button";

/** 결제 화면의 한 덩어리 Key 다. 결과 화면에 있던 결제 구획(상품 안내·결제 전 안내·동의 칸·결제 버튼)이 이 안으로 옮겨 갔다. */
export const CHECKOUT_BLOCK_KEY = "ux.epic_20261104.04.checkout_block";

/**
 * 결제 진입 골든을 뽑고 견줄 때 결제 화면에 넘기는 시각이다. 법 고지 문구 판이 시각으로 갈리므로 고정한다(ADR-0029 2.5).
 * 해요체 판이 선 뒤(`T_NEW`)로 고정해 벽시계가 판 시작 시각을 지나도 골든이 흔들리지 않는다.
 */
export const CHECKOUT_GOLDEN_NOW = (): Date => T_NEW();

/**
 * 그 결과의 luck-deep 결제 화면(`/result/<id>/checkout`)을 끝까지 렌더한 HTML 문자열이다. 던지면 그대로 던진다.
 * 결제 화면 시험 진입점은 ADR-0029 6절 `checkoutPageElement` 다.
 */
export async function renderCheckoutHtml(locale: "ko" | "en", id: string, now: Date): Promise<string> {
  const { checkoutPageElement } = await import("@/test-support/epic-20261104/checkout");
  return renderToHtmlStream(await checkoutPageElement({ product: "luck-deep", subjectId: id, locale, now }));
}

const USE_ID_PATTERNS = [/«[^»]*»/g, /_R_[A-Za-z0-9]*_/g, /_r_[A-Za-z0-9]+_/g];

/**
 * 골든과 지금 판 조각(`01.paid_slot` 자식 HTML, 사지 않음은 결제 화면 덩어리)을 같은 기준으로 맞춘다.
 * 결과 id 를 `__RESULT_ID__` 로, React `useId` 꼴을 `__ID__` 로 바꾼다.
 * 옛 결제 진입 Key(`paid_checkout_entry`) 속성을 지우던 줄은 그 요소가 결과 화면에서 걷혀 뺐다.
 */
export function normalizeSlotHtml(html: string, id: string): string {
  let out = html.split(id).join("__RESULT_ID__");
  for (const pattern of USE_ID_PATTERNS) out = out.replace(pattern, "__ID__");
  return out;
}

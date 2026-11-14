/**
 * 결과·궁합 페이지를 vitest 에서 렌더하는 환경이다.
 *
 * 페이지는 요청 범위(`next/headers`)와 저장된 결과(`@/lib/db` 의 `store()`)와 라우터 훅(`next/navigation`)에 기댄다.
 * 서버 액션은 `revalidatePath`(`next/cache`)를 쓰고 opengraph 는 `next/og` 의 `ImageResponse` 를 쓴다.
 * 이 파일은 그 대체 값과 페이지를 HTML 로 만드는 도우미를 낸다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/open-to-unlock/ 바로 아래 시험 파일 기준이다.
 * next 는 apps/web 에만 깔려 있어 루트 시험 파일의 `next/headers` 는 풀리지 않는다.
 * 그러면 대체 키가 페이지가 부르는 실제 모듈과 어긋나 대체가 걸리지 않으므로 server-only 와 같이 apps/web 쪽 실제 경로로 건다.
 *
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/page-env")).nextHeadersModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/page-env")).navigationHooks,
 *   }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("./support/page-env")).nextCacheModule);
 *   vi.mock("@/node_modules/next/og.js", async () => (await import("./support/page-env")).nextOgModule);
 *   vi.mock("@/lib/db", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/page-env")).libDbModule,
 *   }));
 *
 * 페이지·서버 액션·opengraph 는 정적 import 하지 않는다. 수집 오류를 막으려고 `renderPage` 가 동적 import 한다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import type { ReactElement } from "react";

import type { Purchase } from "@/lib/db/types";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { found } from "./assert-helpers";
import { FIXTURE_SUBJECTS, fixtureReport } from "./fixtures";
import { buildForbiddenSentences, htmlToText } from "./forbidden";
import { holderPurchaseStoreModule } from "./store-holder";
import { React, ReactDOMServer } from "./web-modules";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

/** 요청 쿠키와 헤더가 비어 있는 요청 범위다. */
export const nextHeadersModule = {
  cookies: async () => ({
    get: () => undefined,
    getAll: () => [],
    has: () => false,
    set: () => undefined,
    delete: () => undefined,
  }),
  headers: async () => new Headers(),
};

/**
 * 라우터 맥락이 없는 서버 렌더에서는 `useSearchParams` 가 null 을 돌려줘 결제 폼이 던진다.
 * 빈 쿼리를 돌려주는 훅 셋만 덮어쓰고 `notFound`·`redirect` 는 원래 값을 쓴다.
 */
export const navigationHooks = {
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
};

/** 캐시 무효화는 아무것도 하지 않는다. */
export const nextCacheModule = {
  revalidatePath: () => undefined,
  revalidateTag: () => undefined,
};

/** 이미지를 그리지 않고 요소를 HTML 문자열로 바꿔 응답 본문에 담는다. 본문 문장이 이미지 요소에 들어가도 시험이 찾을 수 있다. */
class FakeImageResponse extends Response {
  constructor(element: ReactElement) {
    super(ReactDOMServer.renderToStaticMarkup(element), { headers: { "content-type": "image/png" } });
  }
}

export const nextOgModule = { ImageResponse: FakeImageResponse };

const SAVED_AT = "2026-11-02T01:00:00.000Z";

/**
 * 성별 있는 저장 결과가 필요한 시험이 결과 id 앞에 붙이는 머리말이다. 이 머리말이 없는 id 는 이전과 똑같이 성별 없는 결과다.
 * epic-20261104 뒤로 성별 없이 만든 결과에는 구매 진입(안내 카드)을 그리지 않는다(결제 화면이 그런 결과를 되돌려 보낸다).
 * 그래서 「판매가 열린 접속의 개인 결과 페이지에 구매 진입이 있다」를 보는 시험은 `genderedSubject(이름)` 으로 만든 id 를 쓴다.
 */
export const GENDERED_SUBJECT_PREFIX = "gendered-";

/** 성별 있는 저장 결과를 내는 결과 id 를 만든다. */
export function genderedSubject(name: string): string {
  return `${GENDERED_SUBJECT_PREFIX}${name}`;
}

/**
 * 저장된 결과다. 생년월일 칸만 채운 값이라 페이지가 계산에 쓸 수 있는 가장 단순한 꼴이다.
 * id 가 `GENDERED_SUBJECT_PREFIX` 로 시작할 때만 성별 칸을 더한다.
 */
function savedReading(id: string) {
  if (id.startsWith(GENDERED_SUBJECT_PREFIX)) return { id, input: { date: "1990-05-15", gender: "female" as const }, createdAt: SAVED_AT };
  return { id, input: { date: "1990-05-15" }, createdAt: SAVED_AT };
}

/** 열어보기 구매 기록을 기존 구매 모양으로 옮긴다. 기존 코드가 `findPurchase` 로 같은 구매를 보게 한다. */
function legacyPurchase(record: PurchaseRecord): Purchase {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    transactionId: null,
    paidAt: (record.paymentConfirmedAt ?? new Date(0)).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey,
    refundedAt: record.refundedAt?.toISOString() ?? null,
    consentedAt: null,
  };
}

/**
 * `@/lib/db` 의 `store()` 를 메모리 대역으로 바꾼다. 서버 액션이 실제 파일 저장소(`.data/store.json`)에 구매를 쓰지 않게 하는 것이 첫째 이유다.
 * 어떤 id 로 물어도 저장된 결과가 있는 것으로 답한다. 구매 조회는 시험이 `useStore` 로 넣은 저장소의 기록을 읽는다.
 * 구매 기록 쓰기는 저장하지 않고 결제 전 상태의 구매를 만들어 돌려주기만 한다.
 */
export const libDbModule = {
  store: () => ({
    kind: "file" as const,
    saveReading: async (_input: unknown, _nickname?: string) => savedReading("saved"),
    getReading: async (id: string) => savedReading(id),
    deleteReading: async (_id: string) => true,
    saveMatch: async (a: string, b: string) => ({ id: "saved", a, b, createdAt: SAVED_AT }),
    getMatch: async (id: string) => ({ id, a: `${id}-a`, b: `${id}-b`, createdAt: SAVED_AT }),
    findPurchase: async (productId: string, targetId: string): Promise<Purchase | null> => {
      const record = await holderPurchaseStoreModule.getPurchaseStore().findBySubject(productId as PremiumProduct, targetId);
      return record === null ? null : legacyPurchase(record);
    },
    recordPurchase: async (
      productId: string,
      targetId: string,
      transactionId: string | null,
      settled: boolean,
      payment?: { amount?: number; paymentId?: string; consentedAt?: string },
    ): Promise<Purchase> => ({
      id: "recorded",
      productId: productId as Purchase["productId"],
      targetId,
      transactionId,
      paidAt: SAVED_AT,
      settled,
      amount: payment?.amount ?? null,
      paymentId: payment?.paymentId ?? null,
      refundedAt: null,
      consentedAt: payment?.consentedAt ?? null,
    }),
    markPurchaseRefunded: async (_paymentId: string, _at: string): Promise<Purchase | null> => null,
    purgeExpired: async (_readingsBefore: string, _purchasesBefore: string) => ({ readings: 0, purchases: 0 }),
  }),
};

/** 스트리밍 렌더로 끝까지 읽은 HTML 문자열이다. 페이지 안의 async 서버 컴포넌트도 끝나야 읽힌다. */
export async function renderToHtmlStream(element: ReactElement): Promise<string> {
  const stream = await ReactDOMServer.renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
}

/** 저장소 루트 기준 경로(`apps/web/...`)를 절대 경로로 바꾼다. */
export function absoluteModulePath(modulePath: string): string {
  return resolve(REPO_ROOT, modulePath);
}

const PAGE_MODULES: Record<PremiumProduct, string> = {
  "luck-deep": "apps/web/app/[locale]/result/[id]/page.tsx",
  "match-deep": "apps/web/app/[locale]/match/[id]/page.tsx",
};

/** 앱 레이아웃이 감싸 주는 문구 공급자를 직접 감싼다. 페이지 안의 클라이언트 컴포넌트가 문구를 읽는다. */
async function withI18n(element: ReactElement): Promise<ReactElement> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  return React.createElement(I18nProvider, { locale: "ko", messages: pickClientMessages(getMessages("ko").ui) }, element);
}

/** 페이지 기본 export 가 돌려준 요소를 문구 공급자로 감싸 HTML 문자열로 렌더한다. */
export async function renderPageElement(element: ReactElement): Promise<string> {
  return renderToHtmlStream(await withI18n(element));
}

/** 상품의 결과·궁합 페이지 기본 export 를 `locale` ko 와 `id` 로 불러 HTML 문자열로 렌더한다. 던지면 그대로 던진다. */
export async function renderPage(product: PremiumProduct, subjectId: string): Promise<string> {
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(PAGE_MODULES[product]))) as {
    default: (props: { params: Promise<{ locale: string; id: string }> }) => Promise<ReactElement> | ReactElement;
  };
  const element = await pageModule.default({ params: Promise.resolve({ locale: "ko", id: subjectId }) });
  return renderPageElement(element);
}

/** 상품마다 쓰는 첫 subjectId 다. */
export function standardSubject(product: PremiumProduct): string {
  return FIXTURE_SUBJECTS[product][0];
}

/** HTML 에 나온 `data-ux-key` 값을 문서 순서대로 모은다. 같은 Key 가 여러 번 나오면 그만큼 담긴다. */
export function uxKeysIn(html: string): string[] {
  const dom = new JSDOM(html);
  const keys = [...dom.window.document.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key") ?? "");
  dom.window.close();
  return keys;
}

/**
 * `report-content` 의 `loadReportSections` 를 감싸 호출 수를 센다. 호출은 그대로 원래 함수로 간다.
 * 시험은 `afterEach` 에서 `restore()` 를 부른다.
 */
export async function watchLoadReportSections(): Promise<{ calls: () => number; restore: () => void }> {
  const reportContent = await import("@/server/open-step/report-content");
  const spy = vi.spyOn(reportContent, "loadReportSections");
  return { calls: () => spy.mock.calls.length, restore: () => spy.mockRestore() };
}

/**
 * 해당 subjectId 리포트의 본문 문장 가운데 HTML 원문에도 `htmlToText` 결과에도 없는 것의 목록이다.
 * 대조군(연 상태 렌더)에서 본문이 모두 보이는지 볼 때 쓴다. 빈 배열이면 모두 보인다.
 */
export function missingBody(html: string, product: PremiumProduct, subjectId: string): string[] {
  const report = found(fixtureReport(product, subjectId), `가짜 리포트 ${product} ${subjectId}`);
  const text = htmlToText(html);
  return buildForbiddenSentences([report]).filter((sentence) => !html.includes(sentence) && !text.includes(sentence));
}

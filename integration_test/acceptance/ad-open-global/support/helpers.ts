/**
 * ad-open-global 인수 테스트(node 루트)가 함께 쓰는 도우미다.
 * 도우미는 시험 대상 심볼을 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 *
 * 이 에픽 새 모듈(`@/server/ad-unlock/*`·`@/test-support/ad-unlock`)은 함수 안에서만 불러온다.
 * 결제 모드 TC 파일(`task3-pay-mode.test.ts`)이 이 파일을 불러와도 새 모듈이 모듈 그래프에 들지 않게 하려는 것이다.
 * 던질 수 있는 호출(스텁 저장소·스텁 진입점)은 모두 `settle` 로 감싸 `{ ok, value | error }` 로 돌려준다.
 *
 * 페이지를 렌더하는 시험 파일은 머리에 아래 줄을 복사한다. 상대 경로는 이 폴더 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (o) => (await import("../global-launch/support/switch")).englishOnConfig(await o<object>()));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
 *   vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
 *   vi.mock("@/node_modules/next/server.js", async (o) => ({ ...(await o<object>()), ...(await import("../global-launch/support/render")).nextServerConnection }));
 *   vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("./support/helpers")).subjectDbModule }));
 *   vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule }));
 *   vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
 *
 * 결과·궁합은 `@/lib/db` 를 이 파일의 메모리 저장소(`subjectDbModule`)로 바꾼 뒤 `seedSubject` 가 `saveReading`·`saveMatch` 로 만든다.
 * 실제 `.data/store.json` 에 생년월일을 쓰지 않게 하려는 것이다. 구매 기록은 open-to-unlock `store-holder` 의 메모리 저장소가 낸다.
 */

import type { JSX } from "react";

import { vi } from "vitest";

import type { Purchase, Store, StoredMatch, StoredReading } from "@/lib/db/types";
import type { AdUnlockDeps } from "@/server/ad-unlock/handlers";
import type { AdUnlockStore } from "@/server/ad-unlock/store";
import type { PremiumProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";
import type { AdUnlockScreenInput, TestSsvSigner } from "@/test-support/ad-unlock";

import { renderHtml } from "../../global-launch/support/render";
import { settle, type Settled } from "../../open-to-unlock/support/assert-helpers";
import { holderPurchaseStoreModule } from "../../open-to-unlock/support/store-holder";
import { AD_COOKIE, PII_BIRTH, PII_NAME, PII_PLACE, PROD_ORIGIN, T0 } from "./constants";

export { describeError, found, settle } from "../../open-to-unlock/support/assert-helpers";
export type { Settled } from "../../open-to-unlock/support/assert-helpers";
export { renderHtml } from "../../global-launch/support/render";
export { parseHtml, withHtml } from "../../global-launch/support/dom";
export { useStore as usePurchases } from "../../open-to-unlock/support/store-holder";

type Locale = "ko" | "en";

/** `new Date(iso)` 를 늘 내는 시계 대역이다(ADR-0001 `Clock`). */
export function clockAt(iso: string): Clock {
  return { now: () => new Date(iso) };
}

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 뗀다. 화면 글은 모두 이 값으로 견준다. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * 문서에서 사이트 공통 틀(`header`·`footer`)을 뺀 본문 글이다(TASK-0a 기록 (사): 공통 틀은 레이아웃의 `footer` 하나다).
 * 글이 아닌 `script`·`style` 요소도 뺀다. 원본 문서는 바꾸지 않는다.
 */
export function bodyText(doc: Document): string {
  const body = doc.body.cloneNode(true) as HTMLElement;
  for (const node of Array.from(body.querySelectorAll("header, footer, script, style"))) node.remove();
  return norm(body.textContent ?? "");
}

/** 같은 Key 가 달린 요소 수다. */
export function keyCount(doc: Document, key: string): number {
  return doc.querySelectorAll(`[data-ux-key="${key}"]`).length;
}

/** 머리가 `head` 인 Key 를 단 요소 수다. */
export function keyHeadCount(doc: Document, head: string): number {
  return doc.querySelectorAll(`[data-ux-key^="${head}"]`).length;
}

/** Key 로 찾은 첫 요소다. 없으면 null 이다. */
export function byKey(doc: ParentNode, key: string): Element | null {
  return doc.querySelector(`[data-ux-key="${key}"]`);
}

/** 글 안에 `needle` 이 나온 수다. */
export function occurrences(text: string, needle: string): number {
  return needle === "" ? 0 : text.split(needle).length - 1;
}

// ── 결과·궁합 시드 ───────────────────────────────────────────

const readings = new Map<string, StoredReading>();
const matches = new Map<string, StoredMatch>();

/** 시드한 결과·궁합을 모두 버린다. 시험마다 `beforeEach` 에서 부른다. */
export function resetSubjects(): void {
  readings.clear();
  matches.clear();
}

function newSubjectId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Buffer.from(bytes).toString("base64url");
}

/** 열어보기 구매 기록을 기존 구매 모양으로 옮긴다. 페이지가 `findPurchase` 로도 같은 구매를 보게 한다(open-to-unlock `page-env` 와 같은 꼴). */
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

const subjectStore: Store = {
  kind: "file",
  saveReading: async (input, nickname) => {
    const reading: StoredReading = { id: newSubjectId(), ...(nickname ? { nickname } : {}), input, createdAt: T0 };
    readings.set(reading.id, reading);
    return structuredClone(reading);
  },
  getReading: async (id) => {
    const reading = readings.get(id);
    return reading === undefined ? null : structuredClone(reading);
  },
  deleteReading: async (id) => readings.delete(id),
  saveMatch: async (a, b) => {
    const match: StoredMatch = { id: newSubjectId(), a, b, createdAt: T0 };
    matches.set(match.id, match);
    return { ...match };
  },
  listMatchesOf: async () => [],
  findMatchBetween: async () => null,
  deleteMatch: async () => undefined,
  getMatch: async (id) => {
    const match = matches.get(id);
    return match === undefined ? null : { ...match };
  },
  findPurchase: async (productId, targetId) => {
    const record = await holderPurchaseStoreModule.getPurchaseStore().findBySubject(productId as PremiumProduct, targetId);
    return record === null ? null : legacyPurchase(record);
  },
  recordPurchase: async () => null,
  markPurchaseRefunded: async () => null,
  purgeExpired: async () => ({ readings: 0, purchases: 0 }),
};

/** `@/lib/db` 의 `store()` 를 메모리 저장소로 바꾸는 대체 값이다. */
export const subjectDbModule = { store: (): Store => subjectStore };

const BUSAN = { lat: 35.1796, lon: 129.0756, tzOffsetMinutes: 540, city: 1838524 } as const;
const PARTNER = {
  date: "1988-07-21",
  time: "14:10",
  gender: "male",
  lat: 37.5665,
  lon: 126.978,
  tzOffsetMinutes: 540,
  place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" },
} as const;
const PARTNER_NAME = "짝시험";

export interface SeedSubjectInput {
  product: PremiumProduct;
  birth?: string;
  name?: string;
  place?: string;
  /** 결과는 언어를 저장하지 않는다. 테스트 계획 인자 꼴을 지키려고 받는다. */
  locale?: Locale;
}

/**
 * 결과(luck-deep)나 궁합(match-deep)을 하나 만들고 아이디를 낸다. 결과는 `saveReading`, 궁합은 결과 둘과 `saveMatch` 로 만든다.
 * 생년월일·이름·출생지는 비우면 개인정보 대조 글(`PII`)의 값이다. 궁합의 상대는 대조 글과 겹치지 않는 값이다.
 */
export async function seedSubject(input: SeedSubjectInput): Promise<string> {
  void input.locale;
  const { saveMatch, saveReading } = await import("@/lib/store");
  const person = await saveReading(
    {
      date: input.birth ?? PII_BIRTH,
      time: "08:30",
      gender: "female",
      lat: BUSAN.lat,
      lon: BUSAN.lon,
      tzOffsetMinutes: BUSAN.tzOffsetMinutes,
      place: { country: "KR", city: BUSAN.city, name: input.place ?? PII_PLACE, tz: "Asia/Seoul" },
    },
    input.name ?? PII_NAME,
  );
  if (input.product === "luck-deep") return person.id;
  const partner = await saveReading({ ...PARTNER, place: { ...PARTNER.place } }, PARTNER_NAME);
  return (await saveMatch(person.id, partner.id)).id;
}

// ── 화면 렌더 ───────────────────────────────────────────────

/** 시스템 시각만 `iso` 로 옮긴다. 페이지 진입점처럼 시계를 받지 않는 렌더에 쓴다. 끝에서 `unfreezeNow` 로 되돌린다. */
export function freezeNow(iso: string): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}

export function unfreezeNow(): void {
  vi.useRealTimers();
}

export interface PayScreenInput {
  screen: "result" | "match" | "detail";
  product: PremiumProduct;
  id: string;
  locale: Locale;
  country: string;
  /** 해외 결제 스위치다. 비우면 켠 것이다. en 해외 접속을 판매가 닫힌 판으로 그릴 때 false 를 넘긴다. */
  overseasSales?: boolean;
}

/**
 * 앞 에픽 진입점으로 결제 모드 화면을 렌더한다. 결과·궁합은 ADR-0012 `resultPageElement`·`matchPageElement`(루트 레이아웃 포함),
 * 결제 화면은 global-launch 인수 시험의 `checkoutPageElement`(접속 나라·판매 문맥을 받는 판)다.
 */
export async function renderPayScreen(input: PayScreenInput): Promise<Settled<string>> {
  const screens = await import("@/components/global-launch/__tests__/sale-screens");
  if (input.screen === "detail") {
    const { checkoutPageElement } = await import("../../global-launch/support/guide-entry");
    return renderHtml(() =>
      checkoutPageElement({
        product: input.product,
        subjectId: input.id,
        locale: input.locale,
        country: input.country,
        overseasSales: input.overseasSales,
      }),
    );
  }
  const make = input.screen === "result" ? screens.resultPageElement : screens.matchPageElement;
  return renderHtml(() => make({ locale: input.locale, country: input.country, id: input.id, overseasSales: input.overseasSales }));
}

/** 이 에픽 시험 진입점 `adUnlockScreenElement` 로 렌더한다. 던지면 `{ ok: false }` 다. */
export async function renderAdScreen(input: AdUnlockScreenInput): Promise<Settled<string>> {
  return renderHtml(async (): Promise<JSX.Element> => {
    const { adUnlockScreenElement } = await import("@/test-support/ad-unlock");
    return adUnlockScreenElement(input);
  });
}

// ── 상세 본문 표지 ───────────────────────────────────────────

/** `loadReportSections` 가 낸 구획 제목이다. 던지면 `{ ok: false }` 다. */
export async function sectionTitles(product: PremiumProduct, id: string, locale: Locale): Promise<Settled<string[]>> {
  return settle(async () => {
    const { loadReportSections } = await import("@/server/open-step/report-content");
    return (await loadReportSections(product, id, locale)).map((section) => section.title);
  });
}

export interface DetailBodyView {
  /** `02.detail_body` 요소 수다. */
  bodyCount: number;
  /** 미리보기 카드에 나온 제목을 뺀 대조 제목이다. */
  compared: string[];
  /** 대조 제목 가운데 문서 어디엔가 나온 것이다. */
  inPage: string[];
  /** 대조 제목 가운데 첫 `02.detail_body` 안에 나온 것이다. */
  inBody: string[];
}

/** 상세 본문 표지(테스트 계획 1절)를 읽는다. 미리보기 카드 글에 든 제목은 대조에서 뺀다. */
export function detailBodyView(doc: Document, titles: readonly string[], bodyKey: string, previewKey: string): DetailBodyView {
  const preview = norm(byKey(doc, previewKey)?.textContent ?? "");
  const page = norm(doc.documentElement.textContent ?? "");
  const body = norm(byKey(doc, bodyKey)?.textContent ?? "");
  const compared = titles.map(norm).filter((title) => title !== "" && !preview.includes(title));
  return {
    bodyCount: keyCount(doc, bodyKey),
    compared,
    inPage: compared.filter((title) => page.includes(title)),
    inBody: compared.filter((title) => body.includes(title)),
  };
}

// ── 광고 열기 요청과 SSV 콜백 ──────────────────────────────────

/** `POST /api/ad-unlock/requests` 요청이다. 쿠키를 주지 않으면 cookie 머리를 달지 않는다. */
export function adReq(input: { product: PremiumProduct; subjectId: string; locale: Locale; cookie?: string }): Request {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (input.cookie !== undefined) headers.cookie = input.cookie;
  return new Request(`${PROD_ORIGIN}/api/ad-unlock/requests`, {
    method: "POST",
    headers,
    body: JSON.stringify({ product: input.product, subjectId: input.subjectId, locale: input.locale }),
  });
}

/** `GET /api/ad-unlock/ssv?<query>` 요청이다. */
export function ssvReq(query: string): Request {
  return new Request(`${PROD_ORIGIN}/api/ad-unlock/ssv?${query}`);
}

/** 토큰을 광고 열기 쿠키 머리 값으로 만든다. */
export function adCookie(token: string): string {
  return `${AD_COOKIE}=${token}`;
}

/** `Set-Cookie` 글을 이름·값·속성으로 쪼갠다. 글이 없으면 빈 값이다. */
export function cookieParts(setCookie: string | null | undefined): { name: string; value: string; attrs: string[] } {
  if (setCookie === null || setCookie === undefined) return { name: "", value: "", attrs: [] };
  const [first = "", ...rest] = setCookie.split(";").map((piece) => piece.trim());
  const eq = first.indexOf("=");
  return { name: eq === -1 ? first : first.slice(0, eq), value: eq === -1 ? "" : first.slice(eq + 1), attrs: rest };
}

/** 광고 열기 처리기에 넘기는 문맥이다. 저장소·서명 키·구매 저장소를 TC 가 정한다. */
export interface AdWorld {
  store: AdUnlockStore;
  signer: TestSsvSigner;
  purchases: PurchaseStore;
}

/** 시험 서명 키를 만든다. */
export async function newSigner(): Promise<TestSsvSigner> {
  const { createTestSsvSigner } = await import("@/test-support/ad-unlock");
  return createTestSsvSigner();
}

/** 테스트 계획 1절 「광고 열기 요청」 의 deps 다. 광고 모드 설정, 늘 볼 수 있는 접근 판정, 늘 있는 결과다. */
export async function adDeps(world: AdWorld, at: string, overrides: Partial<AdUnlockDeps> = {}): Promise<Partial<AdUnlockDeps>> {
  const { monetizationConfig } = await import("@/server/ad-unlock/mode");
  const { adModeEnv } = await import("@/test-support/ad-unlock");
  return {
    store: world.store,
    purchases: world.purchases,
    clock: clockAt(at),
    config: monetizationConfig(adModeEnv("ad")),
    access: { canView: async () => true },
    subjectExists: async () => true,
    keys: world.signer.keySource,
    ...overrides,
  };
}

export interface AdResponse {
  status: number;
  body: unknown;
  setCookie: string | null;
}

/** `handleAdRequest` 를 부른다. */
export async function requestAd(world: AdWorld, request: Request, at: string): Promise<Settled<AdResponse>> {
  return settle(async () => {
    const { handleAdRequest } = await import("@/server/ad-unlock/handlers");
    const result = await handleAdRequest(request, await adDeps(world, at));
    return { status: result.status, body: result.body, setCookie: result.setCookie };
  });
}

/** `handleAdRequestStatus` 를 부른다. 토큰이 null 이면 쿠키 없이 부른다. */
export async function requestStatus(world: AdWorld, requestId: string, token: string | null, at: string): Promise<Settled<{ status: number; body: unknown }>> {
  return settle(async () => {
    const { handleAdRequestStatus } = await import("@/server/ad-unlock/handlers");
    const headers: Record<string, string> = token === null ? {} : { cookie: adCookie(token) };
    const request = new Request(`${PROD_ORIGIN}/api/ad-unlock/requests/${requestId}`, { headers });
    const result = await handleAdRequestStatus(request, requestId, await adDeps(world, at));
    return { status: result.status, body: result.body };
  });
}

/** SSV 콜백 쿼리를 `handleSsvCallback` 에 넘긴다. */
export async function ssv(world: AdWorld, query: string, at: string): Promise<Settled<{ status: number; body: unknown }>> {
  return settle(async () => {
    const { handleSsvCallback } = await import("@/server/ad-unlock/handlers");
    const result = await handleSsvCallback(ssvReq(query), await adDeps(world, at));
    return { status: result.status, body: result.body };
  });
}

/** 처리기 응답 본문에서 `status`·`requestId` 칸을 읽는다. 없으면 null 이다. */
export function bodyField(response: Settled<{ body: unknown }>, field: "status" | "requestId" | "code"): string | null {
  if (!response.ok) return null;
  const body = response.value.body as Record<string, unknown> | null;
  const value = body?.[field];
  return typeof value === "string" ? value : null;
}

export interface OpenedWithAd {
  request: Settled<AdResponse>;
  /** 응답 쿠키의 토큰, 쿠키가 없으면 보낸 토큰이다. 둘 다 없으면 null 이다. */
  token: string | null;
  requestId: string | null;
  /** 요청이 만들어졌을 때만 보낸 SSV 콜백 응답이다. */
  callback: Settled<{ status: number; body: unknown }> | null;
}

let transactionSeq = 0;

/**
 * 테스트 계획 1절 「열기 만들기」: `at` 시각으로 광고 열기를 요청하고 받은 요청 ID 에 맞는 서명 콜백을 보낸다.
 * 요청이 만들어지지 않으면 콜백을 보내지 않고 `callback: null` 이다. 결과를 단언하지 않는다.
 */
export async function openWithAd(
  world: AdWorld,
  token: string | null,
  product: PremiumProduct,
  subjectId: string,
  locale: Locale,
  at: string,
): Promise<OpenedWithAd> {
  const request = await requestAd(world, adReq({ product, subjectId, locale, cookie: token === null ? undefined : adCookie(token) }), at);
  const requestId = bodyField(request, "requestId");
  const issued = request.ok ? cookieParts(request.value.setCookie).value : "";
  const opened = { request, token: issued !== "" ? issued : token, requestId };
  if (requestId === null) return { ...opened, callback: null };
  transactionSeq += 1;
  const callback = await ssv(world, world.signer.signedQuery({ customData: requestId, transactionId: `tx-open-${transactionSeq}` }), at);
  return { ...opened, callback };
}

/** 메모리 `Storage` 대역이다. node 환경에는 `sessionStorage` 가 없어 `rememberFreshGrant` 에 넘긴다. */
export function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key);
    },
    setItem: (key, value) => {
      items.set(key, String(value));
    },
  };
}

/** `Storage` 의 모든 키와 값이다. */
export function storageEntries(storage: Storage): [string, string][] {
  const out: [string, string][] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key !== null) out.push([key, storage.getItem(key) ?? ""]);
  }
  return out;
}

/** 저장소 메서드를 부른다. 던지면 `{ ok: false }` 다. */
export function storeCall<T>(fn: () => Promise<T>): Promise<Settled<T>> {
  return settle(fn);
}

// ── 저장소 셋 ───────────────────────────────────────────────

export type StoreKind = "d1" | "file";
/** integration TC 는 두 구현에서 같은 단언으로 돈다. 테스트 이름 끝에 `(d1)`·`(file)` 을 붙인다. */
export const STORE_KINDS: readonly StoreKind[] = ["d1", "file"];

/** `AdUnlockStore` 의 메서드 이름이다(ADR-0037 6절). */
export const AD_STORE_METHODS = [
  "createRequest",
  "requestStatus",
  "grant",
  "findActiveUnlock",
  "purgeRequestsCreatedBefore",
  "purgeUnlocksExpiredBefore",
  "purgeCountsBefore",
  "listRequestRows",
  "listUnlockRows",
  "listRewardCounts",
] as const;

/**
 * 처음 메서드를 부를 때 저장소를 만든다. 만들다 던지면 그 뒤 모든 메서드 호출이 같은 예외를 던진다.
 * 저장소를 만들지 못해도 처리기 응답이 500 으로 나오고 시험은 그 응답을 단언하게 하려는 것이다.
 */
function deferredStore(make: () => AdUnlockStore): AdUnlockStore {
  let made: AdUnlockStore | null = null;
  const out: Record<string, unknown> = {};
  for (const method of AD_STORE_METHODS) {
    out[method] = (...args: unknown[]) => {
      made ??= make();
      return (made[method] as (...rest: unknown[]) => unknown)(...args);
    };
  }
  return out as unknown as AdUnlockStore;
}

export interface MadeStore {
  kind: StoreKind;
  store: AdUnlockStore;
  /** d1 저장소가 쓰는 메모리 SQLite(감싸지 않은 `sqliteD1()`)다. 파일이면 null 이다. */
  raw: ReturnType<typeof import("@/lib/__tests__/sqliteD1").sqliteD1> | null;
  /** 파일 저장소의 임시 디렉터리다. d1 이면 null 이다. */
  dir: string | null;
  /** 임시 디렉터리를 지운다. 이미 지웠어도 던지지 않는다. */
  dispose(): Promise<void>;
}

/**
 * 저장소를 만든다. d1 은 이관을 모두 적용한 `sqliteD1()` 위의 `createD1AdUnlockStore` 이고 파일은 임시 디렉터리 위의 `createFileAdUnlockStore` 다.
 * d1 의 DB 는 open-to-unlock `createRecordingD1` 로 감싼다. `?NNN` 자리표시를 익명 `?` 로 풀어 Node 22.19 에서도 묶이게 한다(omikuji-draw 와 같은 꼴).
 */
export async function makeStore(kind: StoreKind): Promise<MadeStore> {
  if (kind === "d1") {
    const { createRecordingD1 } = await import("../../open-to-unlock/support/sqlite");
    const { createD1AdUnlockStore } = await import("@/server/ad-unlock/d1-store");
    const { raw, db } = createRecordingD1();
    return { kind, store: deferredStore(() => createD1AdUnlockStore(db)), raw, dir: null, dispose: async () => undefined };
  }
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createFileAdUnlockStore } = await import("@/server/ad-unlock/file-store");
  const dir = await mkdtemp(join(tmpdir(), "ad-open-global-acceptance-"));
  return {
    kind,
    store: deferredStore(() => createFileAdUnlockStore(dir)),
    raw: null,
    dir,
    dispose: () => rm(dir, { recursive: true, force: true }),
  };
}

/** 디렉터리 아래 모든 파일의 글이다. 키는 디렉터리 기준 경로다. */
export async function readDirTexts(dir: string): Promise<Record<string, string>> {
  const { readFile, readdir } = await import("node:fs/promises");
  const { join, relative } = await import("node:path");
  const out: Record<string, string> = {};
  const walk = async (at: string): Promise<void> => {
    for (const entry of await readdir(at, { withFileTypes: true })) {
      const path = join(at, entry.name);
      if (entry.isDirectory()) await walk(path);
      else out[relative(dir, path)] = await readFile(path, "utf8");
    }
  };
  await walk(dir);
  return out;
}

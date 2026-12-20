// @vitest-environment node
/**
 * 광고 열기 화면 갈래 인수 테스트다. TC-ad-open-global-003·005·006·008 을 d1·파일 두 저장소에서 같은 단언으로 본다.
 *
 * 광고 모드 화면은 이 에픽 시험 진입점 `adUnlockScreenElement` 로 렌더한다. 거짓 통과를 막는 결제 모드 대조 렌더는
 * 앞 에픽 진입점(`renderPayScreen`)으로 해서 지금 코드에서도 통과한다. 처리기·저장소·렌더 호출은 `settle` 로 감싼다.
 * 저장소가 던진 값은 실패 메시지에 예외 글 대신 「읽기가 던졌다」 로 싣는다. 리포트에서 assertion 실패와 예외 실패를 글로 구분할 때 섞이지 않게 하려는 것이다.
 *
 * 파일 머리 단언은 `AD_REQUEST_GRANT_WINDOW_MINUTES`·고정 문구·`hasSettledPurchase` 다(TASK-0a 가 채운 값). 각 TC 는 쓰는 값을 다시 먼저 본다.
 * TC-006 의 결제 모드 대조는 해외 결제 스위치를 끈 판(`overseasSales: false`)이다. en 판매 스위치를 끈 판은 결제 화면이 404 라
 * 판매 불가 안내 표지를 볼 수 없다(구현 문서 판정 요약).
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_EN, AD_UNLOCK_MESSAGES_KO, unlockedNoteText } from "@/components/ad-unlock/messages";
import { rememberFreshGrant } from "@/components/ad-unlock/unlock-client";
import { hasSettledPurchase } from "@/server/ad-unlock/slot";
import { AD_REQUEST_GRANT_WINDOW_MINUTES, type AdUnlockRecord, type RewardCountRow } from "@/server/ad-unlock/store";
import { AD_UNLOCK_COOKIE, HEX32_PATTERN } from "@/server/ad-unlock/token";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { stubGlobalLaunchEnv } from "../global-launch/support/switch";
import {
  AD_COOKIE,
  AD_KEY_HEAD,
  AD_KEYS,
  DAY0,
  GPT_SRC,
  HEX32,
  NOTICE_EN,
  PAY_BUTTON_KEY,
  PII,
  PII_BIRTH,
  PII_NAME,
  PII_PLACE,
  PREVIEW_CARD_KEY,
  REPORT_AREA_KEYS,
  RESULT_GUIDE_CARD_KEY,
  SALES_UNAVAILABLE_KEY,
  T0,
  T0_PLUS_61,
  T29,
  T31,
  TOKEN_B,
  UNLOCKED_EN,
  UNLOCKED_KO,
  UNTIL_EN,
  UNTIL_KO,
  VIEW_DETAIL_KO,
  WATCH_EN,
  WATCH_KO,
  checkoutPath,
  priceMatchCount,
} from "./support/constants";
import {
  STORE_KINDS,
  adReq,
  bodyField,
  bodyText,
  byKey,
  cookieParts,
  describeError,
  detailBodyView,
  keyCount,
  keyHeadCount,
  makeStore,
  memoryStorage,
  newSigner,
  norm,
  occurrences,
  openWithAd,
  renderAdScreen,
  renderPayScreen,
  requestAd,
  requestStatus,
  resetSubjects,
  sectionTitles,
  seedSubject,
  ssv,
  storageEntries,
  storeCall,
  usePurchases,
  withHtml,
  type AdWorld,
  type MadeStore,
  type Settled,
  type StoreKind,
} from "./support/helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../global-launch/support/switch")).englishOnConfig(await o<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (o) => ({ ...(await o<object>()), ...(await import("../global-launch/support/render")).nextServerConnection }));
vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("./support/helpers")).subjectDbModule }));
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

/** 결제가 확인되고 환불되지 않은 구매 기록이다. */
function settledPurchase(subjectId: string): PurchaseRecord {
  return {
    id: `purchase-${subjectId}`,
    product: "luck-deep",
    subjectId,
    amount: 1000,
    paymentKey: `payment-${subjectId}`,
    paymentConfirmedAt: new Date(T0),
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
  };
}

/** 열린 안내 날짜를 견줄 기준 만료 시각이다(T0 + 30일). */
const EXPIRES_AT = new Date("2026-12-31T03:00:00.000Z");

beforeAll(() => {
  // 파일 머리 단언: TASK-0a 가 채운 확인 창·고정 문구·확정 구매 판정이다.
  expect(AD_REQUEST_GRANT_WINDOW_MINUTES, "파일 머리 확인 창 분").toBe(60);
  expect(AD_UNLOCK_MESSAGES_KO.watchButton, "파일 머리 WATCH_KO").toBe(WATCH_KO);
  expect(AD_UNLOCK_MESSAGES_EN.watchButton, "파일 머리 WATCH_EN").toBe(WATCH_EN);
  expect(AD_UNLOCK_MESSAGES_EN.rewardNotice, "파일 머리 NOTICE_EN").toBe(NOTICE_EN);
  expect(AD_UNLOCK_MESSAGES_KO.viewDetail, "파일 머리 VIEW_DETAIL_KO").toBe(VIEW_DETAIL_KO);
  expect(unlockedNoteText(AD_UNLOCK_MESSAGES_KO, EXPIRES_AT, "ko"), "파일 머리 UNLOCKED_KO").toBe(UNLOCKED_KO(UNTIL_KO));
  expect(unlockedNoteText(AD_UNLOCK_MESSAGES_EN, EXPIRES_AT, "en"), "파일 머리 UNLOCKED_EN").toBe(UNLOCKED_EN(UNTIL_EN));
  expect(hasSettledPurchase(settledPurchase("head")), "파일 머리 hasSettledPurchase").toBe(true);
});

const made: MadeStore[] = [];

beforeEach(() => {
  resetSubjects();
  stubGlobalLaunchEnv();
  usePurchases(createMemoryPurchaseStore([]));
});

afterEach(async () => {
  for (const one of made.splice(0)) await one.dispose();
  vi.unstubAllEnvs();
});

const THREW = "읽기가 던졌다";

async function newWorld(kind: StoreKind, purchases: MemoryPurchaseStore = createMemoryPurchaseStore([])): Promise<AdWorld> {
  const one = await makeStore(kind);
  made.push(one);
  usePurchases(purchases);
  return { store: one.store, signer: await newSigner(), purchases };
}

async function unlockRows(world: AdWorld): Promise<AdUnlockRecord[] | string> {
  const read = await storeCall(() => world.store.listUnlockRows());
  return read.ok ? read.value : THREW;
}

async function countRows(world: AdWorld): Promise<RewardCountRow[] | string> {
  const read = await storeCall(() => world.store.listRewardCounts());
  return read.ok ? read.value : THREW;
}

function countSum(rows: RewardCountRow[] | string): number | string {
  return typeof rows === "string" ? rows : rows.reduce((sum, row) => sum + row.count, 0);
}

/** 렌더가 던지지 않았다고 단언하고 HTML 을 돌려준다. */
function htmlOf(rendered: Settled<string>, label: string): string {
  expect(rendered.ok ? null : describeError(rendered.error), `${label} 렌더`).toBeNull();
  return rendered.ok ? rendered.value : "";
}

interface ScreenSeen {
  adKeys: number;
  rewardCard: number;
  rewardBlock: number;
  notice02: string | null;
  watch01: number;
  watch02: number;
  watch02Text: string | null;
  preparing01: number;
  preparing02: number;
  unlocked01: number;
  unlocked01Text: string | null;
  unlocked02: number;
  unlocked02Text: string | null;
  viewDetail: number;
  viewDetailText: string | null;
  viewDetailHref: string | null;
  payButtons: number;
  guideCards: number;
  unavailable: number;
  reportArea: number;
  bodyText: string;
  detail: ReturnType<typeof detailBodyView>;
  gpt: number;
}

/** 렌더한 HTML 에서 TC 가 보는 값을 한 번에 읽는다. */
function seeScreen(html: string, product: PremiumProduct, titles: readonly string[]): ScreenSeen {
  return withHtml(html, (doc) => {
    const text = (key: string) => {
      const el = byKey(doc, key);
      return el === null ? null : norm(el.textContent ?? "");
    };
    return {
      adKeys: keyHeadCount(doc, AD_KEY_HEAD),
      rewardCard: keyCount(doc, AD_KEYS.rewardCard),
      rewardBlock: keyCount(doc, AD_KEYS.rewardBlock),
      notice02: text(AD_KEYS.rewardNotice02),
      watch01: keyCount(doc, AD_KEYS.watchButton01),
      watch02: keyCount(doc, AD_KEYS.watchButton02),
      watch02Text: text(AD_KEYS.watchButton02),
      // ADR-0061 2.1: 서버가 그린 첫 화면은 준비 중 안내다. Key 는 다음 에픽 머리를 쓴다.
      preparing01: keyCount(doc, "ux.ad_mode_global_redo.01.preparing_message"),
      preparing02: keyCount(doc, "ux.ad_mode_global_redo.02.preparing_message"),
      unlocked01: keyCount(doc, AD_KEYS.unlockedNote01),
      unlocked01Text: text(AD_KEYS.unlockedNote01),
      unlocked02: keyCount(doc, AD_KEYS.unlockedNote02),
      unlocked02Text: text(AD_KEYS.unlockedNote02),
      viewDetail: keyCount(doc, AD_KEYS.viewDetail),
      viewDetailText: text(AD_KEYS.viewDetail),
      viewDetailHref: byKey(doc, AD_KEYS.viewDetail)?.getAttribute("href") ?? null,
      payButtons: keyCount(doc, PAY_BUTTON_KEY),
      guideCards: keyCount(doc, RESULT_GUIDE_CARD_KEY),
      unavailable: keyCount(doc, SALES_UNAVAILABLE_KEY),
      reportArea: keyCount(doc, REPORT_AREA_KEYS[product]),
      bodyText: bodyText(doc),
      detail: detailBodyView(doc, titles, AD_KEYS.detailBody, PREVIEW_CARD_KEY),
      gpt: occurrences(html, GPT_SRC),
    };
  });
}

/** 상세 본문이 0줄이다: `02.detail_body` 가 없고 대조 제목이 문서에 하나도 없다. 대조 제목이 없으면 실패다. */
function expectNoDetail(seen: ScreenSeen, label: string): void {
  expect(seen.detail.compared.length, `${label} 대조할 구획 제목 수`).toBeGreaterThan(0);
  expect(seen.detail.bodyCount, `${label} 상세 본문 요소 수`).toBe(0);
  expect(seen.detail.inPage, `${label} 문서에 나온 구획 제목`).toEqual([]);
}

/** 상세 본문이 보인다: `02.detail_body` 가 하나이고 그 안에 대조 제목이 모두 있다. */
function expectDetail(seen: ScreenSeen, label: string): void {
  expect(seen.detail.compared.length, `${label} 대조할 구획 제목 수`).toBeGreaterThan(0);
  expect(seen.detail.bodyCount, `${label} 상세 본문 요소 수`).toBe(1);
  expect(seen.detail.inBody, `${label} 상세 본문 안 구획 제목`).toEqual(seen.detail.compared);
}

/** 구획 제목을 읽었다고 단언하고 돌려준다. */
async function titlesOf(product: PremiumProduct, id: string, locale: "ko" | "en", label: string): Promise<string[]> {
  const titles = await sectionTitles(product, id, locale);
  expect(titles.ok ? titles.value.length : -1, `${label} 구획 제목 수`).toBeGreaterThan(0);
  return titles.ok ? titles.value : [];
}

describe("TC-ad-open-global-003 서명이 맞는 콜백 뒤에만 열린다", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-ad-open-global-003 서명이 맞는 SSV 콜백 뒤에만 상세 본문이 응답에 실리고 위조·재전송·같은 거래 다른 요청·늦은 콜백은 열기 기록과 보상 건수를 늘리지 않는다 (${kind})`, async () => {
      const tag = `(${kind})`;
      expect(AD_REQUEST_GRANT_WINDOW_MINUTES, `TC-003 머리 확인 창 분 ${tag}`).toBe(60);
      expect(String(HEX32_PATTERN), `TC-003 머리 HEX32_PATTERN ${tag}`).toBe(String(HEX32));
      expect(AD_UNLOCK_COOKIE, `TC-003 머리 AD_UNLOCK_COOKIE ${tag}`).toBe(AD_COOKIE);

      const world = await newWorld(kind);
      const R = await seedSubject({ product: "luck-deep", locale: "ko" });
      const titles = await titlesOf("luck-deep", R, "ko", `TC-003 ${tag}`);
      const detailInput = (token: string) =>
        ({
          screen: "detail",
          product: "luck-deep",
          subjectId: R,
          locale: "ko",
          mode: "ad",
          adUnlockToken: token,
          now: new Date(T0),
          stores: { adUnlock: world.store, purchases: world.purchases },
        }) as const;

      // (1) 쿠키 없이 광고 열기를 요청한다.
      const first = await requestAd(world, adReq({ product: "luck-deep", subjectId: R, locale: "ko" }), T0);
      expect(first.ok ? first.value.status : THREW, `TC-003 (1) 요청 응답 상태 ${tag}`).toBe(200);
      expect(bodyField(first, "status"), `TC-003 (1) 요청 응답 본문 status ${tag}`).toBe("created");
      const q = bodyField(first, "requestId") ?? "";
      const cookie = cookieParts(first.ok ? first.value.setCookie : null);
      const t = cookie.value;
      expect(q, `TC-003 (1) 요청 ID 꼴 ${tag}`).toMatch(HEX32);
      expect(t, `TC-003 (1) 토큰 꼴 ${tag}`).toMatch(HEX32);
      expect(cookie.name, `TC-003 (1) 쿠키 이름 ${tag}`).toBe(AD_COOKIE);

      // (2) 서버가 콜백을 받기 전 상태와 결제 화면 주소.
      const pending = await requestStatus(world, q, t, T0);
      expect(bodyField(pending, "status"), `TC-003 (2) 요청 상태 ${tag}`).toBe("pending");
      const before = seeScreen(htmlOf(await renderAdScreen(detailInput(t)), `TC-003 (2) 결제 화면 ${tag}`), "luck-deep", titles);
      expectNoDetail(before, `TC-003 (2) ${tag}`);
      expect(before.rewardBlock, `TC-003 (2) 광고 열기 묶음 수 ${tag}`).toBe(1);
      expect(await unlockRows(world), `TC-003 (2) 열기 행 ${tag}`).toEqual([]);
      expect(await countRows(world), `TC-003 (2) 건수 행 ${tag}`).toEqual([]);

      // (3) 서명이 틀린 콜백.
      const forged = await ssv(world, world.signer.badSignatureQuery({ customData: q, transactionId: "tx-1" }), T0);
      expect(forged.ok ? forged.value.status : THREW, `TC-003 (3) 위조 콜백 응답 상태 ${tag}`).toBe(403);
      expect(bodyField(forged, "code"), `TC-003 (3) 위조 콜백 code ${tag}`).toBe("bad_signature");
      expect(await unlockRows(world), `TC-003 (3) 열기 행 ${tag}`).toEqual([]);
      expect(await countRows(world), `TC-003 (3) 건수 행 ${tag}`).toEqual([]);

      // (4) 서명이 맞는 콜백 뒤 상태와 결제 화면 주소.
      const signedTx1 = world.signer.signedQuery({ customData: q, transactionId: "tx-1" });
      const granted = await ssv(world, signedTx1, T0);
      expect(granted.ok ? granted.value.status : THREW, `TC-003 (4) 맞는 콜백 응답 상태 ${tag}`).toBe(200);
      expect(bodyField(granted, "status"), `TC-003 (4) 맞는 콜백 status ${tag}`).toBe("granted");
      const afterGrant = await requestStatus(world, q, t, T0);
      expect(bodyField(afterGrant, "status"), `TC-003 (4) 요청 상태 ${tag}`).toBe("granted");
      expect(await unlockRows(world), `TC-003 (4) 열기 행 ${tag}`).toEqual([expect.objectContaining({ token: t, product: "luck-deep", subjectId: R })]);
      expect(await countRows(world), `TC-003 (4) 건수 행 ${tag}`).toEqual([{ kstDay: DAY0, product: "luck-deep", locale: "ko", count: 1 }]);
      const opened = seeScreen(htmlOf(await renderAdScreen(detailInput(t)), `TC-003 (4) 결제 화면 ${tag}`), "luck-deep", titles);
      expectDetail(opened, `TC-003 (4) ${tag}`);
      expect(opened.rewardBlock, `TC-003 (4) 광고 열기 묶음 수 ${tag}`).toBe(0);
      const handlerBodies = JSON.stringify([first, pending, granted, afterGrant].map((r) => (r.ok ? r.value.body : null)));
      expect(titles.filter((title) => handlerBodies.includes(title)), `TC-003 (4) 처리기 응답에 든 구획 제목 ${tag}`).toEqual([]);

      // (5) 같은 콜백 재전송. (6) 같은 거래 다른 요청. (7) 60분 지난 요청. (8) 요청 ID 꼴이 아닌 custom_data.
      const resent = await ssv(world, signedTx1, T0);
      const q2Request = await requestAd(world, adReq({ product: "luck-deep", subjectId: R, locale: "ko" }), T0);
      const q2 = bodyField(q2Request, "requestId") ?? "";
      const t2 = cookieParts(q2Request.ok ? q2Request.value.setCookie : null).value;
      const sameTx = await ssv(world, world.signer.signedQuery({ customData: q2, transactionId: "tx-1" }), T0);
      const q3Request = await requestAd(world, adReq({ product: "luck-deep", subjectId: R, locale: "ko" }), T0);
      const q3 = bodyField(q3Request, "requestId") ?? "";
      const t3 = cookieParts(q3Request.ok ? q3Request.value.setCookie : null).value;
      const late = await ssv(world, world.signer.signedQuery({ customData: q3, transactionId: "tx-3" }), T0_PLUS_61);
      // q2·q3 가 실제로 만들어져야 (6)·(7) 이 「같은 거래 다른 요청」·「늦은 콜백」 경우가 된다.
      expect([bodyField(q2Request, "status"), bodyField(q3Request, "status")], `TC-003 (6)(7) q2·q3 요청 응답 status ${tag}`).toEqual(["created", "created"]);
      const notRequest = await ssv(world, world.signer.signedQuery({ customData: "not-a-request", transactionId: "tx-8" }), T0);
      const ignored = [resent, sameTx, late, notRequest].map((r) => ({ status: r.ok ? r.value.status : THREW, body: bodyField(r, "status") }));
      expect(ignored, `TC-003 (5)~(8) 응답 ${tag}`).toEqual(Array(4).fill({ status: 200, body: "ignored" }));
      expect(countSum(await countRows(world)), `TC-003 (5)~(8) 뒤 건수 합 ${tag}`).toBe(1);
      expect(await unlockRows(world), `TC-003 (5)~(8) 뒤 열기 행 ${tag}`).toEqual([expect.objectContaining({ token: t, subjectId: R })]);
      const q2Status = bodyField(await requestStatus(world, q2, t2, T0), "status");
      const q3Status = bodyField(await requestStatus(world, q3, t3, T0_PLUS_61), "status");
      expect([q2Status, q3Status].filter((status) => status === "granted"), `TC-003 (5)~(8) q2·q3 가 확정된 수 ${tag}`).toEqual([]);
      expect([q2Status, q3Status].includes(null), `TC-003 (5)~(8) q2·q3 상태를 읽었다 ${tag}`).toBe(false);
    });
  }
});

describe("TC-ad-open-global-005 30일 재열람과 브라우저에 남는 값", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-ad-open-global-005 광고로 연 브라우저는 29일 뒤 광고 없이 다시 열고 31일 뒤와 다른 브라우저는 광고 제안을 보며 브라우저에 남는 값에 개인정보가 없다 (${kind})`, async () => {
      const tag = `(${kind})`;
      expect(unlockedNoteText(AD_UNLOCK_MESSAGES_KO, EXPIRES_AT, "ko"), `TC-005 머리 UNLOCKED_KO ${tag}`).toBe(UNLOCKED_KO(UNTIL_KO));

      const world = await newWorld(kind);
      const R = await seedSubject({ product: "luck-deep", birth: PII_BIRTH, name: PII_NAME, place: PII_PLACE, locale: "ko" });
      const titles = await titlesOf("luck-deep", R, "ko", `TC-005 ${tag}`);

      // (1) 쿠키 없이 T0 에 연다.
      const opened = await openWithAd(world, null, "luck-deep", R, "ko", T0);
      const setCookie = opened.request.ok ? (opened.request.value.setCookie ?? "") : "";
      const cookie = cookieParts(setCookie);
      expect(cookie.value, `TC-005 (1) 쿠키 값 꼴 ${tag}`).toMatch(HEX32);
      expect(cookie.attrs, `TC-005 (1) 쿠키 속성 ${tag}`).toEqual(expect.arrayContaining(["HttpOnly", "SameSite=Lax", "Max-Age=2592000"]));
      expect(opened.callback?.ok ? opened.callback.value.status : THREW, `TC-005 (1) 맞는 콜백 응답 상태 ${tag}`).toBe(200);
      const tokenA = cookie.value;

      const render = async (screen: "detail" | "result", token: string | null, at: string, label: string) =>
        seeScreen(
          htmlOf(
            await renderAdScreen({
              screen,
              product: "luck-deep",
              subjectId: R,
              locale: "ko",
              mode: "ad",
              adUnlockToken: token,
              now: new Date(at),
              stores: { adUnlock: world.store, purchases: world.purchases },
            }),
            label,
          ),
          "luck-deep",
          titles,
        );

      // (2) 토큰 A, 29일 뒤.
      const detail29 = await render("detail", tokenA, T29, `TC-005 (2) 결제 화면 ${tag}`);
      expectDetail(detail29, `TC-005 (2) 결제 화면 ${tag}`);
      expect(detail29.unlocked02Text, `TC-005 (2) 결제 화면 열린 안내 ${tag}`).toBe(UNLOCKED_KO(UNTIL_KO));
      expect([detail29.rewardBlock, detail29.watch02], `TC-005 (2) 결제 화면 광고 열기 묶음·버튼 수 ${tag}`).toEqual([0, 0]);
      const result29 = await render("result", tokenA, T29, `TC-005 (2) 결과 화면 ${tag}`);
      expect([result29.unlocked01, result29.unlocked01Text], `TC-005 (2) 결과 화면 열린 안내 ${tag}`).toEqual([1, UNLOCKED_KO(UNTIL_KO)]);
      expect([result29.viewDetail, result29.viewDetailText, result29.viewDetailHref], `TC-005 (2) 결과 화면 상세 보기 ${tag}`).toEqual([
        1,
        VIEW_DETAIL_KO,
        checkoutPath("ko", "luck-deep", R),
      ]);
      expect(result29.watch01, `TC-005 (2) 결과 화면 광고 버튼 수 ${tag}`).toBe(0);

      // (3) 31일 뒤와 (4) 다른 토큰·쿠키 없음은 광고 제안이다.
      const offers: [string, string | null, string][] = [
        ["(3) 토큰 A 31일 뒤", tokenA, T31],
        ["(4) 토큰 B 29일 뒤", TOKEN_B, T29],
        ["(4) 쿠키 없음 29일 뒤", null, T29],
      ];
      for (const [label, token, at] of offers) {
        const detail = await render("detail", token, at, `TC-005 ${label} 결제 화면 ${tag}`);
        expect(detail.rewardBlock, `TC-005 ${label} 결제 화면 광고 열기 묶음 수 ${tag}`).toBe(1);
        expectNoDetail(detail, `TC-005 ${label} 결제 화면 ${tag}`);
        const result = await render("result", token, at, `TC-005 ${label} 결과 화면 ${tag}`);
        // ADR-0061 2.1: 서버 렌더에서는 광고를 아직 준비하지 않아 준비 중 안내 1개이고 광고 버튼은 0개다.
        expect(result.preparing01, `TC-005 ${label} 결과 화면 준비 중 안내 수 ${tag}`).toBe(1);
        expect(result.watch01, `TC-005 ${label} 결과 화면 광고 버튼 수 ${tag}`).toBe(0);
      }

      // (5) 브라우저 저장소에 남는 값.
      const storage = memoryStorage();
      rememberFreshGrant({ product: "luck-deep", subjectId: R }, storage);
      const leftovers = [setCookie, ...storageEntries(storage).flat()].join("\n");
      expect(PII.filter((value) => leftovers.includes(value)), `TC-005 (5) 쿠키·브라우저 저장소에 든 개인정보 ${tag}`).toEqual([]);
    });
  }
});

describe("TC-ad-open-global-006 해외 판매가 닫힌 en 접속의 광고 열기", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-ad-open-global-006 광고 모드이고 해외 판매가 닫힌 en 해외 접속에서 판매 불가 안내 대신 영어 광고 열기 제안이 보이고 맞는 콜백 뒤 영어 상세 본문이 보인다 (${kind})`, async () => {
      const tag = `(${kind})`;
      expect(AD_UNLOCK_MESSAGES_EN.rewardNotice, `TC-006 머리 NOTICE_EN ${tag}`).toBe(NOTICE_EN);
      expect(AD_UNLOCK_MESSAGES_EN.watchButton, `TC-006 머리 WATCH_EN ${tag}`).toBe(WATCH_EN);

      const world = await newWorld(kind);
      const subjects: Record<PremiumProduct, string> = {
        "luck-deep": await seedSubject({ product: "luck-deep", locale: "en" }),
        "match-deep": await seedSubject({ product: "match-deep", locale: "en" }),
      };

      for (const product of ["luck-deep", "match-deep"] as const) {
        const id = subjects[product];
        const en = await titlesOf(product, id, "en", `TC-006 ${product} en ${tag}`);
        const ko = await titlesOf(product, id, "ko", `TC-006 ${product} ko ${tag}`);
        // 같은 차례 구획의 ko·en 제목이 같으면 대조에서 뺀다.
        const enTitles = en.filter((title, index) => norm(title) !== norm(ko[index] ?? ""));
        const koTitles = ko.filter((title, index) => norm(title) !== norm(en[index] ?? ""));
        expect(enTitles.length, `TC-006 ${product} ko 와 다른 en 구획 제목 수 ${tag}`).toBeGreaterThan(0);

        for (const country of ["US", "DE"] as const) {
          const what = `${country} ${product} ${tag}`;

          // (1) 같은 문맥의 결제 모드 결제 화면은 판매 불가 안내다.
          const pay = htmlOf(await renderPayScreen({ screen: "detail", product, id, locale: "en", country, overseasSales: false }), `TC-006 (1) ${what}`);
          expect(seeScreen(pay, product, enTitles).unavailable, `TC-006 (1) 결제 모드 판매 불가 안내 표지 수 ${what}`).toBe(1);

          // (2) 광고 모드, 판매 스위치 끔, en.
          const adInput = (token: string | null) =>
            ({
              screen: "detail",
              product,
              subjectId: id,
              locale: "en",
              country,
              salesOpen: false,
              mode: "ad",
              adUnlockToken: token,
              now: new Date(T0),
              stores: { adUnlock: world.store, purchases: world.purchases },
            }) as const;
          const offer = seeScreen(htmlOf(await renderAdScreen(adInput(null)), `TC-006 (2) ${what}`), product, enTitles);
          expect(offer.unavailable, `TC-006 (2) 판매 불가 안내 표지 수 ${what}`).toBe(0);
          expect(offer.rewardBlock, `TC-006 (2) 광고 열기 묶음 수 ${what}`).toBe(1);
          expect(offer.notice02, `TC-006 (2) 보상 고지 글 ${what}`).toBe(NOTICE_EN);
          // ADR-0061 2.1: 서버 렌더에서는 광고 버튼 대신 준비 중 안내가 보인다. WATCH_EN 문구는 머리 단언이 지킨다.
          expect(offer.preparing02, `TC-006 (2) 준비 중 안내 수 ${what}`).toBe(1);
          expect(offer.watch02, `TC-006 (2) 광고 버튼 수 ${what}`).toBe(0);
          expect(offer.payButtons, `TC-006 (2) 결제 버튼 수 ${what}`).toBe(0);
          expect(priceMatchCount(offer.bodyText), `TC-006 (2) 본문 가격 꼴 수 ${what}`).toBe(0);
          expectNoDetail(offer, `TC-006 (2) ${what}`);

          // (2') 같은 진입점·같은 입력에서 모드만 바꾼 대조. DE 는 판매 스위치를 비워도 결제 모드가 판매 불가 안내(eu_uk)라
          // 판매 판정이 unavailable 을 내는 갈래를 광고 모드가 앞질러 막는지 본다. US 는 진입점 입력에 해외 결제 스위치 칸이 없어 (1) 대조만 둔다.
          if (country === "DE") {
            const sameInput = (mode: "pay" | "ad") =>
              ({
                screen: "detail",
                product,
                subjectId: id,
                locale: "en",
                country,
                mode,
                adUnlockToken: null,
                now: new Date(T0),
                stores: { adUnlock: world.store, purchases: world.purchases },
              }) as const;
            const payDe = seeScreen(htmlOf(await renderAdScreen(sameInput("pay")), `TC-006 (2') 결제 모드 ${what}`), product, enTitles);
            expect(payDe.unavailable, `TC-006 (2') 같은 입력 결제 모드 판매 불가 안내 표지 수 ${what}`).toBe(1);
            const adDe = seeScreen(htmlOf(await renderAdScreen(sameInput("ad")), `TC-006 (2') 광고 모드 ${what}`), product, enTitles);
            expect([adDe.unavailable, adDe.rewardBlock], `TC-006 (2') 같은 입력 광고 모드 판매 불가 안내·광고 열기 묶음 수 ${what}`).toEqual([0, 1]);
          }

          // (3) 광고로 연 토큰으로 다시 렌더한다.
          const opened = await openWithAd(world, null, product, id, "en", T0);
          const shown = withHtml(htmlOf(await renderAdScreen(adInput(opened.token ?? "")), `TC-006 (3) ${what}`), (doc) => ({
            en: detailBodyView(doc, enTitles, AD_KEYS.detailBody, PREVIEW_CARD_KEY),
            ko: detailBodyView(doc, koTitles, AD_KEYS.detailBody, PREVIEW_CARD_KEY),
            note: norm(byKey(doc, AD_KEYS.unlockedNote02)?.textContent ?? ""),
          }));
          expect(shown.en.bodyCount, `TC-006 (3) 상세 본문 요소 수 ${what}`).toBe(1);
          expect(shown.en.inBody, `TC-006 (3) 상세 본문 안 en 구획 제목 ${what}`).toEqual(shown.en.compared);
          expect(shown.ko.inPage, `TC-006 (3) 문서에 나온 ko 구획 제목 ${what}`).toEqual([]);
          expect(shown.note, `TC-006 (3) 열린 안내 ${what}`).toBe(UNLOCKED_EN(UNTIL_EN));
          const counts = await countRows(world);
          expect(typeof counts === "string" ? counts : counts.some((row) => row.locale === "en" && row.product === product), `TC-006 (3) en 건수 행 ${what}`).toBe(true);
        }
      }
    });
  }
});

describe("TC-ad-open-global-008 구매로 연 결과와 결제 모드로 되돌린 뒤", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-ad-open-global-008 구매로 연 결과는 광고 모드에서도 광고 제안 없이 열리고 모드를 바꿔도 구매 기록이 그대로이며 광고로 연 브라우저는 결제 모드로 되돌린 뒤에도 결제 버튼 없이 상세를 본다 (${kind})`, async () => {
      const tag = `(${kind})`;
      const P = await seedSubject({ product: "luck-deep", locale: "ko" });
      const S = await seedSubject({ product: "luck-deep", locale: "ko" });
      const purchases = createMemoryPurchaseStore([settledPurchase(P)]);
      expect(hasSettledPurchase(await purchases.findBySubject("luck-deep", P)), `TC-008 머리 hasSettledPurchase ${tag}`).toBe(true);
      expect(AD_UNLOCK_MESSAGES_KO.viewDetail, `TC-008 머리 VIEW_DETAIL_KO ${tag}`).toBe(VIEW_DETAIL_KO);
      const world = await newWorld(kind, purchases);
      const titlesS = await titlesOf("luck-deep", S, "ko", `TC-008 S ${tag}`);

      // (1) 구매 행을 적는다.
      const rows: string[] = [JSON.stringify(purchases.all())];

      // 대조: 앞 에픽 진입점으로 그린 P 결과 화면에는 산 결과 리포트 자리가 하나다.
      const payControl = seeScreen(htmlOf(await renderPayScreen({ screen: "result", product: "luck-deep", id: P, locale: "ko", country: "KR" }), `TC-008 대조 P 결과 화면 ${tag}`), "luck-deep", []);
      expect(payControl.reportArea, `TC-008 대조 결제 모드 P 결과 화면 산 결과 리포트 자리 수 ${tag}`).toBe(1);

      // (2) P 를 pay → ad → pay 로 렌더한다.
      const stage = async (mode: "pay" | "ad") => {
        const out: Record<"result" | "detail", { ok: boolean; seen: ScreenSeen | null; error: string | null }> = {} as never;
        for (const screen of ["result", "detail"] as const) {
          const rendered = await renderAdScreen({
            screen,
            product: "luck-deep",
            subjectId: P,
            locale: "ko",
            mode,
            now: new Date(T0),
            stores: { adUnlock: world.store, purchases },
          });
          out[screen] = rendered.ok
            ? { ok: true, seen: seeScreen(rendered.value, "luck-deep", []), error: null }
            : { ok: false, seen: null, error: describeError(rendered.error) };
        }
        rows.push(JSON.stringify(purchases.all()));
        return out;
      };
      const payBefore = await stage("pay");
      const adStage = await stage("ad");
      const already = await requestAd(world, adReq({ product: "luck-deep", subjectId: P, locale: "ko" }), T0);
      const payAfter = await stage("pay");

      for (const screen of ["result", "detail"] as const) {
        expect(adStage[screen].seen?.adKeys ?? 0, `TC-008 (2) ad 단계 ${screen} 이 에픽 Key 수 ${tag}`).toBe(0);
        expect(
          { ok: adStage[screen].ok, error: adStage[screen].error, reportArea: adStage[screen].seen?.reportArea ?? 0 },
          `TC-008 (2) ad 단계 ${screen} 렌더가 pay 단계와 같다 ${tag}`,
        ).toEqual({ ok: payBefore[screen].ok, error: payBefore[screen].error, reportArea: payBefore[screen].seen?.reportArea ?? 0 });
        if (screen === "result") {
          expect(adStage.result.seen?.reportArea ?? 0, `TC-008 (2) ad 단계 결과 화면 산 결과 리포트 자리 수 ${tag}`).toBe(1);
        }
      }
      expect(already.ok ? already.value.status : THREW, `TC-008 (2) ad 단계 광고 열기 요청 응답 상태 ${tag}`).toBe(200);
      expect(bodyField(already, "status"), `TC-008 (2) ad 단계 광고 열기 요청 status ${tag}`).toBe("already_open");
      const requests = await storeCall(() => world.store.listRequestRows());
      expect(requests.ok ? requests.value : THREW, `TC-008 (2) 요청 행 ${tag}`).toEqual([]);
      expect(payAfter.result.seen?.reportArea ?? 0, `TC-008 (2) pay 되돌림 결과 화면 산 결과 리포트 자리 수 ${tag}`).toBe(1);
      expect(new Set(rows).size, `TC-008 (2) 네 번 적은 구매 행이 같다 ${tag}`).toBe(1);

      // (3) S 를 광고로 열고 결제 모드·29일 뒤로 렌더한다.
      const opened = await openWithAd(world, null, "luck-deep", S, "ko", T0);
      const tokenA = opened.token ?? "";
      const control = seeScreen(htmlOf(await renderPayScreen({ screen: "detail", product: "luck-deep", id: S, locale: "ko", country: "KR" }), `TC-008 (3) 대조 ${tag}`), "luck-deep", titlesS);
      expect(priceMatchCount(control.bodyText), `TC-008 (3) 대조 기록 없는 결제 모드 결제 화면 본문 가격 꼴 수 ${tag}`).toBeGreaterThanOrEqual(1);

      const after = async (screen: "detail" | "result") =>
        seeScreen(
          htmlOf(
            await renderAdScreen({
              screen,
              product: "luck-deep",
              subjectId: S,
              locale: "ko",
              mode: "pay",
              adUnlockToken: tokenA,
              now: new Date(T29),
              stores: { adUnlock: world.store, purchases },
            }),
            `TC-008 (3) ${screen} ${tag}`,
          ),
          "luck-deep",
          titlesS,
        );
      const detail = await after("detail");
      expectDetail(detail, `TC-008 (3) 결제 화면 ${tag}`);
      expect(detail.unlocked02, `TC-008 (3) 결제 화면 열린 안내 수 ${tag}`).toBe(1);
      expect(detail.payButtons, `TC-008 (3) 결제 화면 결제 버튼 수 ${tag}`).toBe(0);
      expect([priceMatchCount(detail.bodyText), occurrences(detail.bodyText, "청약철회")], `TC-008 (3) 결제 화면 본문 가격 꼴·청약철회 수 ${tag}`).toEqual([0, 0]);
      const result = await after("result");
      expect([result.unlocked01, result.viewDetail, result.viewDetailText], `TC-008 (3) 결과 화면 열린 안내·상세 보기 ${tag}`).toEqual([1, 1, VIEW_DETAIL_KO]);
      expect(result.guideCards, `TC-008 (3) 결과 화면 결제 안내 카드 수 ${tag}`).toBe(0);
      expect(detail.gpt + result.gpt, `TC-008 (3) 광고 스크립트 주소 수 ${tag}`).toBe(0);
    });
  }
});

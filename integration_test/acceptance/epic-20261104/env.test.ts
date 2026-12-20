// @vitest-environment node
/**
 * epic-20261104 인수 테스트가 node 환경에서 기대는 사실과 지원 모듈이 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않고 `env:` 로 시작한다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * 렌더 결과와 문구 머리 단언은 스텁에서 실패하는 것이 정상이라 여기서 부르지 않는다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CHECKOUT_LEGAL_EDITIONS, HAEYO_EDITION_LIVE_AT } from "@/components/open-step/legal-editions";

import { OWNER_SECRET_FOR_TESTS, ownerCookieName } from "../open-to-unlock/support/sessions";
import { React } from "../open-to-unlock/support/web-modules";
import { T_NEW, T_OLD, restoreClock, useFakeDate } from "./support/clock";
import {
  assertCreatorBrowserHead,
  assertSalesOffHead,
  assertSalesOpenHead,
  resetEpicContext,
  useCreatorBrowser,
  useOtherBrowser,
  useSalesOff,
  useSalesOpenKo,
} from "./support/context";
import { isInFoldedRegion, nextElementAfter, renderStreamDocument } from "./support/dom";
import {
  P1,
  P1_VALUES,
  P2_INVITE_VALUES,
  P2_VALUES,
  P3_VALUES,
  createLockedMatch,
  createResult,
  matchIdFromPath,
  resetFixtureWorld,
  seedBoughtResult,
  seedOpenedMatch,
} from "./support/fixtures";
import {
  DELETE_KEY,
  EPIC_KEYS,
  EPIC_KEY_NAMES,
  EXISTING_KEYS,
  NOTICE_FOLD_KEY,
  NOTICE_TOGGLE_KEY,
  allByKey,
  allKeyValues,
  byKey,
} from "./support/keys";
import { ALL_COPY, BIRTH_COPY, CHECKOUT_COPY, INVITE_COPY, MATCH_COPY, RECEIPT_COPY, RESULT_COPY, flattenCopyStrings, readCopySpec } from "./support/copy";
import { assertGuideCardCopy, assertInviteCopy, assertLegalCopy, assertResultCopy } from "./support/copy-heads";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  restoreClock();
  resetEpicContext();
});

/** 문구 상수를 `경로: 글` 목록으로 편다. 어긋난 상수 이름을 보이려는 시험용이다. */
function copyEntries(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => copyEntries(child, `${path}.${key}`));
}

/**
 * 원문에 들어 있지 않은 문구 상수의 경로를 모은다.
 * 한글이 든 글은 원문이 백틱으로 감싼 꼴(`글`)이어야 한다. 「시기」 같은 짧은 글이 원문 아무 데나 걸려 통과하는 일을 막는다.
 * 한글이 없는 영어 글은 원문에 그대로 들어 있으면 된다.
 */
function copyMissingFromSpec(spec: string): string[] {
  return copyEntries(ALL_COPY, "COPY")
    .filter(([, text]) => !spec.includes(/[가-힣]/.test(text) ? `\`${text}\`` : text))
    .map(([path]) => path);
}

describe("env: Key 상수", () => {
  it("env: 이 에픽 Key 이름은 쉰셋이고 화면별로 6·12·7·2·11·15 개다", () => {
    const perScreen = ["02", "03", "04", "05", "06", "07"].map((screen) => EPIC_KEY_NAMES.filter((name) => name.startsWith(`${screen}.`)).length);

    expect(EPIC_KEY_NAMES).toHaveLength(53);
    expect(perScreen).toEqual([6, 12, 7, 2, 11, 15]);
  });

  it("env: 이 에픽 Key 값은 쉰셋이 모두 다르고 ux.epic_20261104.NN. 꼴이다", () => {
    const values = Object.values(EPIC_KEYS);

    expect(new Set(values).size).toBe(53);
    expect(values.every((value) => /^ux\.epic_20261104\.0[2-7]\.[a-z0-9_]+$/.test(value))).toBe(true);
  });

  it("env: 기존 Key 는 스물둘이고 이 에픽 Key 와 겹치지 않는다", () => {
    const epicValues = new Set(Object.values(EPIC_KEYS));

    expect(EXISTING_KEYS).toHaveLength(22);
    expect(EXISTING_KEYS.filter((key) => epicValues.has(key))).toEqual([]);
  });

  it("env: Key 값 일흔여덟이 모두 다른 문자열이다", () => {
    const values = allKeyValues();

    expect(values).toHaveLength(78);
    expect(new Set(values).size).toBe(values.length);
    expect(values.filter((value) => value === "")).toEqual([]);
  });

  it("env: 「이 결과 지우기」 Key 는 ux.epic_20261104.03.delete_result 이고 Key 값 목록에 한 번만 든다", () => {
    expect(DELETE_KEY).toBe("ux.epic_20261104.03.delete_result");
    expect(allKeyValues().filter((value) => value === DELETE_KEY)).toHaveLength(1);
  });

  it("env: byKey·allByKey 는 같은 Key 요소를 찾고 없는 Key 는 null·빈 배열을 낸다", () => {
    const { document } = new JSDOM('<p data-ux-key="a"></p><p data-ux-key="a"></p><p data-ux-key="b"></p>').window;

    expect(byKey(document, "b")?.tagName).toBe("P");
    expect(allByKey(document, "a")).toHaveLength(2);
    expect(byKey(document, "c")).toBeNull();
    expect(allByKey(document, "c")).toEqual([]);
  });
});

describe("env: 문구 상수", () => {
  it("env: 문구 상수를 평탄화한 문자열은 예순여덟이고 빈 문자열이 없다", () => {
    const strings = flattenCopyStrings(ALL_COPY);

    expect(strings).toHaveLength(68);
    expect(strings.filter((text) => text === "")).toEqual([]);
  });

  it("env: 문구 상수가 context/TASK-0d.md 4절 글에 그대로 들어 있다", () => {
    expect(copyMissingFromSpec(readCopySpec())).toEqual([]);
  });

  it("env: 원문에서 한 문장을 지우면 그 문구 상수 이름이 어긋난 칸으로 나온다", () => {
    const spec = readCopySpec().replace(`\`${CHECKOUT_COPY.restrictionSentence}\``, "");

    expect(copyMissingFromSpec(spec)).toEqual(["COPY.CHECKOUT_COPY.restrictionSentence"]);
  });

  it("env: 자리가 헷갈리기 쉬운 문구 상수는 원문에서 자기 이름표 바로 뒤에 있다", () => {
    const spec = readCopySpec();
    const pairs: [string, string][] = [
      ["결제 안내 카드 버튼", RESULT_COPY.ko.guideCardButton],
      ["고정 구매 막대 버튼", RESULT_COPY.ko.stickyBuyButton],
      ["고정 구매 막대 상품 줄(ko 판)", RESULT_COPY.ko.stickyProductLine],
      ["다음 행동 주 버튼", RESULT_COPY.ko.nextPrimaryButton],
      ["묶음 소제목", `${RESULT_COPY.ko.sectionGroups.self}\`·\`${RESULT_COPY.ko.sectionGroups.timing}\`·\`${RESULT_COPY.ko.sectionGroups.more}`],
      ["제공 방법(luck-deep)", CHECKOUT_COPY.deliveryMethod.luckDeep],
      ["제공 방법(match-deep)", CHECKOUT_COPY.deliveryMethod.matchDeep],
      ["제한 사실 문장", CHECKOUT_COPY.restrictionSentence],
      ["동의 칸 문구", CHECKOUT_COPY.consentLabel],
      ["청약철회 안내", CHECKOUT_COPY.withdrawalNotice],
      ["누구나 열기(luck-deep)", CHECKOUT_COPY.anyoneOpensLuckDeep],
      ["제공 방법 칸 문장", RECEIPT_COPY.deliveryMethod],
      ["폼 제목(받은 사람)", INVITE_COPY.titleGuest],
      ["폼 제목(초대를 만든 사람)", INVITE_COPY.titleOwner],
      ["제출 버튼", INVITE_COPY.submit],
      ["카카오톡 버튼", MATCH_COPY.ko.shareKakao],
      ["기기 공유 버튼", MATCH_COPY.ko.shareNative],
    ];
    const english = `About you / Timing / More / ${RESULT_COPY.en.nextPrimaryButton}`;

    expect(pairs.filter(([label, text]) => !spec.includes(`${label} \`${text}\``)).map(([label]) => label)).toEqual([]);
    expect(spec).toContain(english);
    expect([RESULT_COPY.en.sectionGroups.self, RESULT_COPY.en.sectionGroups.timing, RESULT_COPY.en.sectionGroups.more].join(" / ")).toBe("About you / Timing / More");
  });

  it("env: 영수증 청약철회 문장은 결제 화면 청약철회 안내와 같은 글이다", () => {
    expect(RECEIPT_COPY.withdrawalText).toBe(CHECKOUT_COPY.withdrawalNotice);
  });

  it("env: 생년월일 화면의 개인정보 요약·처리방침 링크는 초대 화면과 같은 글이다", () => {
    expect(BIRTH_COPY.privacySummary).toBe(INVITE_COPY.privacySummary);
    expect(BIRTH_COPY.privacyLink).toBe(INVITE_COPY.privacyLink);
  });

  it("env: flattenCopyStrings 는 중첩 객체의 문자열만 모으고 빈 문자열은 그대로 남긴다", () => {
    expect(flattenCopyStrings({ a: "x", b: { c: "", d: ["y"] }, e: 1 })).toEqual(["x", "", "y"]);
  });

  it("env: 문구 머리 단언 넷은 불러오기만 하고 부르지 않는다(스텁에서는 실패하는 것이 정상이다)", () => {
    expect([assertResultCopy, assertGuideCardCopy, assertInviteCopy, assertLegalCopy].map((assertion) => typeof assertion)).toEqual([
      "function",
      "function",
      "function",
      "function",
    ]);
  });
});

describe("env: 시각과 시계", () => {
  const firstLiveAt = (): number => Date.parse(CHECKOUT_LEGAL_EDITIONS[0]!.liveAt);
  const haeyoLiveAt = (): number => Date.parse(HAEYO_EDITION_LIVE_AT);

  it("env: T_OLD < HAEYO_EDITION_LIVE_AT < T_NEW 이고 T_OLD 는 첫 판 시각보다 뒤다", () => {
    expect(firstLiveAt()).toBeLessThan(T_OLD().getTime());
    expect(T_OLD().getTime()).toBeLessThan(haeyoLiveAt());
    expect(haeyoLiveAt()).toBeLessThan(T_NEW().getTime());
  });

  it("env: T_OLD 는 첫 판 시각과 새 판 시각의 가운데이고 두 쪽 거리가 1ms 안에서 같다", () => {
    const fromFirst = T_OLD().getTime() - firstLiveAt();
    const toHaeyo = haeyoLiveAt() - T_OLD().getTime();

    expect(Math.abs(fromFirst - toHaeyo)).toBeLessThanOrEqual(1);
  });

  it("env: T_NEW 는 새 판 시각의 1분 뒤다", () => {
    expect(T_NEW().getTime() - haeyoLiveAt()).toBe(60_000);
  });

  it("env: T_OLD·T_NEW 는 부를 때마다 새 Date 라 하나를 바꿔도 다음 호출 값은 그대로다", () => {
    const old = T_OLD();
    const next = T_NEW();
    const oldValue = old.getTime();
    const nextValue = next.getTime();

    old.setTime(0);
    next.setTime(0);

    expect([T_OLD().getTime(), T_NEW().getTime()]).toEqual([oldValue, nextValue]);
  });

  it("env: Date 만 가짜로 바꾼 시계 아래에서 setTimeout 10ms 가 실제로 끝나고 Date.now 는 기준 시각이다", async () => {
    useFakeDate(T_NEW());

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(Date.now()).toBe(T_NEW().getTime());
  });

  it("env: restoreClock 을 부르면 Date.now 가 기준 시각에서 벗어난다", () => {
    useFakeDate(T_OLD());
    restoreClock();

    expect(Math.abs(Date.now() - T_OLD().getTime())).toBeGreaterThan(1000);
  });
});

describe("env: DOM 도우미", () => {
  /** HTML 조각을 JSDOM 문서로 열어 `#target` 요소를 낸다. */
  function targetIn(body: string): Element {
    const { document } = new JSDOM(`<body>${body}</body>`).window;
    return document.querySelector("#target")!;
  }

  const foldWith = (toggleAttrs: string, inner: string): string =>
    `<div data-ux-key="${NOTICE_FOLD_KEY}"><button data-ux-key="${NOTICE_TOGGLE_KEY}" ${toggleAttrs} id="toggle">더 보기</button>${inner}</div>`;

  it("env: renderStreamDocument 로 읽은 문서에서 data-ux-key 가 x 인 요소를 찾는다", async () => {
    const rendered = await renderStreamDocument(React.createElement("div", { "data-ux-key": "x" }, "본문"));

    expect(byKey(rendered.document, "x")?.textContent).toBe("본문");
    rendered.close();
  });

  it("env: nextElementAfter 는 자손을 건너뛰고 부모가 달라도 문서 순서상 다음 요소를 낸다", () => {
    const { document } = new JSDOM('<div><section id="s"><p id="child"></p></section></div><aside id="a"></aside>').window;
    const start = document.querySelector("#s")!;

    expect(nextElementAfter(start)?.id).toBe("a");
    expect(start.nextElementSibling).toBeNull();
  });

  it("env: nextElementAfter 는 문서 마지막 요소에서 null 을 낸다", () => {
    const { document } = new JSDOM('<div id="last"></div>').window;

    expect(nextElementAfter(document.querySelector("#last")!)).toBeNull();
  });

  it("env: hidden 속성이 있는 조상 안의 요소는 접힌 영역이고 없는 요소는 아니다", () => {
    expect(isInFoldedRegion(targetIn('<div hidden><p id="target"></p></div>'))).toBe(true);
    expect(isInFoldedRegion(targetIn('<div><p id="target"></p></div>'))).toBe(false);
  });

  it('env: aria-hidden="true" 인 조상 안의 요소는 접힌 영역이다', () => {
    expect(isInFoldedRegion(targetIn('<div aria-hidden="true"><p id="target"></p></div>'))).toBe(true);
  });

  it("env: 닫힌 details 의 summary 밖 본문은 접힌 영역이다", () => {
    expect(isInFoldedRegion(targetIn('<details><summary>제목</summary><p id="target"></p></details>'))).toBe(true);
  });

  it("env: 닫힌 details 의 summary 자신은 접힌 영역이 아니다", () => {
    expect(isInFoldedRegion(targetIn('<details><summary id="target">제목</summary><p></p></details>'))).toBe(false);
  });

  it("env: 열린 details 의 본문은 접힌 영역이 아니다", () => {
    expect(isInFoldedRegion(targetIn('<details open><summary>제목</summary><p id="target"></p></details>'))).toBe(false);
  });

  it('env: 토글의 aria-expanded 가 "false" 인 notice_fold 본문은 접힌 영역이다', () => {
    expect(isInFoldedRegion(targetIn(foldWith('aria-expanded="false"', '<p id="target"></p>')))).toBe(true);
  });

  it('env: 토글의 aria-expanded 가 "true" 인 notice_fold 본문은 접힌 영역이 아니다', () => {
    expect(isInFoldedRegion(targetIn(foldWith('aria-expanded="true"', '<p id="target"></p>')))).toBe(false);
  });

  it("env: 토글에 aria-expanded 가 없으면 notice_fold 본문을 접힌 영역으로 보지 않는다", () => {
    expect(isInFoldedRegion(targetIn(foldWith("", '<p id="target"></p>')))).toBe(false);
  });

  it('env: 닫힌 notice_fold 의 토글 자신은 접힌 영역이 아니다', () => {
    expect(isInFoldedRegion(targetIn(foldWith('aria-expanded="false"', "").replace('id="toggle"', 'id="target"')))).toBe(false);
  });
});

describe("env: 브라우저·언어·판매 문맥", () => {
  async function readCookie(): Promise<string | null> {
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
    return readRequestCookieHeader();
  }

  async function paidSaleOpen(locale: string): Promise<boolean> {
    const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");
    return isPaidSaleOpen(locale);
  }

  it("env: 결과를 만든 브라우저에서 readRequestCookieHeader 는 그 결과의 own_ 쿠키로 시작한다", async () => {
    useCreatorBrowser("r1");

    expect(await readCookie()).toMatch(new RegExp(`^${ownerCookieName("r1")}=.+`));
  });

  it("env: 만든 사람 머리 단언은 결과를 만든 브라우저에서 통과하고 쿠키 없음·변조 쿠키에서 실패한다", async () => {
    useCreatorBrowser("r1");
    await expect(assertCreatorBrowserHead("r1")).resolves.toBeUndefined();

    useOtherBrowser("r1", "none");
    await expect(assertCreatorBrowserHead("r1")).rejects.toThrow();

    useOtherBrowser("r1", "tampered");
    await expect(assertCreatorBrowserHead("r1")).rejects.toThrow();
  });

  it("env: 쿠키 없는 다른 브라우저에서 readRequestCookieHeader 는 null 이다", async () => {
    useOtherBrowser("r1", "none");

    expect(await readCookie()).toBeNull();
  });

  it("env: 다른 결과의 쿠키를 가진 브라우저는 r1 의 소유 쿠키를 내지 않는다", async () => {
    useOtherBrowser("r1", "other-result");
    const cookie = await readCookie();

    expect(cookie).toMatch(/^own_r-other=/);
    expect(cookie).not.toContain(`${ownerCookieName("r1")}=`);
  });

  it("env: 변조한 쿠키는 창작자 쿠키와 이름이 같고 값이 다르다", async () => {
    useCreatorBrowser("r1");
    const original = await readCookie();
    useOtherBrowser("r1", "tampered");
    const tampered = await readCookie();

    expect(tampered).not.toBe(original);
    expect(tampered?.split("=")[0]).toBe(original?.split("=")[0]);
  });

  it("env: 소유 확인 열쇠는 문맥을 고르면 시험 값이 되고 resetEpicContext 뒤에는 원래 값이다", () => {
    const before = process.env.OWNER_SECRET;

    useCreatorBrowser("r1");
    expect(process.env.OWNER_SECRET).toBe(OWNER_SECRET_FOR_TESTS);

    resetEpicContext();
    expect(process.env.OWNER_SECRET).not.toBe(OWNER_SECRET_FOR_TESTS);
    expect(process.env.OWNER_SECRET).toBe(before);
  });

  it("env: resetEpicContext 를 부르면 readRequestCookieHeader 가 null 이다", async () => {
    useCreatorBrowser("r1");

    resetEpicContext();

    expect(await readCookie()).toBeNull();
  });

  it("env: 영어 켬 모듈 대체 아래 enabledLocales 는 en 을 담고 원래 모듈은 담지 않는다", async () => {
    const { enabledLocales } = await import("@/i18n/config");
    const actual = await vi.importActual<typeof import("@/i18n/config")>("@/i18n/config");

    expect(enabledLocales()).toContain("en");
    expect(actual.enabledLocales()).not.toContain("en");
  });

  it("env: useSalesOpenKo 는 ko 를 내고 isPaidSaleOpen 이 true 이며 판매 열림 머리 단언이 통과한다", async () => {
    const locale = useSalesOpenKo();

    expect(locale).toBe("ko");
    expect(await paidSaleOpen("ko")).toBe(true);
    await expect(assertSalesOpenHead()).resolves.toBeUndefined();
  });

  it("env: useSalesOff('en') 는 en 을 내고 isPaidSaleOpen 이 false 이며 판매 꺼짐 머리 단언이 통과한다", async () => {
    const locale = useSalesOff("en");

    expect(locale).toBe("en");
    expect(await paidSaleOpen("en")).toBe(false);
    await expect(assertSalesOffHead("en")).resolves.toBeUndefined();
  });

  it("env: useSalesOff('ko-foreign') 는 ko 를 내고 ko 에서 isPaidSaleOpen 이 false 이며 판매 꺼짐 머리 단언이 통과한다", async () => {
    const locale = useSalesOff("ko-foreign");

    expect(locale).toBe("ko");
    expect(await paidSaleOpen("ko")).toBe(false);
    await expect(assertSalesOffHead("ko-foreign")).resolves.toBeUndefined();
  });

  it("env: resetEpicContext 뒤 isPaidSaleOpen 은 원래 판정으로 돌아가 ko 는 true 이고 en 은 false 다", async () => {
    useSalesOff("ko-foreign");

    resetEpicContext();

    expect([await paidSaleOpen("ko"), await paidSaleOpen("en")]).toEqual([true, false]);
  });

  it("env: 판매 꺼짐 문맥에서 판매 열림 머리 단언은 실패한다", async () => {
    useSalesOff("ko-foreign");

    await expect(assertSalesOpenHead()).rejects.toThrow("판매가 열린 판이어야");
  });

  it("env: 판매 열림 문맥에서 판매 꺼짐 머리 단언은 실패한다", async () => {
    useSalesOpenKo();

    await expect(assertSalesOffHead("ko-foreign")).rejects.toThrow("판매가 꺼진 판이어야");
  });
});

describe("env: 서버 모듈 불러오기", () => {
  it("env: server-only 를 대체하면 assemble 과 시험 진입점을 불러오고 assembleResultBody·seedInviteForTest 가 함수로 나온다", async () => {
    const assemble = await import("@/server/result-view/assemble");
    const entry = await import("@/test-support/epic-20261104");

    expect([typeof assemble.assembleResultBody, typeof entry.seedInviteForTest]).toEqual(["function", "function"]);
  });
});

describe("env: 출생 입력 픽스처", () => {
  it("env: P1 값은 모든 칸을 담고 시각이 있어 unknownTime 키가 없다", () => {
    expect(P1_VALUES).toEqual({ date: "1990-05-17", time: "08:30", gender: "male", placeName: "Seoul", nickname: "별빛테스트" });
  });

  it("env: P2 값은 시각이 없어 unknownTime 이 on 이고 time·nickname 키가 없다", () => {
    expect(P2_VALUES).toEqual({ date: "1985-11-03", unknownTime: "on", gender: "female", placeName: "Seoul" });
  });

  it("env: P3 값은 성별 키가 없고 출생지가 Busan 이다", () => {
    expect(P3_VALUES).toEqual({ date: "2001-02-03", time: "23:40", placeName: "Busan", nickname: "QA두번째" });
  });

  it("env: 초대 폼에 넣는 P2 값은 P2 값에서 출생지 키만 뺀 것이다", () => {
    const { placeName: _placeName, ...withoutPlace } = P2_VALUES;

    expect(P2_INVITE_VALUES).toEqual(withoutPlace);
    expect(P2_INVITE_VALUES).not.toHaveProperty("placeName");
  });
});

describe("env: 픽스처 모듈", () => {
  beforeEach(async () => {
    await resetFixtureWorld();
  });

  async function rowCount(table: "readings" | "matches"): Promise<number> {
    const { fixtureDb } = await import("@/test-support/epic-20261104");
    const row = await fixtureDb().prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
    return row?.n ?? 0;
  }

  it("env: P1 로 결과를 만들면 아이디가 비지 않고 readings 에 행이 하나 생긴다", async () => {
    const created = await createResult(P1);

    expect(created.resultId).not.toBe("");
    expect(await rowCount("readings")).toBe(1);
  });

  it("env: P1 결과로 초대를 만들고 P2 값을 제출하면 잠긴 궁합 하나가 생기고 초대 아이디는 P1 결과 아이디다", async () => {
    const locked = await createLockedMatch();

    expect(locked.inviteId).toBe(locked.resultId);
    expect(locked.matchId).not.toBe("");
    expect(locked.matchPath).toContain(locked.matchId);
    expect(await rowCount("matches")).toBe(1);
  });

  it("env: matchIdFromPath 는 쿼리와 해시를 떼고 마지막 칸을 낸다", () => {
    expect(matchIdFromPath("/ko/match/abc123?from=invite#top")).toBe("abc123");
  });

  it("env: matchIdFromPath 는 끝에 슬래시가 있어도 마지막 비지 않은 칸을 낸다", () => {
    expect(matchIdFromPath("/ko/match/abc123/")).toBe("abc123");
  });

  it("env: matchIdFromPath 는 칸이 하나도 없는 주소에서 던진다", () => {
    expect(() => matchIdFromPath("/?x=1")).toThrow("궁합 주소");
  });

  it("env: 열기 전 산 결과를 시드하면 결제는 확인되고 열람 시각은 비어 있다", async () => {
    const { resultId } = await createResult(P1);

    await seedBoughtResult(resultId, null);

    const { fixturePurchaseStoreModule } = await import("@/test-support/epic-20261104");
    const record = await fixturePurchaseStoreModule.getPurchaseStore().findBySubject("luck-deep", resultId);
    expect([record?.paymentConfirmedAt === null, record?.openedAt]).toEqual([false, null]);
  });

  it("env: 연 뒤 산 결과를 시드하면 열람 시각이 준 시각이다", async () => {
    const { resultId } = await createResult(P1);
    const openedAt = new Date("2026-11-02T00:00:00.000Z");

    await seedBoughtResult(resultId, openedAt);

    const { fixturePurchaseStoreModule } = await import("@/test-support/epic-20261104");
    expect((await fixturePurchaseStoreModule.getPurchaseStore().findBySubject("luck-deep", resultId))?.openedAt).toEqual(openedAt);
  });

  it("env: 연 궁합을 시드하면 match-deep 구매의 열람 시각이 준 시각이다", async () => {
    const { matchId } = await createLockedMatch();
    const openedAt = new Date("2026-11-03T00:00:00.000Z");

    await seedOpenedMatch(matchId, openedAt);

    const { fixturePurchaseStoreModule } = await import("@/test-support/epic-20261104");
    expect((await fixturePurchaseStoreModule.getPurchaseStore().findBySubject("match-deep", matchId))?.openedAt).toEqual(openedAt);
  });

  it("env: resetFixtureWorld 를 부르면 readings 와 matches 표가 비고 문맥도 처음으로 돌아간다", async () => {
    useCreatorBrowser("r1");
    await createLockedMatch();

    await resetFixtureWorld();

    expect([await rowCount("readings"), await rowCount("matches")]).toEqual([0, 0]);
    expect(process.env.OWNER_SECRET).not.toBe(OWNER_SECRET_FOR_TESTS);
  });
});

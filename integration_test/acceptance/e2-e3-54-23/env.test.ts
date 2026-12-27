// @vitest-environment node
/**
 * e2-e3-54-23 인수 테스트가 node 환경에서 기대는 사실과 지원 모듈이 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * 환경: node 파일의 JSDOM, `Date` 만 바꾼 가짜 시계 아래 실제 타이머, 루트에서 패키지 값을 읽는 길, `expectTypeOf` 의 런타임 동작.
 * 지원 모듈: 입력 픽스처와 시각 상수, Key 상수의 개수와 중복, 문구 상수의 빈 칸, 구간 픽스처를 고르는 함수,
 * 모듈 대체 값 보관, 결과 만들기와 창작자/다른 브라우저 문맥, 구매 기록 시드, 「바로 다음 요소」 도우미.
 * 머리 단언(`assertCopyEqualsAdrConstants`·`assertTimingUxKeysMatch`·`bandFixturesB`)은 스텁에서 실패하는 것이 정상이라 여기서 부르지 않는다.
 * 결과 화면은 스텁 위에서 시기 특징 자리가 비어 기존 화면만 그려지므로 유형 이름 요소만 본다.
 */

import { JSDOM } from "jsdom";
import { afterAll, afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { findByKey } from "../result-expectation-gap/support/html-reading";
import { findBandFixtures, loadAxes, type SamplePerson } from "./support/axes-access";
import { ALL_COPY, TIMING_SENTENCES_EXPECTED, flattenCopyStrings } from "./support/copy";
import { nextElementAfter } from "./support/dom-order";
import { P1, P2, P3, P4, R0, T1, T2, T_2027_01_01, T_2027_06_15, T_2027_09_06, T_2040_01_01, restoreClock, toFormBirth, useFakeDate, withoutGender } from "./support/fixtures";
import { EPIC_KEYS, EPIC_KEY_NAMES, EXISTING_KEYS, TYPE_NAME_KEY } from "./support/keys";
import { resetModuleHolders, useNow, useReferenceNow, useSaleOpen } from "./support/module-holders";
import { seedPurchases } from "./support/purchase-doubles";
import { countReadings, createResult, openResultWorld, renderResultDocument, resetResultWorld, useCreator, useOtherBrowser } from "./support/result-world";
import { runInTimezone } from "./support/tz-runner";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("./support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async (o) => (await import("./support/module-holders")).libDbModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  restoreClock();
  resetResultWorld();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("env: node 실행 환경", () => {
  it("env: node 파일에서 new JSDOM 으로 읽은 문서에서 data-ux-key 가 x 인 요소를 찾는다", () => {
    const { document } = new JSDOM('<div data-ux-key="x"></div>').window;

    expect(document.querySelector('[data-ux-key="x"]')?.tagName).toBe("DIV");
  });

  it("env: Date 만 가짜로 바꾼 시계 아래에서 setTimeout 10ms 가 실제로 끝나고 Date.now 는 기준 시각이다", async () => {
    useFakeDate(R0());

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(Date.now()).toBe(R0().getTime());
  });

  it("env: restoreClock 을 부르면 Date.now 가 기준 시각에서 1초 넘게 벗어난다", () => {
    useFakeDate(R0());
    restoreClock();

    expect(Math.abs(Date.now() - R0().getTime())).toBeGreaterThan(1000);
  });

  it("env: expectTypeOf 로 틀린 타입을 단언해도 런타임에는 던지지 않는다", () => {
    expect(() => expectTypeOf(1).toEqualTypeOf<string>()).not.toThrow();
  });
});

describe("env: 입력 픽스처와 시각 상수", () => {
  it("env: 성별 없는 입력 P2 와 P4 에는 gender 키 자체가 없다", () => {
    expect("gender" in P2).toBe(false);
    expect("gender" in P4).toBe(false);
  });

  it("env: 성별 있는 입력 P1 과 P3 은 성별을 그대로 갖고 withoutGender 를 불러도 바뀌지 않는다", () => {
    withoutGender(P1);
    withoutGender(P3);

    expect([P1.gender, P3.gender]).toEqual(["male", "female"]);
  });

  it("env: 시각 상수 일곱은 한국 시각 기준의 UTC 로 환산한 값과 같다", () => {
    expect(
      [R0(), T_2027_06_15(), T_2040_01_01(), T_2027_09_06(), T_2027_01_01(), T1(), T2()].map((at) => at.toISOString()),
    ).toEqual([
      "2026-09-05T15:00:00.000Z",
      "2027-06-14T15:00:00.000Z",
      "2039-12-31T15:00:00.000Z",
      "2027-09-05T15:00:00.000Z",
      "2026-12-31T15:00:00.000Z",
      "2026-12-31T14:59:59.000Z",
      "2026-12-31T15:00:00.000Z",
    ]);
  });

  it("env: 시각 상수는 호출마다 새 Date 를 낸다", () => {
    const first = R0();
    first.setFullYear(2000);

    expect(R0().getFullYear()).toBe(2026);
  });

  it("env: toFormBirth 는 시각이나 성별이 없으면 그 키를 만들지 않고 출생지를 Seoul 로 둔다", () => {
    expect(toFormBirth(P3)).toEqual({ birthDate: "1985-11-03", gender: "female", birthPlace: "Seoul" });
    expect(toFormBirth(P2)).toEqual({ birthDate: "1990-05-17", birthTime: "08:30", birthPlace: "Seoul" });
  });

});

describe("env: Key 상수", () => {
  it("env: 이 에픽 Key 이름은 열하나이고 화면별로 3·8 개다", () => {
    const perScreen = ["01", "02"].map((screen) => EPIC_KEY_NAMES.filter((name) => name.startsWith(`${screen}.`)).length);

    expect(EPIC_KEY_NAMES).toHaveLength(11);
    expect(perScreen).toEqual([3, 8]);
  });

  it("env: 이 에픽 Key 값은 열하나가 모두 다르고 ux.e2_e3_54_23.NN. 꼴이다", () => {
    const values = Object.values(EPIC_KEYS);

    expect(new Set(values).size).toBe(11);
    expect(values.every((value) => /^ux\.e2_e3_54_23\.0[12]\.[a-z_]+$/.test(value))).toBe(true);
  });

  it("env: 이 에픽 Key 는 기존 Key 넷 어느 것과도 겹치지 않는다", () => {
    expect(EXISTING_KEYS).toHaveLength(4);
    expect(Object.values(EPIC_KEYS).filter((value) => EXISTING_KEYS.includes(value))).toEqual([]);
  });

  it("env: 유형 이름 Key 는 result-expectation-gap 01 화면의 type_name 이다", () => {
    expect(TYPE_NAME_KEY).toBe("ux.result_expectation_gap.01.type_name");
  });
});

describe("env: 문구 상수", () => {
  it("env: 문구 상수를 평탄화한 문자열에 빈 문자열이 없다", () => {
    const strings = flattenCopyStrings(ALL_COPY);

    // 진입 문구 둘, 반응 항목 문구 열넷, 시기 문장 여섯이다.
    expect(strings).toHaveLength(22);
    expect(strings.filter((text) => text === "")).toEqual([]);
  });

  it("env: 시기 문장 여섯은 서로 모두 다르다", () => {
    const sentences = flattenCopyStrings(TIMING_SENTENCES_EXPECTED);

    expect(new Set(sentences).size).toBe(6);
  });
});

describe("env: 구간 픽스처 찾기", () => {
  // 구간은 입력의 date 칸에서 읽는 가짜 bandOf 를 쓴다.
  const bandFromDate = (input: { date: string }) => input.date as "early" | "mid" | "late";

  it("env: findBandFixtures 는 구간마다 표본에서 먼저 나온 사람을 고른다", () => {
    const sample: SamplePerson[] = [
      { id: "a", input: { date: "early", gender: "male" } },
      { id: "b", input: { date: "early", gender: "female" } },
      { id: "c", input: { date: "mid", gender: "male" } },
      { id: "d", input: { date: "late", gender: "female" } },
      { id: "e", input: { date: "late", gender: "male" } },
    ];

    const found = findBandFixtures(sample, bandFromDate);

    expect([found.withGender.early?.id, found.withGender.mid?.id, found.withGender.late?.id]).toEqual(["a", "c", "d"]);
    expect([found.withoutGender.early?.id, found.withoutGender.mid?.id, found.withoutGender.late?.id]).toEqual(["a", "c", "d"]);
    expect(found.missing).toEqual([]);
  });

  it("env: findBandFixtures 는 성별 없는 집단의 입력에서 gender 키를 지워서 낸다", () => {
    const found = findBandFixtures([{ id: "a", input: { date: "early", gender: "male" } }], bandFromDate);

    expect(found.withGender.early?.input.gender).toBe("male");
    expect(found.withoutGender.early !== undefined && "gender" in found.withoutGender.early.input).toBe(false);
  });

  it("env: findBandFixtures 는 성별 없는 집단의 구간을 성별을 지운 입력으로 읽는다", () => {
    // 성별이 있으면 early, 없으면 late 로 읽는 bandOf 다. 두 집단의 구간이 갈려야 한다.
    const sample: SamplePerson[] = [{ id: "a", input: { date: "x", gender: "male" } }];

    const found = findBandFixtures(sample, (input) => (input.gender === undefined ? "late" : "early"));

    expect([found.withGender.early?.id, found.withGender.late?.id]).toEqual(["a", undefined]);
    expect([found.withoutGender.early?.id, found.withoutGender.late?.id]).toEqual([undefined, "a"]);
  });

  it("env: findBandFixtures 는 못 찾은 칸 이름을 missing 에 담고 던지지 않는다", () => {
    const found = findBandFixtures([{ id: "a", input: { date: "early", gender: "male" } }], bandFromDate);

    expect(found.missing).toEqual(["withGender.mid", "withGender.late", "withoutGender.mid", "withoutGender.late"]);
  });

  it("env: 표본이 비면 여섯 칸을 모두 못 찾은 것으로 담는다", () => {
    expect(findBandFixtures([], bandFromDate).missing).toHaveLength(6);
  });
});

describe("env: 루트에서 워크스페이스 패키지 읽기", () => {
  it("env: loadAxes 로 읽은 소축 아이디는 열아홉 개다", async () => {
    const axes = await loadAxes();

    expect(axes.SUB_AXIS_IDS).toHaveLength(19);
  });
});

describe("env: 모듈 대체와 되돌림", () => {
  it("env: server-only 를 대체하면 result-reading 을 불러오고 buildResultReading 이 함수로 나온다", async () => {
    const module = await import("@/server/result-view/result-reading");

    expect(typeof module.buildResultReading).toBe("function");
  });

  it("env: useNow 로 시각을 정하면 getNow 가 그 시각을 낸다", async () => {
    useNow(R0());
    const { getNow } = await import("@/server/fortune-calendar/now-source");

    expect(getNow().toISOString()).toBe(R0().toISOString());
  });

  it("env: useReferenceNow 는 기준 시각 R0 를 getNow 로 낸다", async () => {
    useReferenceNow();
    const { getNow } = await import("@/server/fortune-calendar/now-source");

    expect(getNow().getTime()).toBe(R0().getTime());
  });

  it("env: resetModuleHolders 로 되돌린 뒤 시각을 정하지 않고 getNow 를 부르면 던진다", async () => {
    useNow(R0());
    resetModuleHolders();
    const { getNow } = await import("@/server/fortune-calendar/now-source");

    expect(() => getNow()).toThrow("useNow");
  });

  it("env: 창작자 문맥을 고르면 readRequestCookieHeader 가 own_r1= 로 시작하는 쿠키를 낸다", async () => {
    useCreator("r1");
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");

    expect(await readRequestCookieHeader()).toMatch(/^own_r1=/);
  });

  it("env: 쿠키 없는 다른 브라우저를 고르면 창작자 문맥 뒤에도 readRequestCookieHeader 가 null 이다", async () => {
    useCreator("r1");
    useOtherBrowser("r1", "none");
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");

    expect(await readRequestCookieHeader()).toBeNull();
  });

  it("env: 다른 결과 쿠키 문맥은 r-other 의 소유 쿠키를 낸다", async () => {
    useOtherBrowser("r1", "other-result");
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");

    expect(await readRequestCookieHeader()).toMatch(/^own_r-other=/);
  });

  it("env: 변조 쿠키 문맥은 창작자 쿠키와 끝 글자만 다르다", async () => {
    const { readRequestCookieHeader } = await import("@/server/result-view/request-cookie");
    useCreator("r1");
    const creator = await readRequestCookieHeader();
    useOtherBrowser("r1", "tampered");
    const tampered = await readRequestCookieHeader();

    expect(creator).not.toBeNull();
    expect(tampered).not.toBe(creator);
    expect(tampered?.slice(0, -1)).toBe(creator?.slice(0, -1));
  });

  it("env: resetResultWorld 를 부르면 OWNER_SECRET 이 처음 값으로 돌아온다", () => {
    const before = process.env.OWNER_SECRET;

    useCreator("r1");
    expect(process.env.OWNER_SECRET).not.toBe(before);
    resetResultWorld();

    expect(process.env.OWNER_SECRET).toBe(before);
  });

  it("env: 대체한 enabledLocales 는 en 을 담고 원래 모듈의 값은 담지 않는다", async () => {
    const { enabledLocales } = await import("@/i18n/config");
    const actual = await vi.importActual<typeof import("@/i18n/config")>("@/i18n/config");

    expect(enabledLocales()).toContain("en");
    expect(actual.enabledLocales()).not.toContain("en");
  });

  it("env: useSaleOpen(false) 를 고르면 isPaidSaleOpen 이 한국어에서도 거짓이다", async () => {
    useSaleOpen(false);
    const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");

    expect(isPaidSaleOpen("ko")).toBe(false);
  });

  it("env: useSaleOpen(true) 를 고르면 isPaidSaleOpen 이 영어에서도 참이다", async () => {
    useSaleOpen(true);
    const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");

    expect(isPaidSaleOpen("en")).toBe(true);
  });

  it("env: 판매 여부를 정하지 않거나 되돌리면 isPaidSaleOpen 은 원래 판정이라 한국어는 참이고 영어는 거짓이다", async () => {
    useSaleOpen(false);
    resetModuleHolders();
    const { isPaidSaleOpen } = await import("@/server/paid-sale/paid-sale-gate");

    expect([isPaidSaleOpen("ko"), isPaidSaleOpen("en")]).toEqual([true, false]);
  });
});

describe("env: 결과 만들기와 결과 화면", () => {
  it("env: 생년월일을 내면 결과 아이디가 나오고 저장된 개인 결과가 1건이다", async () => {
    const { db } = await openResultWorld();

    const created = await createResult({ locale: "ko", birth: toFormBirth(P1) });

    expect(created.resultId).not.toBe("");
    expect(await countReadings(db)).toBe(1);
  });

  it("env: 한국어 결과 화면을 읽으면 유형 이름 요소가 있다", async () => {
    await openResultWorld();
    useReferenceNow();
    const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(P1) });
    useCreator(resultId);

    const rendered = await renderResultDocument("ko", resultId);
    try {
      expect(findByKey(rendered.document, TYPE_NAME_KEY)).not.toBeNull();
    } finally {
      rendered.close();
    }
  });

  it("env: 영어 결과 화면을 읽어도 던지지 않고 유형 이름 요소가 있다", async () => {
    await openResultWorld();
    useReferenceNow();
    const { resultId } = await createResult({ locale: "en", birth: toFormBirth(P1) });
    useCreator(resultId);

    const rendered = await renderResultDocument("en", resultId);
    try {
      expect(findByKey(rendered.document, TYPE_NAME_KEY)).not.toBeNull();
    } finally {
      rendered.close();
    }
  });
});

describe("env: 구매 기록 시드", () => {
  it("env: luck-deep-before-open 은 결제가 확인되고 아직 열지 않은 기록을 넣는다", async () => {
    const store = seedPurchases("luck-deep-before-open", "r1");

    const record = await store.findBySubject("luck-deep", "r1");

    expect(record).not.toBeNull();
    expect([record?.paymentConfirmedAt === null, record?.openedAt]).toEqual([false, null]);
  });

  it("env: luck-deep-opened 는 열린 기록을 넣는다", async () => {
    const store = seedPurchases("luck-deep-opened", "r1");

    const record = await store.findBySubject("luck-deep", "r1");

    expect(record).not.toBeNull();
    expect(record?.openedAt).not.toBeNull();
  });

  it("env: match-deep-only 는 luck-deep 기록 없이 match-deep 기록만 넣는다", async () => {
    const store = seedPurchases("match-deep-only", "r1");

    expect(await store.findBySubject("luck-deep", "r1")).toBeNull();
    expect(await store.findBySubject("match-deep", "r1")).not.toBeNull();
  });

  it("env: resetResultWorld 를 부르면 앞에서 넣은 luck-deep 기록이 구매 저장소에서 사라진다", async () => {
    const { getPurchaseStore } = await import("@/server/purchases/purchase-store");
    seedPurchases("luck-deep-opened", "r1");
    expect(await getPurchaseStore().findBySubject("luck-deep", "r1")).not.toBeNull();

    resetResultWorld();

    expect(await getPurchaseStore().findBySubject("luck-deep", "r1")).toBeNull();
  });
});

describe("env: 바로 다음 요소", () => {
  const documentOf = (html: string) => new JSDOM(html).window.document;
  const idOf = (document: Document, id: string) => document.getElementById(id) as Element;

  it("env: 자손이 있는 요소의 바로 다음 요소는 자손을 건너뛴 다음 요소다", () => {
    const document = documentOf('<div id="a"><p id="b"><span id="c"></span></p></div><section id="d"></section>');

    expect(nextElementAfter(idOf(document, "a"))?.id).toBe("d");
  });

  it("env: 자손이 없는 요소의 바로 다음 요소는 다음 형제다", () => {
    const document = documentOf('<div id="a"></div><section id="d"></section>');

    expect(nextElementAfter(idOf(document, "a"))?.id).toBe("d");
  });

  it("env: 문서 마지막 요소의 바로 다음 요소는 없다", () => {
    const document = documentOf('<div id="a"></div><ul id="e"><li></li></ul>');

    expect(nextElementAfter(idOf(document, "e"))).toBeNull();
  });

  it("env: 부모가 달라도 문서 순서에서 이어지는 요소가 바로 다음 요소다", () => {
    const document = documentOf('<div><p id="a"></p></div><section id="d"></section>');

    expect(nextElementAfter(idOf(document, "a"))?.id).toBe("d");
  });
});

describe("env: 시간대 자식 프로세스", () => {
  const PROBE = "integration_test/acceptance/e2-e3-54-23/support/tz-env-probe.ts";

  it("env: TZ=UTC 로 돌린 자식의 getTimezoneOffset 은 0 이다", () => {
    const result = runInTimezone({ probe: PROBE, tz: "UTC" });

    expect(result.offset).toBe(0);
  });

  it("env: TZ=Asia/Seoul 로 돌린 자식의 getTimezoneOffset 은 -540 이다", () => {
    const result = runInTimezone({ probe: PROBE, tz: "Asia/Seoul" });

    expect(result.offset).toBe(-540);
  });
});

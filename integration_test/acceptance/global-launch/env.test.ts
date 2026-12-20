// @vitest-environment node
/**
 * global-launch 인수 테스트가 node 환경에서 기대는 사실과 지원 모듈이 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. 지금 스텁 위에서도 green 이어야 한다.
 *
 * 환경: server-only 대체 뒤 access-country-source 불러오기, vi.stubEnv·vi.unstubAllEnvs 짝, 스위치 켬 대체,
 * node 파일의 JSDOM, TZ=UTC 아래 KST 시각 읽기.
 * 지원 모듈: 독립 나라 표, 셈 도우미 머리 단언의 판정 자체, 이관 도우미, 영어 원천 픽스처, 결제창 대역, DOM 도우미.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DEPENDENT_TERRITORY_TABLE, EU_MEMBER_TABLE, EU_UK_TABLE, UK_TABLE } from "./support/countries";
import { withHtml, uxKeySet } from "./support/dom";
import { C, fixedClock, pendingOpener, scriptedOpener } from "./support/fixtures";
import {
  applyGlobalLaunchMigration,
  lastMigrationBeforeGlobalLaunch,
  preGlobalLaunchD1,
  purchaseChannelMigrationFile,
  purchaseColumns,
  splitSqlStatements,
} from "./support/migration";
import { PAY_BUTTON_FRAGMENT, assertCounterHeads } from "./support/preflight";
import {
  FIXTURE_SUBJECTS,
  allEnglishFixtures,
  localizedReportContentSource,
  resetSourceCalls,
  sourceCalls,
} from "./support/report-source";
import { restoreEnv, stubGlobalLaunchEnv } from "./support/switch";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));

/** 한글 음절·자모 범위다. 구현의 hangulCount 와 따로 둔 독립 판정이다. */
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/;

const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
  restoreEnv();
});

describe("env: node 실행 환경", () => {
  it("env: server-only 를 대체하면 access-country-source 를 불러오고 getAccessCountry 가 함수로 나온다", async () => {
    const source = await import("@/server/global-launch/access-country-source");

    expect(typeof source.getAccessCountry).toBe("function");
  });

  it("env: vi.stubEnv 로 GLOBAL_LAUNCH 를 on 으로 두면 그 값이 읽히고 vi.unstubAllEnvs 뒤 원래 값으로 돌아온다", () => {
    const before = process.env.GLOBAL_LAUNCH;

    vi.stubEnv("GLOBAL_LAUNCH", "on");
    expect(process.env.GLOBAL_LAUNCH).toBe("on");

    vi.unstubAllEnvs();
    expect(process.env.GLOBAL_LAUNCH).toBe(before);
  });

  it("env: stubGlobalLaunchEnv 는 ENABLED_LOCALES·GLOBAL_LAUNCH 와 더 준 값을 넣고 restoreEnv 가 셋 다 되돌린다", () => {
    const before = {
      locales: process.env.ENABLED_LOCALES,
      launch: process.env.GLOBAL_LAUNCH,
      test: process.env.ALLOW_TEST_COUNTRY,
    };

    stubGlobalLaunchEnv({ ALLOW_TEST_COUNTRY: "1" });
    expect(process.env.ENABLED_LOCALES).toBe("ko,en");
    expect(process.env.GLOBAL_LAUNCH).toBe("on");
    expect(process.env.ALLOW_TEST_COUNTRY).toBe("1");

    restoreEnv();
    expect(process.env.ENABLED_LOCALES).toBe(before.locales);
    expect(process.env.GLOBAL_LAUNCH).toBe(before.launch);
    expect(process.env.ALLOW_TEST_COUNTRY).toBe(before.test);
  });

  it("env: 영어 켬 대체를 걸면 env 없이 부른 isGlobalLaunchEnabled·isLocaleEnabled('en') 이 true 이고 process.env 는 그대로이며 나머지 export 는 원래 값 그대로다", async () => {
    const config = await import("@/i18n/config");
    const before = { locales: process.env.ENABLED_LOCALES, launch: process.env.GLOBAL_LAUNCH };

    expect(config.isGlobalLaunchEnabled()).toBe(true);
    expect(config.isLocaleEnabled("en")).toBe(true);
    expect(config.enabledLocales()).toContain("en");
    expect({ locales: process.env.ENABLED_LOCALES, launch: process.env.GLOBAL_LAUNCH }).toEqual(before);
    expect(config.localePath("ko", "/a")).toBe("/a");
  });

  it("env: node 파일에서 new JSDOM 으로 읽은 문서에서 data-ux-key 가 x 인 요소를 찾는다", () => {
    const { document } = new JSDOM('<div data-ux-key="x"></div>').window;

    expect(document.querySelector('[data-ux-key="x"]')?.tagName).toBe("DIV");
  });

  it("env: TZ 를 UTC 로 두면 2026-10-01T14:00:00+09:00 의 UTC 시는 5 이고 로컬 시도 5 다", () => {
    process.env.TZ = "UTC";
    const at = new Date("2026-10-01T14:00:00+09:00");

    expect(at.getUTCHours()).toBe(5);
    expect(at.getHours()).toBe(5);
  });
});

describe("env: 독립 나라 표", () => {
  it("env: EU 27개·영국 1개·딸린 지역 10개이고 합이 38개다", () => {
    expect(EU_MEMBER_TABLE).toHaveLength(27);
    expect(UK_TABLE).toEqual(["GB"]);
    expect(DEPENDENT_TERRITORY_TABLE).toHaveLength(10);
    expect(EU_UK_TABLE).toHaveLength(38);
  });

  it("env: 38개 안에 겹치는 코드가 없고 모두 대문자 두 글자다", () => {
    expect(new Set(EU_UK_TABLE).size).toBe(38);
    expect(EU_UK_TABLE.every((code) => /^[A-Z]{2}$/.test(code))).toBe(true);
  });

  it("env: EU 표는 AT 로 시작해 SE 로 끝나고 딸린 지역 표는 GI 로 시작해 YT 로 끝난다", () => {
    expect([EU_MEMBER_TABLE[0], EU_MEMBER_TABLE[26]]).toEqual(["AT", "SE"]);
    expect([DEPENDENT_TERRITORY_TABLE[0], DEPENDENT_TERRITORY_TABLE[9]]).toEqual(["GI", "YT"]);
    expect(EU_UK_TABLE[27]).toBe("GB");
  });
});

describe("env: 셈 도우미 머리 단언", () => {
  // 구현 도우미는 스텁이라 여기서 넘기지 않는다. 판정 자체가 맞게 걸리는지만 손으로 만든 도우미로 본다.
  const rightPayButtonCount = (root: ParentNode) =>
    root.querySelectorAll('[data-ux-key="ux.open_to_unlock.04.pay_button"], [data-ux-key$=".buy_button"]').length;
  const rightHangulCount = (text: string, exclude: readonly string[] = []) => {
    const rest = exclude.reduce((acc, word) => acc.split(word).join(""), text);
    return Array.from(rest).filter((ch) => HANGUL.test(ch)).length;
  };

  it("env: 맞게 세는 도우미를 넘기면 assertCounterHeads 가 던지지 않는다", () => {
    expect(() =>
      assertCounterHeads({ payButtonCount: rightPayButtonCount, hangulCount: rightHangulCount, isLocaleEnabled: () => true }),
    ).not.toThrow();
  });

  it("env: 늘 0 을 내는 payButtonCount 를 넘기면 assertCounterHeads 가 던진다", () => {
    expect(() => assertCounterHeads({ payButtonCount: () => 0 })).toThrow();
  });

  it("env: 늘 0 을 내는 hangulCount 와 false 를 내는 isLocaleEnabled 는 각각 던진다", () => {
    expect(() => assertCounterHeads({ hangulCount: () => 0 })).toThrow();
    expect(() => assertCounterHeads({ isLocaleEnabled: () => false })).toThrow();
  });

  it("env: 손 조각에는 결제창을 여는 Key 둘과 다른 Key 둘이 있다", () => {
    const keys = withHtml(PAY_BUTTON_FRAGMENT, (document) => uxKeySet(document.body));

    expect([...keys].sort()).toEqual([
      "ux.global_launch.02.buy_button",
      "ux.global_launch.02.offer_price",
      "ux.open_to_unlock.04.checkout_area",
      "ux.open_to_unlock.04.pay_button",
    ]);
  });
});

describe("env: 이관 도우미", () => {
  it("env: 이관 파일이 있든 없든 이관 전 DB 에 applyGlobalLaunchMigration 을 부르면 예외 없이 끝나고 purchases 표가 남는다", async () => {
    const db = preGlobalLaunchD1();

    const result = await applyGlobalLaunchMigration(db);

    expect(result.file).toBe(purchaseChannelMigrationFile());
    expect(await purchaseColumns(db)).toContain("payment_id");
  });

  it("env: 이관 전 번호는 이 에픽 이관 번호보다 작고 1 이상이다", () => {
    const file = purchaseChannelMigrationFile();
    const before = lastMigrationBeforeGlobalLaunch();

    expect(before).toBeGreaterThanOrEqual(1);
    if (file !== null) expect(before).toBeLessThan(Number(file.slice(0, 4)));
  });

  it("env: splitSqlStatements 는 줄 주석을 지우고 세미콜론으로 나눈다", () => {
    const sql = "-- 머리 주석\nalter table purchases add column a text; -- 끝 주석\nalter table purchases add column b text;\n";

    expect(splitSqlStatements(sql)).toEqual(["alter table purchases add column a text", "alter table purchases add column b text"]);
  });
});

describe("env: 영어 원천 픽스처", () => {
  it("env: 영어 리포트 여섯과 궁합 유료 항목 셋의 모든 문자열에 한글이 없다", () => {
    const { reports, matchPaidItems } = allEnglishFixtures();
    const strings = [
      ...reports.flatMap((report) => [report.title, ...report.sections.flatMap((section) => [section.title, section.body])]),
      ...matchPaidItems.flatMap((items) => [...items.cards.map((card) => card.text), items.advice]),
    ];

    expect(reports).toHaveLength(6);
    expect(matchPaidItems).toHaveLength(3);
    expect(strings.filter((text) => HANGUL.test(text))).toEqual([]);
  });

  it("env: locale en 이면 영어 리포트, ko 와 인자 없음이면 한국어 리포트이고 부른 locale 이 sourceCalls 에 남는다", async () => {
    resetSourceCalls();
    const [subjectId] = FIXTURE_SUBJECTS["luck-deep"];

    const en = await localizedReportContentSource.report("luck-deep", subjectId, "en");
    const ko = await localizedReportContentSource.report("luck-deep", subjectId, "ko");
    const none = await localizedReportContentSource.report("luck-deep", subjectId);

    expect(HANGUL.test(JSON.stringify(en))).toBe(false);
    expect(HANGUL.test(JSON.stringify(ko))).toBe(true);
    expect(none).toEqual(ko);
    expect(en?.sections).toHaveLength(ko?.sections.length ?? -1);
    expect(sourceCalls.map((call) => call.locale)).toEqual(["en", "ko", undefined]);
  });
});

describe("env: 시각과 결제창 대역", () => {
  it("env: fixedClock 은 늘 기준 시각 C 를 새 Date 로 낸다", () => {
    const clock = fixedClock();

    expect(clock.now().toISOString()).toBe("2026-11-02T01:00:00.000Z");
    expect(clock.now()).not.toBe(clock.now());
    expect(C.toISOString()).toBe("2026-11-02T01:00:00.000Z");
  });

  it("env: pendingOpener 는 풀리지 않는 Promise 를 내고 호출을 센다", async () => {
    const opener = pendingOpener();
    let settled = false;

    void opener.open({} as never).then(() => {
      settled = true;
    });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(settled).toBe(false);
    expect(opener.calls).toHaveLength(1);
  });

  it("env: scriptedOpener 는 준 응답을 차례로 내고 다 쓰면 던진다", async () => {
    const opener = scriptedOpener([{ kind: "failed", code: "X" }, { kind: "cancelled" }]);

    expect(await opener.open({} as never)).toEqual({ kind: "failed", code: "X" });
    expect(await opener.open({} as never)).toEqual({ kind: "cancelled" });
    await expect(opener.open({} as never)).rejects.toThrow("3번째");
  });
});

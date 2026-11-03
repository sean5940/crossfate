// @vitest-environment node
/**
 * epic-20261102 인수 테스트가 node 환경에서 기대는 사실과 지원 모듈이 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * 환경: server-only 대체 뒤 결과 수 모듈 불러오기, 결과 수 원천 모듈 대체, node 파일의 JSDOM, `Date` 만 바꾼 가짜 시계 아래 실제 타이머.
 * 지원 모듈: Key 상수 개수와 중복, 문구 상수의 빈 칸, 제한 사실 문장, 결과 수 대역과 시드, 문맥 조각.
 * 시드는 스텁 원천을 거치지 않고 `select count(*)` 와 `store.json` 키 수로 센다.
 * 문구 머리 단언(`assertCopyEqualsAdrConstants`)은 스텁에서 실패하는 것이 정상이라 여기서 부르지 않는다.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  englishOnConfig,
  groupReleasedModuleOf,
  nextHeadersSessionModule,
  resetContextParts,
  restoreEnv,
  stubEnglishEnv,
  useOwnerOf,
  useStranger,
} from "./support/context-parts";
import { ALL_COPY, RESTRICTION_SENTENCE, flattenCopyStrings } from "./support/copy";
import { MEASUREMENT_ID, NOW, NOW_ISO, restoreClock, useFixedNow } from "./support/fixtures";
import {
  EPIC_KEYS,
  EPIC_KEY_NAMES,
  EXISTING_KEYS,
  MATCH_INVITE_BUTTON,
  PAY_ERROR,
  PAY_PROGRESS,
  allByKey,
  byKey,
  findMatchInvite,
} from "./support/keys";
import {
  countSeededFile,
  d1ReadingWorld,
  delayedSource,
  fileReadingWorld,
  fixedSource,
  removeWorld,
  resetReadingCountDoubles,
  seedD1,
  seedFile,
  throwingSource,
  useReadingCountSource,
} from "./support/reading-count";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/home/reading-count-source", async (importOriginal) =>
  (await import("./support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()),
);

afterEach(() => {
  restoreClock();
  restoreEnv();
  resetContextParts();
  resetReadingCountDoubles();
});

describe("env: node 실행 환경", () => {
  it("env: node 파일에서 new JSDOM 으로 읽은 문서에서 data-ux-key 가 x 인 요소를 찾는다", () => {
    const { document } = new JSDOM('<div data-ux-key="x"></div>').window;

    expect(document.querySelector('[data-ux-key="x"]')?.tagName).toBe("DIV");
  });

  it("env: Date 만 가짜로 바꾼 시계 아래에서 setTimeout 10ms 가 실제로 끝나고 Date.now 는 기준 시각이다", async () => {
    useFixedNow();

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(Date.now()).toBe(NOW().getTime());
    expect(new Date().toISOString()).toBe(new Date(NOW_ISO).toISOString());
  });

  it("env: restoreClock 을 부르면 Date.now 가 기준 시각에서 벗어난다", () => {
    useFixedNow();
    restoreClock();

    expect(Math.abs(Date.now() - NOW().getTime())).toBeGreaterThan(1000);
  });

  it("env: 측정 ID 픽스처는 G- 로 시작한다", () => {
    expect(MEASUREMENT_ID).toMatch(/^G-/);
  });
});

describe("env: Key 상수", () => {
  it("env: 이 에픽 Key 이름은 마흔둘이고 화면별로 13·3·2·4·6·14 개다", () => {
    const perScreen = ["01", "02", "03", "04", "05", "06"].map((screen) => EPIC_KEY_NAMES.filter((name) => name.startsWith(`${screen}.`)).length);

    expect(EPIC_KEY_NAMES).toHaveLength(42);
    expect(perScreen).toEqual([13, 3, 2, 4, 6, 14]);
  });

  it("env: 이 에픽 Key 값은 마흔둘이 모두 다르고 ux.epic_20261102.NN. 꼴이다", () => {
    const values = Object.values(EPIC_KEYS);

    expect(new Set(values).size).toBe(42);
    expect(values.every((value) => /^ux\.epic_20261102\.0[1-6]\.[a-z0-9_]+$/.test(value))).toBe(true);
  });

  it("env: 궁합 초대 Key 는 비어 있지 않고 이 에픽 Key 와 기존 Key 어느 것과도 겹치지 않는다", () => {
    expect(MATCH_INVITE_BUTTON).not.toBe("");
    expect(Object.values(EPIC_KEYS)).not.toContain(MATCH_INVITE_BUTTON);
    expect(EXISTING_KEYS).not.toContain(MATCH_INVITE_BUTTON);
  });

  it("env: 결제 진행·실패 Key 는 global-launch 04 번 Key 에서 읽은 값이다", () => {
    expect(PAY_PROGRESS).toBe("ux.global_launch.04.pay_progress");
    expect(PAY_ERROR).toBe("ux.global_launch.04.pay_error");
  });

  it("env: byKey·allByKey 는 같은 Key 요소를 찾고 없는 Key 는 null·빈 배열을 낸다", () => {
    const { document } = new JSDOM('<p data-ux-key="a"></p><p data-ux-key="a"></p><p data-ux-key="b"></p>').window;

    expect(byKey(document, "b")?.tagName).toBe("P");
    expect(allByKey(document, "a")).toHaveLength(2);
    expect(byKey(document, "c")).toBeNull();
    expect(allByKey(document, "c")).toEqual([]);
  });

  it("env: findMatchInvite 는 Key 가 있으면 그 요소를 낸다", () => {
    const { document } = new JSDOM(`<a data-ux-key="${MATCH_INVITE_BUTTON}" href="/other"></a><a href="/invite/r1"></a>`).window;

    expect(findMatchInvite(document, "r1")?.getAttribute("href")).toBe("/other");
  });

  it("env: findMatchInvite 는 Key 가 없으면 결과 아이디로 끝나는 초대 링크를 찾고 다른 아이디는 못 찾는다", () => {
    const { document } = new JSDOM('<a href="/ko/invite/r1"></a><a href="/ko/invite/r2"></a>').window;

    expect(findMatchInvite(document, "r2")?.getAttribute("href")).toBe("/ko/invite/r2");
    expect(findMatchInvite(document, "r3")).toBeNull();
  });
});

describe("env: 문구 상수", () => {
  it("env: 문구 상수를 평탄화한 문자열에 빈 문자열이 없다", () => {
    const strings = flattenCopyStrings(ALL_COPY);

    expect(strings.length).toBeGreaterThanOrEqual(90);
    expect(strings.filter((text) => text === "")).toEqual([]);
  });

  it("env: 제한 사실 문장 상수는 명세 문장과 글자 그대로 같다", () => {
    expect(RESTRICTION_SENTENCE).toBe("열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.");
  });

  it("env: flattenCopyStrings 는 중첩 객체의 문자열만 모으고 빈 문자열은 그대로 남긴다", () => {
    expect(flattenCopyStrings({ a: "x", b: { c: "", d: ["y"] }, e: 1 })).toEqual(["x", "", "y"]);
  });
});

describe("env: 결과 수 모듈 불러오기와 대체", () => {
  it("env: server-only 를 대체하면 server/home/reading-count 를 불러오고 getHomeReadingCount 가 함수로 나온다", async () => {
    const module = await import("@/server/home/reading-count");

    expect(typeof module.getHomeReadingCount).toBe("function");
  });

  it("env: reading-count-source 를 대체하면 getReadingCountSource 가 고른 대역을 내고 그 값을 센다", async () => {
    const source = fixedSource({ personal: 3, match: 2 });
    useReadingCountSource(source);
    const { getReadingCountSource } = await import("@/server/home/reading-count-source");

    expect(await getReadingCountSource().countReadings()).toEqual({ personal: 3, match: 2 });
    expect(source.calls).toBe(1);
  });

  it("env: 대역을 고르지 않고 getReadingCountSource 를 부르면 던진다", async () => {
    const { getReadingCountSource } = await import("@/server/home/reading-count-source");

    expect(() => getReadingCountSource()).toThrow("useReadingCountSource");
  });

  it("env: 같은 대역을 두 번 부르면 calls 가 2 이고 낸 객체를 바꿔도 다음 값은 그대로다", async () => {
    const source = fixedSource({ personal: 1, match: 0 });

    const first = await source.countReadings();
    first.personal = 99;

    expect(await source.countReadings()).toEqual({ personal: 1, match: 0 });
    expect(source.calls).toBe(2);
  });

  it("env: throwingSource 는 준 오류로 거절하고 부른 수를 센다", async () => {
    const source = throwingSource(new Error("끊김"));

    await expect(source.countReadings()).rejects.toThrow("끊김");
    expect(source.calls).toBe(1);
  });

  it("env: delayedSource 는 정한 시간이 지난 뒤에 값을 낸다", async () => {
    const source = delayedSource({ personal: 4, match: 1 }, 30);
    const startedAt = performance.now();

    const counts = await source.countReadings();

    expect(counts).toEqual({ personal: 4, match: 1 });
    expect(performance.now() - startedAt).toBeGreaterThanOrEqual(25);
  });
});

describe("env: 결과 수 시드", () => {
  it("env: seedD1 이 개인 1,240건과 궁합 40건을 넣으면 SQL count 도 그 수이고 id 목록 길이도 같다", async () => {
    const { db } = await d1ReadingWorld();

    const ids = await seedD1(db, { personal: 1240, match: 40 });

    const readings = await db.prepare("select count(*) as n from readings").first<{ n: number }>();
    const matches = await db.prepare("select count(*) as n from matches").first<{ n: number }>();
    expect([readings?.n, matches?.n]).toEqual([1240, 40]);
    expect([ids.readingIds.length, ids.matchIds.length]).toEqual([1240, 40]);
    expect(new Set(ids.readingIds).size).toBe(1240);
  });

  it("env: seedD1 에 개인 결과 없이 궁합만 주면 던진다", async () => {
    const { db } = await d1ReadingWorld();

    await expect(seedD1(db, { personal: 0, match: 1 })).rejects.toThrow("개인 결과");
  });

  it("env: seedFile 이 개인 7건과 궁합 3건을 쓰면 store.json 의 키 수도 그 수이고 폴더를 지우면 읽을 수 없다", async () => {
    const { dir, source } = await fileReadingWorld();

    await seedFile(dir, { personal: 7, match: 3 });

    expect(await countSeededFile(dir)).toEqual({ personal: 7, match: 3 });
    expect(typeof source.countReadings).toBe("function");
    await removeWorld(dir);
    await expect(countSeededFile(dir)).rejects.toThrow();
  });
});

describe("env: 문맥 조각", () => {
  it("env: englishOnConfig 는 isGlobalLaunchEnabled 만 true 로 바꾸고 나머지 값은 그대로 둔다", () => {
    const config = englishOnConfig({ isGlobalLaunchEnabled: () => false, keep: 7 });

    expect(config.isGlobalLaunchEnabled()).toBe(true);
    expect(config.keep).toBe(7);
  });

  it("env: stubEnglishEnv 는 GLOBAL_LAUNCH 를 on 으로 두고 restoreEnv 가 원래 값으로 되돌린다", () => {
    const before = process.env.GLOBAL_LAUNCH;

    stubEnglishEnv();
    expect(process.env.GLOBAL_LAUNCH).toBe("on");

    restoreEnv();
    expect(process.env.GLOBAL_LAUNCH).toBe(before);
  });

  it("env: useOwnerOf 는 그 결과 아이디의 소유 쿠키만 내고 resetContextParts 뒤에는 쿠키가 없다", async () => {
    useOwnerOf("r1");
    const owner = await nextHeadersSessionModule.cookies();

    expect(owner.get("own_r1")?.value).toBeTruthy();
    expect(owner.get("own_r2")).toBeUndefined();

    resetContextParts();
    const after = await nextHeadersSessionModule.cookies();
    expect(after.get("own_r1")).toBeUndefined();
  });

  it("env: useStranger 는 쿠키 없는 브라우저를 낸다", async () => {
    useOwnerOf("r1");
    useStranger();

    expect((await nextHeadersSessionModule.cookies()).getAll()).toEqual([]);
  });

  it("env: groupReleasedModuleOf 는 주간·연간·그룹 단계를 열고 다른 단계와 다른 export 는 그대로 둔다", () => {
    const release = groupReleasedModuleOf({ keep: 1 });

    expect(["week", "year", "group"].map((phase) => release.isPhaseReleased(phase))).toEqual([true, true, true]);
    expect(release.isPhaseReleased("other")).toBe(false);
    expect([...release.releasedPhases()].sort()).toEqual(["group", "week", "year"]);
    expect(release.keep).toBe(1);
  });
});

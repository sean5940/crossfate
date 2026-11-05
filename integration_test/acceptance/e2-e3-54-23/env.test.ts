// @vitest-environment node
/**
 * e2-e3-54-23 인수 테스트가 node 환경에서 기대는 사실과 지원 모듈이 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * 환경: node 파일의 JSDOM, `Date` 만 바꾼 가짜 시계 아래 실제 타이머, 루트에서 패키지 값을 읽는 길, `expectTypeOf` 의 런타임 동작.
 * 지원 모듈: 입력 픽스처와 시각 상수, Key 상수의 개수와 중복, 문구 상수의 빈 칸, 구간 픽스처를 고르는 함수.
 * 머리 단언(`assertCopyEqualsAdrConstants`·`assertTimingUxKeysMatch`·`bandFixturesB`)은 스텁에서 실패하는 것이 정상이라 여기서 부르지 않는다.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";

import { findBandFixtures, loadAxes, type SamplePerson } from "./support/axes-access";
import { ALL_COPY, TIMING_SENTENCES_EXPECTED, flattenCopyStrings } from "./support/copy";
import { P1, P2, P3, P4, R0, T1, T2, T_2027_01_01, T_2027_06_15, T_2027_09_06, T_2040_01_01, restoreClock, toFormBirth, useFakeDate, withoutGender } from "./support/fixtures";
import { EPIC_KEYS, EPIC_KEY_NAMES, EXISTING_KEYS, TYPE_NAME_KEY } from "./support/keys";

afterEach(restoreClock);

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

  it("env: 루트에서 @crossfate/axes 이름으로 바로 읽는 길이 풀리는지 결과를 기록한다", async () => {
    const specifier = "@crossfate/axes";
    const outcome = await import(/* @vite-ignore */ specifier).then(
      () => "풀린다",
      (error: unknown) => `풀리지 않는다: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`,
    );

    // 단언은 하지 않는다. PR 본문에 적을 실측 값이다.
    console.info(`[env] 루트 import("@crossfate/axes") 결과: ${outcome}`);  });
});

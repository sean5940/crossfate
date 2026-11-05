/**
 * 루트 시험 파일이 워크스페이스 패키지 값을 부르는 길이다.
 *
 * 루트 `node_modules` 에는 `@crossfate/*` 가 없다. 그래서 시험 파일은 패키지를 `import type` 으로만 쓰고
 * 값은 이 파일의 동적 import 로 저장소 안 소스 경로에서 읽는다.
 * `findBandFixtures` 는 구간 픽스처를 고르는 순수 함수다. 표본 604건을 패키지에서 읽는 일은 `bandFixturesB` 만 한다.
 */

import { expect } from "vitest";

import type { TimingBand } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { withoutGender } from "./fixtures";

export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");
export const loadEngines = () => import("../../../../packages/engines/src/index");

export interface SamplePerson {
  id: string;
  input: BirthInput;
}

export type BandSlots = Partial<Record<TimingBand, SamplePerson>>;

export interface BandFixtures {
  /** 성별이 든 입력을 그대로 둔 집단에서 구간마다 고른 첫 사람이다. */
  withGender: BandSlots;
  /** 입력마다 `strip` 을 지난 집단에서 구간마다 고른 첫 사람이다. */
  withoutGender: BandSlots;
  /** 못 찾은 칸 이름이다. 예: `"withoutGender.late"`. */
  missing: string[];
}

const BANDS: readonly TimingBand[] = ["early", "mid", "late"];

/**
 * 표본을 차례로 훑어 두 집단에서 구간마다 첫 사람을 하나씩 고른다.
 * 못 찾은 칸은 `missing` 에 담고 던지지 않는다. 호출하는 쪽이 비었는지 단언한다.
 */
export function findBandFixtures(
  sample: readonly SamplePerson[],
  bandOf: (input: BirthInput) => TimingBand,
  strip: (input: BirthInput) => BirthInput = withoutGender,
): BandFixtures {
  const pick = (transform: (input: BirthInput) => BirthInput): BandSlots => {
    const slots: BandSlots = {};
    for (const person of sample) {
      const input = transform(person.input);
      const band = bandOf(input);
      if (slots[band] === undefined) slots[band] = { id: person.id, input };
    }
    return slots;
  };

  const withGender = pick((input) => input);
  const stripped = pick(strip);
  const missing = [
    ...BANDS.filter((band) => withGender[band] === undefined).map((band) => `withGender.${band}`),
    ...BANDS.filter((band) => stripped[band] === undefined).map((band) => `withoutGender.${band}`),
  ];

  return { withGender, withoutGender: stripped, missing };
}

/**
 * 합성 표본 604건에서 구간 픽스처 B(구간마다 성별 있음·없음 한 사람씩)를 찾는다.
 * TASK-0a 스텁에서는 표본이 비어 실패하는 것이 정상이다. 그래서 `env:` 테스트는 이 함수를 부르지 않는다.
 */
export async function bandFixturesB(): Promise<BandFixtures> {
  const { computeTimingIndicators, judgeE2 } = await loadAxes();
  const { syntheticSample604 } = await import("@/test-support/timing-sample");

  const fixtures = findBandFixtures(syntheticSample604(), (input) => judgeE2(computeTimingIndicators(input)).band);

  expect(fixtures.missing, "구간 픽스처 B 에서 못 찾은 칸").toEqual([]);
  return fixtures;
}

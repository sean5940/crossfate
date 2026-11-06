/**
 * TC-fortune-calendar-088 이 쓰는 도우미다. 사람 출처(`person-source`)를 대체하지 않고 그 아래 결과 저장만 대역으로 바꾼다.
 *
 * - `readingStoreModule({ births, removed })`: `@/lib/db` 의 `store()` 를 대신한다. `births` 에 있고 `removed` 에 없는 결과 id 에만
 *   생년월일 칸만 채운 저장 결과를 내고 나머지 id 에는 null 을 낸다. `removed` 는 호출 때마다 읽으므로 시험이 그 배열에 id 를 넣어
 *   결과를 지운 경우를 만든다. 나머지 메서드는 open-to-unlock `libDbModule` 의 것이다(`support/target-seed.ts` 와 같은 얹는 방식).
 * - `REMOVED_READINGS`: 지운 결과 id 를 담는 배열이다. 시험이 `afterEach` 에서 `clearRemovedReadings` 로 비운다.
 * - `GROUP_BIRTHS`: 그룹 픽스처 A·B·C 의 결과 id -> 생년월일이다.
 * - `legacyRawSubAxes(birth)`: 기존 결과 계산(`computeAll` 뒤 `crossRead`)이 낸 개인 소축 원값(-2~+2)을 `WORK_AXES` 가 묶는 소축 id 마다 모은다.
 *   행 27 의 함수가 이 조합이다. 값은 `AxisVerdict.average` 다. 묶인 id 에 해당하는 판정이 없으면 던진다(빈 값으로 거짓 통과하는 일을 막는다).
 *
 * 시험 파일은 머리에 아래 줄을 복사한다(`vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다).
 *
 *   vi.mock("@/lib/db", async (importOriginal) => {
 *     const seed = await import("./support/b27-reading-source");
 *     return { ...(await importOriginal<object>()), ...seed.readingStoreModule({ births: seed.GROUP_BIRTHS, removed: seed.REMOVED_READINGS }) };
 *   });
 *
 * `packages/axes`·`packages/engines` 는 루트에서 이름으로 풀리지 않아 상대 경로로 가져온다. apps/web 의 런타임 import 는 `WORK_AXES` 하나다.
 */

import { WORK_AXES } from "@/server/groups/work-axes";
import type { SubAxisValues } from "@/server/fortune-calendar/person-source";

import { crossRead } from "../../../../packages/axes/src/index";
import { computeAll } from "../../../../packages/engines/src/index";
import { libDbModule } from "../../open-to-unlock/support/page-env";

import { GROUP_RESULTS } from "./groups";

const SAVED_AT = "2026-11-02T01:00:00.000Z";

// 엔진의 고정 기준 시각 상수는 e2-e3-54-23 에서 지운다(ADR-0026). 같은 값을 문자 상수로 둬 상수가 있든 없든 같은 판정을 받는다.
const LEGACY_REFERENCE_NOW_ISO = "2026-09-06T00:00:00.000Z";

export const GROUP_BIRTHS: Readonly<Record<string, string>> = {
  [GROUP_RESULTS.A.resultId]: GROUP_RESULTS.A.birth,
  [GROUP_RESULTS.B.resultId]: GROUP_RESULTS.B.birth,
  [GROUP_RESULTS.C.resultId]: GROUP_RESULTS.C.birth,
};

export const REMOVED_READINGS: string[] = [];

export function clearRemovedReadings(): void {
  REMOVED_READINGS.length = 0;
}

export function readingStoreModule(options: { births: Readonly<Record<string, string>>; removed: readonly string[] }) {
  return {
    store: () => ({
      ...libDbModule.store(),
      getReading: async (id: string) => {
        const date = options.births[id];
        if (date === undefined || options.removed.includes(id)) return null;
        return { id, input: { date }, createdAt: SAVED_AT };
      },
    }),
  };
}

export function legacyRawSubAxes(birth: string): SubAxisValues {
  const read = crossRead(computeAll({ date: birth }, new Date(LEGACY_REFERENCE_NOW_ISO)));
  const values: Record<string, number> = {};
  for (const axis of WORK_AXES) {
    for (const subAxis of axis.subAxes) {
      const verdict = read.verdicts.find((entry) => entry.axis.id === subAxis);
      if (verdict === undefined) throw new Error(`기존 결과 계산에 소축 ${subAxis} 의 판정이 없다`);
      values[subAxis] = verdict.average;
    }
  }
  return values;
}

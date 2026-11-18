// @vitest-environment node
/**
 * 골든 `axes-keys.json` 을 뽑는다(TC-epic-20261115-i2-005 전제).
 * 원천: source_commit 80fa60607fa6aa78bce6471148ce53bc44e4c267(`JUDGMENT_BASE_COMMIT`)의 `SUB_AXIS_IDS`·`TYPE_KEYS`.
 * 쓰는 법: epic root 위 작업트리 루트에서
 *   corepack pnpm exec vitest run --config test/acceptance/epic-20261115-i2/__golden__/vitest.extract.config.ts
 * `golden-write.ts` 가 판정 코드 경로가 원천 커밋과 같은지 확인한 뒤에만 쓴다. 일반 시험 실행에는 잡히지 않는다.
 */

import { describe, expect, it } from "vitest";

import { writeGolden } from "./golden-write";

describe("axes-keys 골든", () => {
  it("axes-keys", async () => {
    const { SUB_AXIS_IDS, TYPE_KEYS } = await import("../../../../packages/axes/src/index");

    expect(SUB_AXIS_IDS, "SUB_AXIS_IDS 수").toHaveLength(19);
    expect(TYPE_KEYS, "TYPE_KEYS 수").toHaveLength(32);
    expect(new Set(SUB_AXIS_IDS).size, "SUB_AXIS_IDS 중복").toBe(19);
    expect(new Set(TYPE_KEYS).size, "TYPE_KEYS 중복").toBe(32);

    writeGolden("axes-keys.json", { SUB_AXIS_IDS: [...SUB_AXIS_IDS], TYPE_KEYS: [...TYPE_KEYS] });
  });
});

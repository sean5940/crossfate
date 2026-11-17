// @vitest-environment node
/**
 * 바꾸기 전 결과 픽스처 L(`legacy-judgment-results.json` = `LEGACY_JUDGMENT_RESULTS_PATH`)을 뽑는다(테스트 계획 1절 「바꾸기 전 결과 픽스처 L」).
 * 원천: source_commit bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac(epic root 가 갈라진 main 커밋).
 * extracted_by: epic root 작업트리 루트에서
 *   corepack pnpm exec vitest run --config test/acceptance/epic-20261115/__golden__/vitest.extract.config.ts
 *
 * 고르는 규칙: `judgment-golden.json` 케이스 가운데 `system` 이 고친 판정 행(`FIXED_JUDGMENT_SYSTEMS = FIXED_SYSTEMS.filter(s => s !== 'pillars')`)이고
 * 이 판의 `judgmentValueOf(system, input, 'ko', R0)` 가 `expectedValue` 와 다른 것을 고친 판정마다 하나 이상 골라 결과 행을 만든다.
 * 행 꼴은 `seedLegacyResults` 가 읽는 `{ id, input, createdAt }` 에 `goldenCaseId`·`system`·`beforeValue` 를 더한 것이다.
 *
 * 이번 증분의 값: 고친 판정 0(대조표 16행 전부 unverifiable. 근거 보기에 규칙 출처가 없다).
 * `FIXED_SYSTEMS`·`judgment-golden.json` 이 모두 비어 고를 행이 없고 `rows` 는 빈 배열이다(수리 세션 결정 2026-11-16 00:25 (1)).
 * 다음 증분에서 근거 출처를 정해 고친 판정이 생기면 이 스크립트를 다시 돌린다. 그때는 고친 판정마다 행이 하나 이상인지 아래 단언이 막는다.
 * 주의: TASK-1·2 가 epic root 에 들어온 뒤에는 판정 코드 경로(`golden-write.ts` `JUDGMENT_CODE_PATHS`)가 bf5ee444 와 달라 쓰기 전에 던진다.
 * 가드를 끄고 돌리면 `beforeValue` 가 바꾼 판의 값이 되어 L 의 뜻(바꾸기 전 값)이 깨진다.
 * 그때는 bf5ee444 를 `git worktree add --detach` 로 받은 작업트리에 이 스크립트와 그 판에 없는 고친 판정 목록·판정 골든을 옮겨 돌리거나
 * `beforeValue` 를 회귀 기준 덤프(`judgment-regression-base.json`, `unverifiableBaseline` 과 같은 길)에서 읽도록 바꾼다. 어느 길로 갈지는 다음 증분이 정한다.
 */

import { describe, expect, it, vi } from "vitest";

import { writeGolden } from "./golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000 });

const R0 = new Date("2026-11-15T00:00:00+09:00");
const CREATED_AT = "2026-11-14T00:00:00.000Z";

describe("legacy-judgment-results 골든", () => {
  it("legacy-judgment-results", async () => {
    const { FIXED_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { readJudgmentGolden, judgmentValueOf } = await import("@/test-support/judgment-golden");

    const fixedJudgmentSystems = FIXED_SYSTEMS.filter((system) => system !== "pillars");
    const golden = await readJudgmentGolden();
    const rows: { id: string; input: unknown; createdAt: string; goldenCaseId: string; system: string; beforeValue: string }[] = [];

    for (const system of fixedJudgmentSystems) {
      for (const c of golden.filter((item) => item.system === system)) {
        const beforeValue = await judgmentValueOf(system, c.input, "ko", R0);
        if (beforeValue === null || beforeValue === c.expectedValue) continue;
        rows.push({ id: `legacy-j-${c.id}`, input: c.input, createdAt: CREATED_AT, goldenCaseId: c.id, system, beforeValue });
      }
    }

    const missing = fixedJudgmentSystems.filter((system) => !rows.some((row) => row.system === system));
    expect(missing, "바꾸기 전 값이 골든과 다른 케이스를 고르지 못한 고친 판정").toEqual([]);

    writeGolden("legacy-judgment-results.json", { fixed_judgment_systems: fixedJudgmentSystems, rows });
  });
});

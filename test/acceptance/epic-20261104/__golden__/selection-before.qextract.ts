// @vitest-environment node
/**
 * 원천 커밋(7eb59099)의 `selection-base.json` 에 머리 칸 둘을 붙여 `selection-base.before.json` 으로 뽑는다 (TASK-0q 골든 추출, TC-033).
 * 앞 둘 밖은 원천 커밋 골든 그대로다(`baseCommit`·`referenceTime`·`snapshots` 의 키 순서와 값). `baseCommit` 은 그 골든을 마지막으로 다시 뽑은 커밋이라 그대로 둔다.
 * `snapshots` 키가 `SELECTION_FIXTURE_INPUTS` 의 id 와 같을 때만 쓴다.
 * 이 에픽의 새 심볼은 import 하지 않는다. 일반 시험 실행에는 잡히지 않고 `vitest.extract-q.config.ts` 로만 돈다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { writeGolden } from "./q-golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000 });

const SOURCE_GOLDEN = fileURLToPath(new URL("../../../../apps/web/server/results/__fixtures__/selection-base.json", import.meta.url));

describe("selection-base.before 골든", () => {
  it("selection-base.before", async () => {
    const source = JSON.parse(readFileSync(SOURCE_GOLDEN, "utf8")) as Record<string, unknown>;
    const { SELECTION_FIXTURE_INPUTS } = await import("@/server/results/selection-snapshot");

    const snapshots = source.snapshots as Record<string, unknown>;
    expect(Object.keys(snapshots).sort(), "원천 골든 snapshots 키").toEqual(SELECTION_FIXTURE_INPUTS.map((entry) => entry.id).sort());
    expect(Object.keys(snapshots).length, "snapshots 키 수").toBe(39);
    expect(Object.keys(source), "원천 골든 최상위 키").toEqual(["baseCommit", "referenceTime", "snapshots"]);

    writeGolden("selection-base.before.json", source);
  });
});

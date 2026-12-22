/** 배포 전에 만든 공유 링크(TC-011). 진짜 저장소를 써서 `@/lib/db` 를 대체하지 않는다. */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReadingBaseDump } from "@/test-support/reading-accuracy";

import { loadAxes, loadReadingAccuracy } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
});

afterAll(() => restoreNetwork());

describe("공유 링크", () => {
  it("TC-reading-accuracy-fix-011 배포 전에 만든 공유 링크가 새 계산 결과를 보여 준다", async () => {
    const { auditSample, openSharedResult, resultSentences, seedLegacyShares } = await loadReadingAccuracy();
    const { computeAxes } = await loadAxes();
    const inputs = new Map(auditSample().map(({ id, input }) => [id, input]));
    const beforeType = new Map(baseDump.samples.map(({ id, typeKey }) => [id, typeKey]));

    await seedLegacyShares(baseDump.legacyShares);

    const opened: Record<string, number> = {};
    const changed: Record<string, number> = {};
    const different: string[] = [];
    for (const { kind, id, rows } of baseDump.legacyShares) {
      const people = rows.filter(({ table }) => table === "readings").map((row) => String(row.id));
      expect(people.length, `${kind} ${id} 에 든 사람 수`).toBeGreaterThan(0);

      const typeKeys: string[] = [];
      const sentenceCodes: string[] = [];
      for (const person of people) {
        const input = inputs.get(person);
        if (input === undefined) throw new Error(`점검 표본에 없는 사람이다: ${person}`);
        typeKeys.push(computeAxes(input).typeKey);
        sentenceCodes.push(...(await resultSentences(input, "ko")).codes);
      }

      const shown = await openSharedResult(kind, id, "ko");
      opened[kind] = (opened[kind] ?? 0) + 1;
      if (shown.typeKeys.join() !== typeKeys.join() || shown.sentenceCodes.join() !== sentenceCodes.join()) {
        different.push(`${kind} ${id}: 화면 ${shown.typeKeys.join()}, 직접 계산 ${typeKeys.join()}`);
      }
      const movedPeople = people.filter((person, index) => shown.typeKeys[index] !== beforeType.get(person));
      changed[kind] = (changed[kind] ?? 0) + (movedPeople.length > 0 ? 1 : 0);
    }

    expect(opened, "종류마다 연 링크 수").toEqual({ personal: 12, group: 10, compat: 10 });
    expect(different, "직접 계산한 값과 다른 링크").toEqual([]);
    const unchangedKinds = Object.keys(changed).filter((kind) => changed[kind] === 0);
    expect(unchangedKinds, "유형 키가 배포 전과 달라진 링크가 하나도 없는 종류").toEqual([]);
  });
});

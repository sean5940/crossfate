/** 바꾸기 전 공유 링크와 프로세스가 다른 계산(TC-012·013). 진짜 저장소를 써서 `@/lib/db` 를 대체하지 않는다. */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { loadAxes, loadEngines, loadReadingAccuracy, loadTypeVariety, peopleOf, shareProblems } from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

let restoreNetwork: () => void = () => undefined;
let workDir = "";

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  workDir = mkdtempSync(path.join(tmpdir(), "type-variety-shares-"));
});

afterAll(() => {
  restoreNetwork();
  if (workDir !== "") rmSync(workDir, { recursive: true, force: true });
});

/** 표본 A 로 정한 가르는 값에서 표본 B 의 유형 키. */
async function newTypeKeys(): Promise<Map<string, string>> {
  const { computeAxes, crossRead, deriveDomainCuts, typeKeyOf } = await loadAxes();
  const { computeBirthReadings } = await loadEngines();
  const { auditSampleA } = await loadTypeVariety();
  const { auditSample } = await loadReadingAccuracy();
  const cuts = deriveDomainCuts(auditSampleA().map(({ input }) => computeAxes(input).subAxes));
  return new Map(auditSample().map(({ id, input }) => [id, typeKeyOf(crossRead(computeBirthReadings(input)).verdicts, cuts)]));
}

function dumpReadings(out: string, env: Record<string, string> = {}) {
  const child = spawnSync(process.execPath, ["apps/web/scripts/dump-readings.ts", "--sample", "type-variety-b", "--out", out], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: child.status, output: `${child.stdout} ${child.stderr}`.slice(0, 4000) };
}

describe("같은 계산", () => {
  it("TC-type-variety-012 바꾸기 전에 만든 공유 링크가 새 계산과 새 자기 칸으로 열린다", async () => {
    const { computeAxes } = await loadAxes();
    const { auditSample, resultSentences, seedLegacyShares } = await loadReadingAccuracy();
    const { birthCellOutput, loadTypeVarietyBaseDump, openSharedResult } = await loadTypeVariety();
    const dump = await loadTypeVarietyBaseDump();

    const newKeys = await newTypeKeys();
    expect(shareProblems(dump, newKeys), "덤프의 공유 링크").toEqual([]);
    const firstPerson = peopleOf(dump.legacyShares[0]!)[0]!;
    const tampered = { ...dump, sampleB: dump.sampleB.map((row) => (row.id === firstPerson ? { ...row, typeKey: newKeys.get(firstPerson)! } : row)) };
    expect(shareProblems(tampered, newKeys), "한 칸을 바꾼 덤프에서 찾은 자리").toHaveLength(1);

    const inputs = new Map(auditSample().map(({ id, input }) => [id, input]));
    const before = new Map(dump.sampleB.map(({ id, typeKey }) => [id, typeKey]));
    await seedLegacyShares(dump.legacyShares);

    const changed: Record<string, number> = { personal: 0, group: 0, compat: 0 };
    const different: string[] = [];
    const noCell: string[] = [];
    const wrongCell: string[] = [];
    for (const share of dump.legacyShares) {
      const { kind, id } = share;
      const people = peopleOf(share).map((person) => ({ person, input: inputs.get(person)! }));
      const typeKeys = people.map(({ input }) => computeAxes(input).typeKey);
      const codes: string[] = [];
      for (const { input } of people) codes.push(...(await resultSentences(input, "ko")).codes);

      const shown = await openSharedResult(kind, id, "ko");
      if (shown.typeKeys.join() !== typeKeys.join() || shown.sentenceCodes.join() !== codes.join()) {
        different.push(`${kind} ${id}: 화면 ${shown.typeKeys.join()}, 직접 계산 ${typeKeys.join()}`);
      }
      if (people.some(({ person }, i) => shown.typeKeys[i] !== before.get(person))) changed[kind] = changed[kind]! + 1;

      const cell = kind === "personal" ? birthCellOutput(people[0]!.input) : null;
      if (kind === "personal" && shown.birthCell === null) noCell.push(id);
      if (JSON.stringify(shown.birthCell) !== JSON.stringify(cell)) wrongCell.push(`${kind} ${id}`);
    }
    expect.soft(different, "직접 계산한 값과 다른 링크").toEqual([]);
    expect.soft(wrongCell, "자기 칸이 직접 계산과 다른 링크").toEqual([]);
    expect.soft(noCell, "자기 칸이 없는 개인 링크").toEqual([]);
    expect.soft(Object.keys(changed).filter((kind) => changed[kind] === 0), "유형이 바뀐 링크가 없는 종류").toEqual([]);
  });

  it("TC-type-variety-013 같은 입력을 서로 다른 프로세스에서 두 번 계산하면 유형 키·문장 코드·자기 칸이 모두 같다", async () => {
    const [first, second] = [path.join(workDir, "first.json"), path.join(workDir, "second.json")];
    const runs = [dumpReadings(first), dumpReadings(second, { TZ: "America/New_York" })];
    expect(runs.map(({ status }) => status), `종료 코드. ${runs.map(({ output }) => output).join(" ")}`).toEqual([0, 0]);
    expect([first, second].filter((file) => !existsSync(file)), "만들지 않은 출력 파일").toEqual([]);
    expect(readFileSync(first).equals(readFileSync(second)), "두 출력의 바이트가 같다").toBe(true);

    const { auditSample } = await loadReadingAccuracy();
    const { typeVarietyFingerprint } = await loadTypeVariety();
    const fingerprints = JSON.parse(readFileSync(first, "utf8")) as Record<string, string>;
    const samples = auditSample();
    expect(Object.keys(fingerprints).sort(), "출력의 표본").toEqual(samples.map(({ id }) => id).sort());
    expect(samples, "표본 수").toHaveLength(1200);

    const picked = samples[700]!;
    expect(fingerprints[picked.id], `${picked.id} 의 지문`).toBe(await typeVarietyFingerprint(picked.input));

    const incomplete = Object.entries(fingerprints).flatMap(([id, text]) => {
      const { typeKey, codes, birthCell } = JSON.parse(text) as {
        typeKey?: string;
        codes?: string[];
        birthCell?: { index?: number; name?: string; text?: string } | null;
      };
      const lacks = [
        ...(typeKey ? [] : ["유형 키"]),
        ...(codes && codes.length > 0 ? [] : ["문장 코드"]),
        ...(Number.isInteger(birthCell?.index) ? [] : ["칸 번호"]),
        ...(birthCell?.name ? [] : ["칸 이름"]),
        ...(birthCell?.text ? [] : ["칸 글"]),
      ];
      return lacks.length === 0 ? [] : [`${id}: ${lacks.join("·")}`];
    });
    expect(incomplete.length, `빠진 것이 있는 지문 수. 예: ${incomplete[0] ?? "없음"}`).toBe(0);
  });
});

// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-002·003: 성격·재물·사업 판정 값이 출처 골든과 같고 뜻이 반대인 문장이 0개이며 대조 불가 판정은 바꾸기 전과 같다.
 *
 * 파일 머리 공통 단언: 대조표 상수 일치(`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`)와 기둥 행 하나(TASK-0d context 3절 표).
 * TC 머리 단언: 해당 영역 행이 하나 이상이고 `verdict` 가 `match`·`mismatch` 인(출처와 대조할 수 있는) 행이 하나 이상이다.
 * 이번 증분은 대조표 16행이 모두 `unverifiable` 이라 이 단언에서 assertion 으로 멈춘다(수리 세션 결정 2026-11-16 00:25 (2)).
 * 대상이 0개라서 통과하게 쓰지 않는다. 테스트 계획의 나머지 단언은 그대로 둔다.
 */

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { JudgmentAuditRow } from "@crossfate/narrate";

import { LOCALES, NO_VERIFIABLE_ROWS, R0, REPO_ROOT, assertAuditHead, loadNarrate } from "../../../integration_test/acceptance/epic-20261115/support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000 });

beforeEach(async () => {
  await assertAuditHead();
});

type Area = "personality" | "wealth" | "business";

/**
 * 영역 행에 TC 머리 단언을 걸고 테스트 계획의 동작·관측을 돈다. 어긋난 곳을 모아 돌려준다.
 * `requiredArea` 는 「그 영역 행이 하나 이상」 전제로 보는 영역이다(TC-003 은 `wealth`).
 */
async function checkArea(areas: readonly Area[], requiredArea: Area, label: string): Promise<string[]> {
  const { JUDGMENT_AUDIT, oppositeSentences } = await loadNarrate();
  const { readJudgmentGolden, judgmentValueOf, sentencesForValue, unverifiableBaseline } = await import("@/test-support/judgment-golden");
  const { findOppositeSentences } = await import("@/test-support/opposite-sentence-scan");
  const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");

  const rows: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT.filter((row) => (areas as readonly string[]).includes(row.area));
  const systems = new Set(rows.map((row) => row.system));
  const verifiable = rows.filter((row) => row.verdict === "match" || row.verdict === "mismatch");
  const golden = (await readJudgmentGolden()).filter((c) => systems.has(c.system));

  // 머리 단언
  expect(rows.filter((row) => row.area === requiredArea).length, `머리: ${label} 의 ${requiredArea} 행 수`).toBeGreaterThan(0);
  expect(
    verifiable.length,
    `머리: verdict 가 match·mismatch 인 ${label} 행 수(행 ${rows.length}개, 모두 ${[...new Set(rows.map((r) => r.verdict))].join("·")}). ${NO_VERIFIABLE_ROWS}`,
  ).toBeGreaterThan(0);
  const headProblems: string[] = [];
  for (const row of verifiable) {
    const cases = golden.filter((c) => c.system === row.system);
    for (const value of row.values) {
      if (!cases.some((c) => c.expectedValue === value.value)) headProblems.push(`${row.system}: 값 ${value.value} 의 골든 케이스가 없다`);
    }
    for (const side of ["below", "above"] as const) {
      if (!cases.some((c) => c.boundary === side)) headProblems.push(`${row.system}: boundary ${side} 케이스가 없다`);
    }
  }
  for (const c of golden) if (c.handComputation.trim() === "") headProblems.push(`${c.id}: handComputation 이 비었다`);
  expect(headProblems, `머리: ${label} 골든 케이스의 꼴`).toEqual([]);

  const problems: string[] = [];

  // 케이스마다 판정 값이 골든과 같다.
  for (const c of golden) {
    for (const locale of LOCALES) {
      const actual = await judgmentValueOf(c.system, c.input, locale, R0());
      if (actual !== c.expectedValue) problems.push(`${c.id} ${locale}: 판정 값 ${String(actual)} 기대 ${c.expectedValue}`);
    }
  }

  // 값마다 문장 데이터가 반대 문장의 옛 글을 담지 않는다.
  for (const row of rows) {
    for (const value of row.values) {
      for (const locale of LOCALES) {
        const texts = sentencesForValue(row.system, value.value, locale);
        // 문장 데이터를 못 찾아 빈 목록이면 반대 문장 검사가 비어 통과한다. 대조할 수 있는 행은 문장이 있어야 한다.
        if ((row.verdict === "match" || row.verdict === "mismatch") && texts.length === 0) {
          problems.push(`${row.system} ${value.value} ${locale}: sentencesForValue 가 빈 목록이다`);
        }
        for (const s of value.sentences) {
          if (s.locale === locale && s.opposite && texts.includes(s.before)) {
            problems.push(`${row.system} ${value.value} ${locale}: 반대 문장 옛 글이 남았다 ${JSON.stringify(s.before)}`);
          }
        }
      }
    }
  }

  // 저장소 문구 파일에 이 영역 행의 반대 문장 옛 글이 없다.
  const hits = (await findOppositeSentences(REPO_ROOT)).filter((hit) => systems.has(hit.system));
  for (const hit of hits) problems.push(`저장소 스캔: ${hit.file}:${hit.line} ${hit.system} ${JSON.stringify(hit.text)}`);

  // 스캐너가 실제로 찾는지 본다.
  const opposite = oppositeSentences(JUDGMENT_AUDIT);
  const firstOpposite = opposite[0];
  if (firstOpposite === undefined) {
    console.log(`${label}: no opposite sentence`);
  } else {
    const dir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-scan-"));
    try {
      mkdirSync(join(dir, "packages", "narrate"), { recursive: true });
      writeFileSync(join(dir, "packages", "narrate", "probe.ts"), `export const probe = ${JSON.stringify(firstOpposite.sentence.before)};\n`);
      const probeHits = await findOppositeSentences(dir);
      if (probeHits.length !== 1) problems.push(`임시 디렉터리 스캔 ${probeHits.length}건(기대 1건)`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  // 대조 불가 행은 바꾸기 전과 같다.
  const regressionInputs = new Set(REGRESSION_FIXTURE_INPUTS.map((item) => JSON.stringify(item.input)));
  for (const row of rows.filter((r) => r.verdict === "unverifiable")) {
    const inputs = [...golden.filter((c) => c.system === row.system).map((c) => c.input), ...REGRESSION_FIXTURE_INPUTS.map((item) => item.input)];
    // 바꾸기 전 판정 문장이 없던 입력(baseline null)은 지금도 null 이면 같다고 본다. 행 열쇠가 틀려 모든 입력이 null 끼리 같아지는 거짓 통과는 아래 셈으로 막는다.
    let baselineSeen = 0;
    for (const input of inputs) {
      if (!regressionInputs.has(JSON.stringify(input))) {
        problems.push(`${row.system} ${input.date}: 회귀 기준 덤프에 이 입력이 없다`);
        continue;
      }
      const baseline = await unverifiableBaseline(row.system, input);
      if (baseline !== null) baselineSeen += 1;
      for (const locale of LOCALES) {
        const actual = await judgmentValueOf(row.system, input, locale, R0());
        if (actual !== baseline) problems.push(`${row.system} ${input.date} ${locale}: 판정 값 ${String(actual)} 바꾸기 전 ${String(baseline)}`);
      }
    }
    if (baselineSeen === 0) problems.push(`${row.system}: 바꾸기 전 판정 값이 있는 입력이 하나도 없다(행 열쇠나 기준 덤프를 본다)`);
  }

  return problems;
}

describe("판정 골든", () => {
  it("TC-epic-20261115-002 성격 판정 값이 출처 골든과 같고 뜻이 반대인 특징 문장이 0개이며 대조 불가 판정은 바꾸기 전과 같다", async () => {
    const problems = await checkArea(["personality"], "personality", "성격");
    expect(problems, "성격 판정이 출처·기준과 어긋난 곳").toEqual([]);
  });

  it("TC-epic-20261115-003 재물·사업 판정 값이 출처 골든과 같고 뜻이 반대인 문장이 0개다", async () => {
    const problems = await checkArea(["wealth", "business"], "wealth", "재물·사업");
    expect(problems, "재물·사업 판정이 출처·기준과 어긋난 곳").toEqual([]);
  });
});

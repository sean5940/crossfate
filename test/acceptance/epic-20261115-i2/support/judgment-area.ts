/**
 * TC-epic-20261115-i2-002·003 의 동작과 관측을 영역 행에 대해 돌고 어긋난 곳을 글 목록으로 돌려준다.
 * 이 모듈 안에서는 단언하지 않는다. 머리 단언과 마지막 단언은 각 시험 파일에 둔다(TASK-0d context 4절).
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { JudgmentAuditRow } from "@crossfate/narrate";

import { LOCALES, R0, REPO_ROOT, loadNarrate } from "../../../../integration_test/acceptance/epic-20261115-i2/support/heads";

export type JudgmentArea = "personality" | "wealth" | "business";

/** 영역 행과 그 가운데 대상 판정 행·출처 없음 행, 대상 행의 골든 케이스를 모은다. */
export async function areaRows(areas: readonly JudgmentArea[]) {
  const { JUDGMENT_AUDIT } = await loadNarrate();
  const { TARGET_SYSTEMS, IN_SCOPE_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
  const { readJudgmentGolden } = await import("@/test-support/judgment-golden");
  const rows: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT.filter(
    (row) => IN_SCOPE_SYSTEMS.includes(row.system) && (areas as readonly string[]).includes(row.area),
  );
  const targetRows = rows.filter((row) => TARGET_SYSTEMS.includes(row.system));
  const noneRows = rows.filter((row) => row.source?.kind === "none");
  const verifiableRows = rows.filter((row) => row.verdict === "match" || row.verdict === "mismatch");
  const targetSet = new Set(targetRows.map((row) => row.system));
  const golden = (await readJudgmentGolden()).filter((c) => targetSet.has(c.system));
  return { rows, targetRows, noneRows, verifiableRows, golden };
}

/** 테스트 계획 TC-002 「동작」·「관측 결과」 를 영역 행에 대해 돈다. */
export async function areaProblems(areas: readonly JudgmentArea[], label: string): Promise<string[]> {
  const { JUDGMENT_AUDIT, oppositeSentences } = await loadNarrate();
  const { DEPENDENT_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
  const { judgmentValueOf, sentencesForValue } = await import("@/test-support/judgment-golden");
  const { findOppositeSentences } = await import("@/test-support/opposite-sentence-scan");
  const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");
  const { baseJudgmentValue, baseRuleSourceText, baseSentencesForValue, ruleSourceText } = await import("@/test-support/judgment-base");
  const { rows, targetRows, noneRows, golden } = await areaRows(areas);
  const systems = new Set(rows.map((row) => row.system));
  const problems: string[] = [];

  if (targetRows.length === 0) console.log(`no target ${label} judgment`);

  // 골든 케이스마다 판정 값이 골든과 같다.
  for (const c of golden) {
    for (const locale of LOCALES) {
      const actual = await judgmentValueOf(c.system, c.input, locale, R0());
      if (actual !== c.expectedValue) problems.push(`${c.id} ${locale}: 판정 값 ${String(actual)} 기대 ${c.expectedValue}`);
    }
  }

  // 대상 행의 값마다 문장 데이터가 반대 문장의 옛 글을 담지 않는다.
  for (const row of targetRows) {
    for (const value of row.values) {
      for (const locale of LOCALES) {
        const texts = sentencesForValue(row.system, value.value, locale);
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
  const firstOpposite = oppositeSentences(JUDGMENT_AUDIT)[0];
  if (firstOpposite === undefined) {
    console.log(`${label}: no opposite sentence`);
  } else {
    const dir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-i2-scan-"));
    try {
      mkdirSync(join(dir, "packages", "narrate"), { recursive: true });
      writeFileSync(join(dir, "packages", "narrate", "probe.ts"), `export const probe = ${JSON.stringify(firstOpposite.sentence.before)};\n`);
      const probeHits = await findOppositeSentences(dir);
      if (probeHits.length !== 1) problems.push(`임시 디렉터리 스캔 ${probeHits.length}건(기대 1건)`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  // 출처 없음 행은 바꾸기 전 규칙대로다.
  for (const row of noneRows) {
    const dependent = DEPENDENT_SYSTEMS.includes(row.system);
    for (const value of row.values) {
      for (const locale of LOCALES) {
        const now = sentencesForValue(row.system, value.value, locale);
        const before = await baseSentencesForValue(row.system, value.value, locale);
        if (JSON.stringify(now) !== JSON.stringify(before)) problems.push(`${row.system} ${value.value} ${locale}: 문장이 바꾸기 전 문장표와 다르다`);
      }
    }
    if (dependent) {
      if (row.codeRule === null) {
        problems.push(`${row.system}: codeRule 이 null`);
      } else {
        const nowRule = await ruleSourceText(row.codeRule);
        const baseRule = await baseRuleSourceText(row.system);
        if (nowRule !== baseRule) problems.push(`${row.system}: 규칙 원문이 바꾸기 전 규칙 원문 기준과 다르다`);
      }
    }
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      for (const locale of LOCALES) {
        const base = await baseJudgmentValue(row.system, id, locale);
        if (base === null) {
          problems.push(`${row.system} ${id} ${locale}: baseJudgmentValue 가 null`);
          continue;
        }
        if (dependent) {
          let inputsSame = true;
          for (const from of row.inputsFrom) {
            if ((await judgmentValueOf(from, input, locale, R0())) !== (await baseJudgmentValue(from, id, locale))) inputsSame = false;
          }
          if (!inputsSame) continue;
        }
        const actual = await judgmentValueOf(row.system, input, locale, R0());
        if (actual !== base) problems.push(`${row.system} ${id} ${locale}: 판정 값 ${String(actual)} 바꾸기 전 ${base}`);
      }
    }
  }

  return problems;
}

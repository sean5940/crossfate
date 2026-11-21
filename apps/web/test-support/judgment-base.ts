// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 이 증분 epic root 커밋(바꾸기 전 커밋)의 판정 코드에서 뽑은 기준 파일을 읽게 돕는다(ADR-0040 2.5·6절).
// `dump-judgment-base` 스크립트가 Node 로 직접 읽으므로 타입만 가져올 때는 `import type` 으로 적는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { CodeRuleRef, Locale as AppLocale, NarrateLocale } from "@crossfate/narrate";
import ts from "typescript";

import type { RegressionSnapshot } from "./judgment-regression";

/** 이 증분 epic root 커밋(1증분 기둥 수정이 들어간 main). 기준 파일 넷의 `baseCommit` 이 이 값이다. */
export const JUDGMENT_BASE_COMMIT: string = "80fa60607fa6aa78bce6471148ce53bc44e4c267";

/**
 * 회귀 기준 경로(저장소 뿌리 기준). `judgment-regression.ts` 가 이 상수를 다시 내보낸다.
 * `judgment-regression.ts` 가 이 파일을 import 하므로 이 파일은 그 파일을 타입으로만 가져와 서로 맞물리지 않게 한다.
 */
export const REGRESSION_BASE_PATH: string = "apps/web/test-support/__fixtures__/judgment-regression-base.json";

/** 문장표 기준 경로(저장소 뿌리 기준). */
export const SENTENCE_TABLE_BASE_PATH: string = "apps/web/test-support/__fixtures__/sentence-table-base.json";

/** 규칙 원문 기준 경로(저장소 뿌리 기준). */
export const RULE_SOURCE_BASE_PATH: string = "apps/web/test-support/__fixtures__/judgment-rule-source-base.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 문장표 기준 파일 꼴. `sentences[행 열쇠][판정 값][로캘]` 이 slot 순 문장이다. */
export interface SentenceTableBase {
  baseCommit: string;
  referenceTime: string;
  sentences: Record<string, Record<string, Record<NarrateLocale, string[]>>>;
}

/** 규칙 원문 기준 파일 꼴. */
export interface RuleSourceBase {
  baseCommit: string;
  referenceTime: string;
  rules: Record<string, { file: string; symbols: string[]; text: string }>;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(REPO_ROOT, path), "utf8")) as T;
}

/** 바꾸기 전 문장 데이터가 그 판정 값에 매긴 글 전부를 slot 순으로 낸다. 기준 파일에 없으면 빈 목록이다. */
export function baseSentencesForValue(
  system: string,
  value: string,
  locale: NarrateLocale,
): Promise<readonly string[]> {
  const table = readJson<SentenceTableBase>(SENTENCE_TABLE_BASE_PATH);
  return Promise.resolve(table.sentences[system]?.[value]?.[locale] ?? []);
}

/** 최상위 선언 하나의 이름들. `const a = 1, b = 2` 는 둘을 낸다. */
function declaredNames(statement: ts.Statement): string[] {
  if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) {
    return statement.name === undefined ? [] : [statement.name.text];
  }
  if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)) {
    return [statement.name.text];
  }
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.flatMap((declaration) =>
      ts.isIdentifier(declaration.name) ? [declaration.name.text] : [],
    );
  }
  return [];
}

/**
 * TypeScript 구문 트리에서 `ref.file` 의 `ref.symbols` 최상위 선언 원문을 이 순서로 이은 글이다.
 * 앞의 주석은 빼고 선언 자체(`export` 와 본문 포함)만 담는다. 선언을 찾지 못하면 던진다.
 */
export async function ruleSourceText(ref: CodeRuleRef): Promise<string> {
  const source = ts.createSourceFile(
    ref.file,
    readFileSync(resolve(REPO_ROOT, ref.file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const texts = ref.symbols.map((symbol) => {
    const found = source.statements.find((statement) => declaredNames(statement).includes(symbol));
    if (found === undefined) throw new Error(`${ref.file} 에 최상위 선언 ${symbol} 이 없다`);
    return found.getText(source);
  });
  return texts.join("\n\n");
}

/** 규칙 원문 기준 파일에 적힌 그 행의 규칙 원문. 기준 파일에 없는 행이면 던진다. */
export async function baseRuleSourceText(system: string): Promise<string> {
  const rule = readJson<RuleSourceBase>(RULE_SOURCE_BASE_PATH).rules[system];
  if (rule === undefined) throw new Error(`규칙 원문 기준에 ${system} 행이 없다`);
  return rule.text;
}

/**
 * 회귀 기준 파일(바꾸기 전 판)에서 그 입력(`REGRESSION_FIXTURE_INPUTS` 의 id)의 판정 값을 낸다.
 * 입력이 기준 파일에 없거나 그 판정의 문장이 안 나왔으면 null 이다.
 */
export function baseJudgmentValue(system: string, inputId: string, locale: AppLocale): Promise<string | null> {
  const base = readJson<{ snapshots: Record<string, Record<string, RegressionSnapshot>> }>(REGRESSION_BASE_PATH);
  return Promise.resolve(base.snapshots[inputId]?.[locale]?.judgments[system] ?? null);
}

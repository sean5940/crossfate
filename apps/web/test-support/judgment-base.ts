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

/** 이 증분 epic root 커밋(main 머지 커밋 92f6902a). 기준 파일 넷의 `baseCommit` 이 이 값이다(ADR-0063 2.5). */
export const JUDGMENT_BASE_COMMIT: string = "92f6902adac9c825443cafd48a1276a97faa33e2";

/**
 * 판정 코드 경로(저장소 뿌리 기준). `packages/narrate/src/audit/` 는 뺀다(대조표·도움 모듈이라 판정 코드가 아니다).
 * 기준 덤프 가드가 이 경로의 내용이 `JUDGMENT_BASE_COMMIT` 과 같을 때만 기준 파일을 쓴다(ADR-0063 2.5).
 */
export const JUDGMENT_CODE_PATHS: readonly string[] = [
  "packages/engines",
  "packages/axes",
  "packages/match",
  "packages/narrate",
];

/** `JUDGMENT_CODE_PATHS` 가운데 판정 코드가 아니라 빼는 경로. */
export const JUDGMENT_CODE_EXCLUDED_PATHS: readonly string[] = ["packages/narrate/src/audit"];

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

/** 최상위 변수 선언 `name` 의 초기값이 객체 리터럴이면 그 속성 `prop` 의 원문. 없으면 null. */
function propertyText(statement: ts.Statement, name: string, prop: string, source: ts.SourceFile): string | null {
  if (!ts.isVariableStatement(statement)) return null;
  const declaration = statement.declarationList.declarations.find(
    (d) => ts.isIdentifier(d.name) && d.name.text === name,
  );
  const init = declaration?.initializer;
  if (init === undefined || !ts.isObjectLiteralExpression(init)) return null;
  const property = init.properties.find(
    (p) => p.name !== undefined && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === prop,
  );
  return property === undefined ? null : property.getText(source);
}

/** `rootDir` 아래 `ref.file` 에서 심볼 원문을 이은 글. `ruleSourceText` 와 `ruleSourceDiff` 가 함께 쓴다. */
function ruleSourceTextAt(rootDir: string, ref: CodeRuleRef): string {
  const source = ts.createSourceFile(
    ref.file,
    readFileSync(resolve(rootDir, ref.file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const texts = ref.symbols.map((symbol) => {
    const [head, prop] = symbol.split(".");
    if (head === undefined) throw new Error(`${ref.file} 심볼 이름이 비었다`);
    if (prop !== undefined) {
      for (const statement of source.statements) {
        const text = propertyText(statement, head, prop, source);
        if (text !== null) return text;
      }
      throw new Error(`${ref.file} 에 ${head} 의 속성 ${prop} 이 없다`);
    }
    const found = source.statements.find((statement) => declaredNames(statement).includes(head));
    if (found === undefined) throw new Error(`${ref.file} 에 최상위 선언 ${symbol} 이 없다`);
    return found.getText(source);
  });
  return texts.join("\n\n");
}

/**
 * TypeScript 구문 트리에서 `ref.file` 의 `ref.symbols` 원문을 이 순서로 이은 글이다.
 * 심볼이 최상위 선언 이름이면 앞의 주석을 뺀 선언 자체(`export` 와 본문 포함)를 담는다.
 * `<최상위 const>.<속성>`(예: `SAJU_RULES.B2`)이면 그 객체 리터럴 속성 원문(`B2: (r) => ...`)을 담는다.
 * 찾지 못하면 던진다.
 */
export async function ruleSourceText(ref: CodeRuleRef): Promise<string> {
  return ruleSourceTextAt(REPO_ROOT, ref);
}

/** 규칙 원문 기준 파일에 적힌 그 행의 규칙 원문. 기준 파일에 없는 행이면 던진다. */
export async function baseRuleSourceText(system: string): Promise<string> {
  const rule = readJson<RuleSourceBase>(RULE_SOURCE_BASE_PATH).rules[system];
  if (rule === undefined) throw new Error(`규칙 원문 기준에 ${system} 행이 없다`);
  return rule.text;
}

/**
 * `rootDir` 저장소 사본에서 범위 안 행마다 규칙 원문을 다시 만들어 기준과 다른 행 열쇠 목록을 낸다(ADR-0063 2.5).
 * 규칙 파일과 기준 파일(`judgment-rule-source-base.json`)은 `rootDir` 아래에서 읽고 대조표는 import 한 `JUDGMENT_AUDIT` 를 쓴다.
 * 기준에 없는 행이나 기준과 `file`·`symbols` 가 다른 행도 다른 행으로 센다.
 */
export async function ruleSourceDiff(rootDir: string): Promise<readonly string[]> {
  const { JUDGMENT_AUDIT } = await import("@crossfate/narrate");
  const base = JSON.parse(readFileSync(resolve(rootDir, RULE_SOURCE_BASE_PATH), "utf8")) as RuleSourceBase;
  const differing: string[] = [];
  for (const row of JUDGMENT_AUDIT) {
    if (row.area === "pillars" || row.codeRule === null) continue;
    const before = base.rules[row.system];
    const sameRef =
      before !== undefined &&
      before.file === row.codeRule.file &&
      before.symbols.join("\n") === row.codeRule.symbols.join("\n");
    let text: string | null;
    try {
      text = ruleSourceTextAt(rootDir, row.codeRule);
    } catch {
      text = null;
    }
    if (!sameRef || text === null || text !== before.text) differing.push(row.system);
  }
  return differing;
}

/**
 * 회귀 기준 파일(바꾸기 전 판)에서 그 입력(`REGRESSION_FIXTURE_INPUTS` 의 id)의 사주 판정 값을 낸다.
 * 사주 판정 값은 언어와 상관없어 한국어 스냅숏의 `sajuJudgments` 를 읽는다. 없으면 null 이다.
 */
export function baseSajuJudgmentValue(system: string, inputId: string): Promise<string | null> {
  const base = readJson<{
    snapshots: Record<string, Record<string, { sajuJudgments?: Record<string, string | null> }>>;
  }>(REGRESSION_BASE_PATH);
  return Promise.resolve(base.snapshots[inputId]?.ko?.sajuJudgments?.[system] ?? null);
}

/**
 * 회귀 기준 파일(바꾸기 전 판)에서 그 입력(`REGRESSION_FIXTURE_INPUTS` 의 id)의 판정 값을 낸다.
 * 입력이 기준 파일에 없거나 그 판정의 문장이 안 나왔으면 null 이다.
 */
export function baseJudgmentValue(system: string, inputId: string, locale: AppLocale): Promise<string | null> {
  const base = readJson<{ snapshots: Record<string, Record<string, RegressionSnapshot>> }>(REGRESSION_BASE_PATH);
  return Promise.resolve(base.snapshots[inputId]?.[locale]?.judgments[system] ?? null);
}

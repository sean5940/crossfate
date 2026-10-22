/**
 * 약관 판(KR.ko)의 문구 파일 둘과 `KR.ko.json` 을 읽어 판정하는 도구다 (테스트 계획 context/TASK-0b.md, ADR-0003 6절).
 * 새 절과 고친 문장의 값은 `open-step-terms.json`·`open-step-legal.json` 에 있고 `KR.ko.json` 은 이번 에픽에서 고치지 않는다.
 *
 * 세 파일 경로는 이 모듈 한 곳에만 둔다. 파일은 모듈을 불러올 때가 아니라 `expect*` 함수 안에서만 읽는다.
 * 페이지 모듈은 가져오지 않아서 문구 상수 모듈만 쓰는 TC 도 이 파일을 불러도 된다.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect } from "vitest";

import { OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO, OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO } from "@/components/open-step/legal-clause-messages";
import { OPEN_STEP_TERMS_MESSAGES_KO } from "@/components/open-step/terms-messages";

import { UXDR_0002 } from "../../../../integration_test/acceptance/open-to-unlock/support/ux-registry";
import { CONFIRMED_REFUND_WITHDRAWAL_LIMIT, confirmedClauseMessages } from "./legal-sentences";

// jsdom 환경에서는 vite 가 `new URL(상대경로, import.meta.url)` 을 http 주소로 바꾸므로 파일 경로로 먼저 바꿔 푼다
const LEGAL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/i18n/legal");
const TERMS_FILE = resolve(LEGAL_DIR, "open-step-terms.json");
const LEGAL_FILE = resolve(LEGAL_DIR, "open-step-legal.json");
const KR_KO_FILE = resolve(LEGAL_DIR, "KR.ko.json");

const TERMS_KEYS = ["clauseOpenStart", "clauseRefundWindow", "clauseTocPreview", "heading"];
const LEGAL_KEYS = [
  "refundClauseOpenTiming",
  "refundClauseWithdrawalLimit",
  "refundWindowPhrase",
  "termsClauseContentKind",
  "termsClauseWithdrawalLimit",
];
const FORBIDDEN_KR_KO_KEYS = ["openStepTerms", "openStepLegal"];

export function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** 문자열이면 자기 자신을 내고 배열이나 객체면 값마다 이어서 모은다. */
export function collectStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(collectStrings);
  return [];
}

/** 배열과 객체 안쪽을 모두 돌며 `names` 에 든 키의 경로를 모은다. */
export function findKeysDeep(value: unknown, names: readonly string[], path = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => findKeysDeep(item, names, `${path}[${index}]`));
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => [
    ...(names.includes(key) ? [`${path}.${key}`] : []),
    ...findKeysDeep(child, names, `${path}.${key}`),
  ]);
}

function expectFlatObjectFile(file: string, keys: readonly string[], expected: object): void {
  const name = file.slice(file.lastIndexOf("/") + 1);
  const value = readJson(file);
  const isObject = typeof value === "object" && value !== null && !Array.isArray(value);
  expect(isObject, `${name} 의 맨 위는 배열이 아닌 객체다`).toBe(true);
  expect(Object.keys(value as object).sort(), `${name} 의 맨 위 키`).toEqual([...keys]);
  expect(value, `${name} 의 값은 메시지 상수와 같다`).toStrictEqual(expected);
}

/** 환불 정책에 더하는 약관 절 파일의 꼴과 값을 견준다. */
export function expectTermsFile(): void {
  expectFlatObjectFile(TERMS_FILE, TERMS_KEYS, OPEN_STEP_TERMS_MESSAGES_KO);
}

/** 고친 조항 문장 파일의 꼴과 값을 견준다. */
export function expectLegalFile(): void {
  expectFlatObjectFile(LEGAL_FILE, LEGAL_KEYS, OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO);
}

/** `KR.ko.json` 에 들어가면 안 되는 새 문구 일곱이다. 글자는 brief.md 5.7·5.9 와 같다. */
function krKoSentences(): ReadonlyArray<readonly [string, string]> {
  const confirmed = confirmedClauseMessages();
  return [
    ["refundClauseOpenTiming", confirmed.refundClauseOpenTiming],
    ["refundClauseWithdrawalLimit", confirmed.refundClauseWithdrawalLimit],
    ["termsClauseContentKind", confirmed.termsClauseContentKind],
    ["termsClauseWithdrawalLimit", confirmed.termsClauseWithdrawalLimit],
    ["termsClauseOpenStart", UXDR_0002.termsClauseOpenStart],
    ["termsClauseRefundWindow", UXDR_0002.termsClauseRefundWindow],
    ["termsClauseTocPreview", UXDR_0002.termsClauseTocPreview],
  ];
}

/** `KR.ko.json` 이 지켜야 할 세 가지를 어긴 항목을 돌려준다. 빈 배열이 통과다. */
export function krKoFailures(parsed: unknown): string[] {
  const failures: string[] = [];
  if (!Array.isArray(parsed)) failures.push("맨 위가 배열이 아니다");
  const strings = collectStrings(parsed);
  for (const [label, sentence] of krKoSentences()) {
    const index = strings.findIndex((text) => text.includes(sentence));
    if (index !== -1) failures.push(`${label} 문장이 문자열 ${index} 번째에 들어 있다`);
  }
  for (const path of findKeysDeep(parsed, FORBIDDEN_KR_KO_KEYS)) failures.push(`새 키 ${path} 가 있다`);
  return failures;
}

/**
 * 판정이 거짓으로 통과하지 않는지 대조군으로 먼저 본다.
 * 실제 KR.ko.json 의 문자열 수와 옛 문장 한 건 포함 수, 손으로 짠 조각 넷의 판정 결과를 표로 출력한다.
 */
export function expectKrKoControls(): void {
  const strings = collectStrings(readJson(KR_KO_FILE));
  const retired = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0] as string;
  const retiredCount = strings.filter((text) => text.includes(retired)).length;
  const nested = krKoFailures([{ a: [{ b: CONFIRMED_REFUND_WITHDRAWAL_LIMIT }] }]);
  const keyFound = findKeysDeep({ x: [{ openStepTerms: {} }] }, FORBIDDEN_KR_KO_KEYS);
  const objectTop = krKoFailures({});
  const clean = krKoFailures([{ a: ["가"] }]);

  console.log(
    [
      "KR.ko.json 판정 대조군",
      `| 대조 | 결과 |`,
      `|---|---|`,
      `| KR.ko.json 에서 모은 문자열 수 | ${strings.length} |`,
      `| 그 가운데 옛 문장 [0] 을 담은 문자열 수 | ${retiredCount} |`,
      `| 손으로 짠 중첩 조각의 실패 항목 수 | ${nested.length} |`,
      `| 새 키 찾기가 찾은 경로 수 | ${keyFound.length} |`,
      `| 맨 위가 객체인 조각의 실패 항목 수 | ${objectTop.length} |`,
      `| 깨끗한 조각의 실패 항목 수 | ${clean.length} |`,
    ].join("\n"),
  );

  expect(strings.length, "KR.ko.json 에서 모은 문자열 수").toBeGreaterThan(0);
  expect(retiredCount, "모은 문자열 가운데 옛 문장 [0] 을 담은 것").toBeGreaterThanOrEqual(1);
  expect(nested, "중첩 조각에 새 문장이 있으면 실패 항목이 나온다").not.toEqual([]);
  expect(keyFound, "새 키가 있으면 키 찾기가 경로를 낸다").not.toEqual([]);
  expect(objectTop, "맨 위가 객체이면 실패 항목이 나온다").not.toEqual([]);
  expect(clean, "깨끗한 조각은 통과한다").toEqual([]);
}

/** 실제 `KR.ko.json` 에 새 문구와 새 키가 없고 맨 위가 배열인지 견준다. */
export function expectKrKoUntouched(): void {
  expect(krKoFailures(readJson(KR_KO_FILE)), "KR.ko.json 의 실패 항목").toEqual([]);
}

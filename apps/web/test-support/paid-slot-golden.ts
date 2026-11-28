// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 유료 안내 자리 골든(ADR-0054 2.5)을 읽고 견준다.
// 골든은 기준 커밋 B 에서 렌더한 `01.paid_slot` 요소의 안쪽 마크업이다. 뽑는 명령은 `corepack pnpm --filter @crossfate/web paid-slot:golden --source-commit <B>` 다.
// 파일 첫 줄은 `<!-- sourceCommit: <40자 sha> state: <상태> locale: <로캘> resultId: <결과 id> -->` 주석이고 둘째 줄부터 마크업이다.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { AppLocale } from "../i18n/config";

export type PaidSlotGoldenState = "guide_card" | "pre_open" | "opened";

export interface PaidSlotGolden {
  sourceCommit: string;
  state: PaidSlotGoldenState;
  locale: AppLocale;
  markup: string;
}

/**
 * 골든 파일이 놓이는 폴더(이 파일 기준)다. 덤프 스크립트도 이 값을 읽는다.
 * jsdom 환경의 전역 `URL` 은 Node 의 것과 달라 `new URL(…, import.meta.url)` 대신 문자열 경로로 잇는다.
 */
export const PAID_SLOT_GOLDEN_DIR: string = join(dirname(fileURLToPath(import.meta.url)), "__fixtures__", "paid-slot-golden");

const PAID_SLOT_KEY = "ux.result_expectation_gap.01.paid_slot";
const HEAD_PATTERN = /^<!--.*\bsourceCommit: ([0-9a-f]{40})\b.*-->$/;

/** 골든 파일 이름이다. */
export function paidSlotGoldenFileName(state: PaidSlotGoldenState, locale: AppLocale): string {
  return `${state}.${locale}.html`;
}

/** 골든 파일 글을 첫 줄 주석과 마크업으로 나눈다. 첫 줄에 sourceCommit 이 없으면 던진다. */
export function parsePaidSlotGolden(text: string, state: PaidSlotGoldenState, locale: AppLocale): PaidSlotGolden {
  const newline = text.indexOf("\n");
  const head = newline < 0 ? text : text.slice(0, newline);
  const sourceCommit = HEAD_PATTERN.exec(head)?.[1];
  if (sourceCommit === undefined) throw new Error(`골든 첫 줄에 sourceCommit 이 없다: ${state}.${locale}`);
  const markup = newline < 0 ? "" : text.slice(newline + 1).replace(/\n$/, "");
  return { sourceCommit, state, locale, markup };
}

/** `__fixtures__/paid-slot-golden/<state>.<locale>.html` 을 읽는다. 파일이 없으면 던진다. */
export function readPaidSlotGolden(state: PaidSlotGoldenState, locale: AppLocale): PaidSlotGolden {
  const text = readFileSync(join(PAID_SLOT_GOLDEN_DIR, paidSlotGoldenFileName(state, locale)), "utf8");
  return parsePaidSlotGolden(text, state, locale);
}

/** root 안 유료 안내 자리 요소(`01.paid_slot`)의 안쪽 마크업이다. 자리가 없거나 둘 이상이면 던진다. */
export function paidSlotInnerMarkup(root: ParentNode): string {
  const slots = root.querySelectorAll(`[data-ux-key="${PAID_SLOT_KEY}"]`);
  const slot = slots[0];
  if (slots.length !== 1 || slot === undefined) throw new Error(`paid_slot 요소가 하나가 아니다: ${slots.length}개`);
  return slot.innerHTML;
}

const START_TAG = /<([A-Za-z][^\s/>]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
const ATTRIBUTE = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** 여는 태그의 속성을 이름 순으로 늘어놓는다. 값은 큰따옴표로 감싸고 글자는 바꾸지 않는다. 값 없는 속성은 이름만 둔다. */
function sortAttributes(attributes: string): string {
  const pairs: { name: string; text: string }[] = [];
  for (const match of attributes.matchAll(ATTRIBUTE)) {
    const name = match[1] ?? "";
    const value = match[2] ?? match[3] ?? match[4];
    pairs.push({ name, text: value === undefined ? name : `${name}="${value}"` });
  }
  pairs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return pairs.map((pair) => ` ${pair.text}`).join("");
}

/**
 * 속성 이름 순 정렬과 태그 사이 공백 접기만 한다. 글자·요소·Key 는 그대로라 하나라도 다르면 결과가 다르다.
 * 태그 사이 공백은 `>` 와 `<` 사이에 공백 문자만 있을 때 지운다. 마크업 앞뒤 공백도 지운다.
 */
export function normalizePaidSlotMarkup(markup: string): string {
  return markup
    .replace(START_TAG, (_whole, name: string, attributes: string, selfClosing: string) => `<${name}${sortAttributes(attributes)}${selfClosing}>`)
    .replace(/>\s+</g, "><")
    .trim();
}

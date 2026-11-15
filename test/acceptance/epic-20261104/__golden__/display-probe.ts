/**
 * 화면에 보인 표시(오류·상태 안내) 요소를 서술한다. 골든 추출과 골든 비교 시험이 같은 코드로 서술해야 값이 같은 기준으로 견주어진다.
 *
 * 서술 칸
 * - own_key: 표시 요소 자신의 `data-ux-key`. 없으면 null.
 * - after_key: own_key 가 없을 때만 채운다. 문서 순서로 바로 앞에 있는 Key 요소의 값(표시 요소를 품은 조상은 뺀다).
 * - role·aria_live: 속성 값 그대로. 없으면 null.
 * - message_key: 표시 글과 같은 글을 가진 문구 사전 키 가운데 첫 키. 사전에 없는 글이면 null.
 * - alt_keys: 같은 글을 가진 나머지 키(사전 순서).
 *
 * 문구 사전은 `getMessages(locale).ui`(키 앞에 `ui.`)와 `apps/web/i18n/*.json` 의 해당 언어 가지(키 앞에 파일 이름)다.
 * 이 에픽이 더하는 `epic-20261104-*.json` 은 뺀다. 새 키가 같은 글을 갖고 있어도 바꾸기 전 판의 키로 찾아야 하기 때문이다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { getMessages } from "@/i18n/messages";

export interface DisplayDescription {
  own_key: string | null;
  after_key: string | null;
  role: string | null;
  aria_live: string | null;
  message_key: string | null;
  alt_keys: string[];
}

type DictLocale = "ko" | "en";

const I18N_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/i18n");
const EPIC_JSON = /^epic-20261104-.*\.json$/;

export function foldText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function collectStrings(value: unknown, path: string, out: [string, string][]): void {
  if (typeof value === "string") {
    out.push([path, foldText(value)]);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((child, index) => collectStrings(child, `${path}.${index}`, out));
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) collectStrings(child, `${path}.${key}`, out);
  }
}

const entriesCache = new Map<DictLocale, [string, string][]>();

/** 키와 글의 짝을 사전 순서로 낸다. ui 트리가 먼저이고 JSON 파일은 이름순이다. */
function dictionaryEntries(locale: DictLocale): [string, string][] {
  const cached = entriesCache.get(locale);
  if (cached !== undefined) return cached;
  const entries: [string, string][] = [];
  collectStrings(getMessages(locale).ui, "ui", entries);
  const files = readdirSync(I18N_DIR)
    .filter((file) => file.endsWith(".json") && !EPIC_JSON.test(file))
    .sort();
  for (const file of files) {
    const json = JSON.parse(readFileSync(join(I18N_DIR, file), "utf8")) as Record<string, unknown>;
    const branch = json[locale];
    if (branch !== undefined) collectStrings(branch, file.replace(/\.json$/, ""), entries);
  }
  entriesCache.set(locale, entries);
  return entries;
}

/** 글과 같은 글을 가진 사전 키를 사전 순서로 모두 낸다. 글은 공백을 접어 견준다. */
export function messageKeysFor(text: string, locale: DictLocale = "ko"): string[] {
  const folded = foldText(text);
  if (folded === "") return [];
  return dictionaryEntries(locale)
    .filter(([, value]) => value === folded)
    .map(([key]) => key);
}

// node 환경에서는 전역 Node 가 없어 DOM 표준 비트 값을 직접 쓴다.
const DOCUMENT_POSITION_FOLLOWING = 4;
const DOCUMENT_POSITION_CONTAINED_BY = 16;

/** 문서 순서로 `el` 바로 앞에 있는 Key 요소의 값이다. `el` 을 품은 조상은 뺀다. 없으면 null. */
function keyBefore(el: Element): string | null {
  let found: string | null = null;
  for (const candidate of Array.from(el.ownerDocument.querySelectorAll("[data-ux-key]"))) {
    if (candidate === el) continue;
    const position = candidate.compareDocumentPosition(el);
    const elFollowsCandidate = (position & DOCUMENT_POSITION_FOLLOWING) !== 0;
    const elInsideCandidate = (position & DOCUMENT_POSITION_CONTAINED_BY) !== 0;
    if (elFollowsCandidate && !elInsideCandidate) found = candidate.getAttribute("data-ux-key");
  }
  return found;
}

/** 표시 요소 하나를 서술한다. `el` 은 문서에 붙어 있어야 한다. */
export function describeDisplay(el: Element, locale: DictLocale = "ko"): DisplayDescription {
  const ownKey = el.getAttribute("data-ux-key");
  const [first, ...rest] = messageKeysFor(el.textContent ?? "", locale);
  return {
    own_key: ownKey,
    after_key: ownKey === null ? keyBefore(el) : null,
    role: el.getAttribute("role"),
    aria_live: el.getAttribute("aria-live"),
    message_key: first ?? null,
    alt_keys: rest,
  };
}

/** `role` 이 alert·status 이거나 `aria-live` 가 붙은 요소를 문서 순서로 낸다. 숨은 요소(`hidden`)는 뺀다. */
export function findDisplayElements(root: ParentNode): Element[] {
  return Array.from(root.querySelectorAll('[role="alert"],[role="status"],[aria-live]')).filter((el) => el.closest("[hidden]") === null);
}

/**
 * 친 이름을 한글로 읽는다. 다른 글자를 한글로 옮기는 자료는 그 언어 화면이 열린 뒤에만 받는다.
 * 옮기는 일은 모두 브라우저 안에서 하고 이름을 바깥으로 보내지 않는다.
 */
import type { HangulBy } from "@crossfate/engines/hangul-name/en";
import { readsBodyPart, readsRude } from "@crossfate/engines/hangul-name/rude";
import { isSyllable, readHangulName, type NameFault } from "@crossfate/engines/name-match";

import type { NameMatchLocale } from "@/i18n/name-match-locales";

interface Guess {
  options: readonly string[];
  /** `options` 와 차례가 같다. 소리대로 지었는지(`sound`), 한국 이름으로 읽었는지(`korean`), 한자를 한국 한자음으로 읽었는지(`hanja`), 목록이나 표에서 찾았는지(`list`)다. */
  by: readonly HangulBy[];
}

export type ToHangul = (typed: string) => Guess | null;

export const HANGUL_LOADERS: Readonly<Record<NameMatchLocale, (() => Promise<ToHangul>) | null>> = {
  ko: null,
  en: () => import("@crossfate/engines/hangul-name/en").then(({ hangulOfEnglish }) => hangulOfEnglish),
  ja: () => import("@crossfate/engines/hangul-name/ja").then(({ readKana }) => readKana),
  "zh-hant": () => import("@crossfate/engines/hangul-name/zh").then(({ hangulOfChinese }) => hangulOfChinese),
  th: () => import("@crossfate/engines/hangul-name/th").then(({ hangulOfThai }) => hangulOfThai),
};

/** `rude` 는 한글로 적으면 욕으로 읽히는 이름이다. */
export type GuessFault = NameFault | "rude";

export type NameGuess = ({ ok: true } & Guess) | { ok: false; fault: GuessFault };

/**
 * 한글로 쳤으면 그대로 읽고 아니면 옮긴다. `toHangul` 이 null 이면 한글만 받는다.
 * 옮긴 후보 가운데 욕으로 읽히는 것은 내밀지 않는다. 넣은 사람은 한글을 몰라 그대로 보내게 된다.
 * `locale` 이 번체나 태국어면 다른 언어 화면이 이미 받고 있는 이름 하나를 더 거른다.
 */
export function guessName(typed: string, toHangul: ToHangul | null, locale?: NameMatchLocale): NameGuess {
  const plain = readHangulName(typed);
  if (plain.ok) return readsRude(plain.name, true) ? { ok: false, fault: "rude" } : { ok: true, options: [plain.name], by: ["list"] };
  if (toHangul === null || plain.fault !== "letters" || [...typed.normalize("NFC")].some(isSyllable)) return plain;
  const guess = toHangul(typed);
  if (guess === null) return plain;
  const read = guess.options.map((name, at) => ({ name, by: guess.by[at]! }));
  const countable = read.filter(({ name }) => readHangulName(name).ok);
  if (countable.length === 0) return { ok: false, fault: "long" };
  // 성을 붙여 길어진 이름은 낱말 하나씩 따로 옮겨 본다. `Sarah Boji` 의 뒤 낱말만 옮기면 욕이다.
  // 한자 이름은 성과 이름을 띄지 않으니 끝의 두 글자를 이름으로 보고 따로 옮긴다.
  const words = [...[/\s+/, /[\s・-]+/].flatMap((gap) => typed.trim().split(gap)), ...(/\p{Script=Han}{2}$/u.exec(typed.trim()) ?? [])];
  const rude = words.flatMap((word) => toHangul(word)?.options ?? []).filter((one) => readsRude(one, true));
  const added = locale === "zh-hant" || locale === "th";
  const kept = countable.filter(({ name }) => !readsRude(name) && !(added && readsBodyPart(name)) && !rude.some((one) => name.includes(one)));
  return kept.length === 0 ? { ok: false, fault: "rude" } : { ok: true, options: kept.map(({ name }) => name), by: kept.map(({ by }) => by) };
}

/** 화면에 적는 이름이다. 한글로 쳤으면 한글 그대로다. */
export const shownName = (typed: string, hangul: string): string => (readHangulName(typed).ok ? hangul : typed.trim().replace(/\s+/g, " "));

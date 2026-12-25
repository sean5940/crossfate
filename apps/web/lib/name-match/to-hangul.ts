/**
 * 친 이름을 한글로 읽는다. 다른 글자를 한글로 옮기는 자료는 그 언어 화면이 열린 뒤에만 받는다.
 * 옮기는 일은 모두 브라우저 안에서 하고 이름을 바깥으로 보내지 않는다.
 */
import { isSyllable, readHangulName, type NameFault } from "@crossfate/engines/name-match";

import type { NameMatchLocale } from "@/i18n/name-match-locales";

interface Guess {
  options: readonly string[];
  /** 목록에 없어 소리대로 지은 것이면 참이다. */
  sounded: boolean;
}

export type ToHangul = (typed: string) => Guess | null;

export const HANGUL_LOADERS: Readonly<Record<NameMatchLocale, (() => Promise<ToHangul>) | null>> = {
  ko: null,
  en: () => import("@crossfate/engines/hangul-name/en").then(({ hangulOfEnglish }) => hangulOfEnglish),
  ja: () =>
    import("@crossfate/engines/hangul-name/ja").then(({ hangulOfKana }) => (typed) => {
      const hangul = hangulOfKana(typed);
      return hangul === null ? null : { options: [hangul], sounded: false };
    }),
};

export type NameGuess = ({ ok: true } & Guess) | { ok: false; fault: NameFault };

/** 한글로 쳤으면 그대로 읽고 아니면 옮긴다. `toHangul` 이 null 이면 한글만 받는다. */
export function guessName(typed: string, toHangul: ToHangul | null): NameGuess {
  const plain = readHangulName(typed);
  if (plain.ok) return { ok: true, options: [plain.name], sounded: false };
  if (toHangul === null || plain.fault !== "letters" || [...typed.normalize("NFC")].some(isSyllable)) return plain;
  const guess = toHangul(typed);
  if (guess === null) return plain;
  const options = guess.options.filter((name) => readHangulName(name).ok);
  return options.length === 0 ? { ok: false, fault: "long" } : { ok: true, options, sounded: guess.sounded };
}

/** 화면에 적는 이름이다. 한글로 쳤으면 한글 그대로다. */
export const shownName = (typed: string, hangul: string): string => (readHangulName(typed).ok ? hangul : typed.trim().replace(/\s+/g, " "));

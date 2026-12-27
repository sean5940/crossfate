/** 지방 글귀를 그 언어로 소리 내어 읽는 글이다. */
import { romanize, soundOf, type JibangCell } from "@crossfate/engines/jibang";

import type { JibangReading } from "@/content/jesa/jibang-copy/types";

const WORD_STARTS = /(?=학생|유인|부군|신위)/;
/** 본관과 성은 「유인」 과 「씨신위」 사이에 든다. */
const WITH_CLAN = /^(.+유인).*씨신위$/;

const wordOf = ({ words }: JibangReading, word: string): string => (words === null ? romanize(word) : (words[word] ?? word));

/** `clan` 은 고른 본관을 읽은 소리다. 고르지 않았으면 null 이다. */
export function readAloud(line: readonly JibangCell[], reading: JibangReading, clan: string | null): string {
  if (reading.clan === null) return soundOf(line, reading.gap);
  const sound = soundOf(line, "");
  const [, head] = WITH_CLAN.exec(sound) ?? [];
  if (head === undefined) return sound.split(WORD_STARTS).map((word) => wordOf(reading, word)).join(" ");
  return [...head.split(WORD_STARTS).map((word) => wordOf(reading, word)), clan ?? reading.gap, wordOf(reading, "신위")].join(" ");
}

/** 한 글자의 소리다. 한글을 모르는 판에는 로마자를 붙인다. */
export const readChar = (sound: string, reading: JibangReading): string => (reading.clan !== null && reading.words === null ? `${sound} ${romanize(sound)}` : sound);

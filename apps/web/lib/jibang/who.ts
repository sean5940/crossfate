/** 화면에서 고르는 「어느 분」 이다. 두 분을 함께 쓰는 종이는 왼쪽(남자분)을 먼저 적는다. */
import { hangulLine, hanjaLine, hasHanja, needsClan, type Clan, type HangulKin, type JibangCell, type JibangKin } from "@crossfate/engines/jibang";

export const JIBANG_WHO = {
  father: ["father"],
  mother: ["mother"],
  parents: ["father", "mother"],
  grandfather: ["grandfather"],
  grandmother: ["grandmother"],
  grandparents: ["grandfather", "grandmother"],
  maternal_grandfather: ["maternal_grandfather"],
  maternal_grandmother: ["maternal_grandmother"],
  maternal_grandparents: ["maternal_grandfather", "maternal_grandmother"],
  great_grandfather: ["great_grandfather"],
  great_grandmother: ["great_grandmother"],
  great_grandparents: ["great_grandfather", "great_grandmother"],
  great_great_grandfather: ["great_great_grandfather"],
  great_great_grandmother: ["great_great_grandmother"],
  great_great_grandparents: ["great_great_grandfather", "great_great_grandmother"],
  husband: ["husband"],
  wife: ["wife"],
  brother: ["brother"],
  brother_wife: ["brother_wife"],
} as const satisfies Readonly<Record<string, readonly AnyKin[]>>;

type AnyKin = JibangKin | HangulKin;
export type JibangWho = keyof typeof JIBANG_WHO;

/**
 * 고르는 칸의 줄이다. 그 언어에 이름이 없는 줄은 그리지 않는다.
 * 형과 형수는 한국어에만 이름이 있다. 「older brother」 로 옮기면 누이가 오빠에게도 쓰게 되는데 그 글귀는 근거를 찾지 못했다.
 */
export const WHO_ROWS: readonly (readonly JibangWho[])[] = [
  ["father", "mother", "parents"],
  ["grandfather", "grandmother", "grandparents"],
  ["maternal_grandfather", "maternal_grandmother", "maternal_grandparents"],
  ["great_grandfather", "great_grandmother", "great_grandparents"],
  ["great_great_grandfather", "great_great_grandmother", "great_great_grandparents"],
  ["husband", "wife"],
  ["brother", "brother_wife"],
];

export type Script = "hangul" | "hanja";
export type JibangLines = readonly (readonly JibangCell[])[];

const kinsOf = (who: JibangWho): readonly AnyKin[] => JIBANG_WHO[who];

/** 한자 글귀를 두지 않은 분의 한자 종이는 null 이다. */
export function linesOf(who: JibangWho, script: Script, clan: Clan | null): JibangLines | null {
  const kins = kinsOf(who);
  if (script === "hangul") return kins.map(hangulLine);
  return kins.every(hasHanja) ? kins.map((kin) => hanjaLine(kin, clan)) : null;
}

/** 본관과 성을 묻는 분이다. 남자분의 글귀에는 들어가지 않아 묻지 않는다. */
export const clanKin = (who: JibangWho): JibangKin | null => kinsOf(who).filter(hasHanja).find(needsClan) ?? null;

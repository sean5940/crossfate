/**
 * 관계와 본관으로 지방 글귀를 낸다. 넣은 값은 이 함수들 밖으로 나가지 않고 저장도 하지 않는다.
 *
 * 본관을 모르면 글귀를 지어내지 않고 빈자리(`gap`)를 남긴다. 빈자리가 있는 글귀는 인쇄하지 않는다.
 */
import { CLANS, type Clan } from "./clans";
import { HANGUL_ONLY, hasHanja, JIBANG_PHRASES, type HangulKin, type JibangKin } from "./phrases";

export { clansOfSurname, placeMatches, romanize, type AbroadClan } from "./abroad";
export { CLANS, type Clan } from "./clans";
export { HANGUL_ONLY, hasHanja, JIBANG_KINS, JIBANG_PHRASES, needsClan, type HangulKin, type JibangKin, type JibangPhrase } from "./phrases";

/** 종이의 한 칸이다. 빈자리는 본관 두 글자와 성 한 글자의 몫으로 세 칸을 차지한다. */
export type JibangCell = { char: string; sound: string } | { gap: typeof CLAN_GAP };

export const CLAN_GAP = 3;

const cells = (chars: string, sound: string): JibangCell[] => {
  const sounds = [...sound];
  return [...chars].map((char, at) => ({ char, sound: sounds[at] ?? "" }));
};

export function hanjaLine(kin: JibangKin, clan: Clan | null): readonly JibangCell[] {
  const { hanja, sound } = JIBANG_PHRASES[kin];
  const [head, tail] = hanja;
  const [headSound, tailSound] = sound;
  if (tail === undefined || tailSound === undefined) return cells(head, headSound);
  const middle: readonly JibangCell[] = clan === null ? [{ gap: CLAN_GAP }] : cells(clan.seatHanja + clan.surnameHanja, clan.seat + clan.surname);
  return [...cells(head, headSound), ...middle, ...cells(tail, tailSound)];
}

export const hangulPhrase = (kin: JibangKin | HangulKin): string => (hasHanja(kin) ? JIBANG_PHRASES[kin].hangul : HANGUL_ONLY[kin]);

export const hangulLine = (kin: JibangKin | HangulKin): readonly JibangCell[] => cells(hangulPhrase(kin), hangulPhrase(kin));

export const isWhole = (line: readonly JibangCell[]): line is readonly { char: string; sound: string }[] => line.every((cell) => "char" in cell);

/** 읽는 소리다. 빈자리에는 부르는 쪽이 준 말을 넣는다. */
export const soundOf = (line: readonly JibangCell[], gap: string): string => line.map((cell) => ("char" in cell ? cell.sound : gap)).join("");

/** 첫소리가 ㄹ 인 성과 ㄴ·ㅇ 으로 바뀐 성은 같은 성이다. 유씨와 류씨, 임씨와 림씨가 그렇다. */
const FIRST_SOUND: Readonly<Record<string, string>> = { 류: "유", 림: "임", 로: "노", 라: "나", 량: "양", 려: "여", 리: "이" };
const plain = (surname: string): string => FIRST_SOUND[surname] ?? surname;

export type ClanReading =
  /** 아직 다 넣지 않았다. */
  | { status: "typing" }
  | { status: "not_hangul"; field: "seat" | "surname" }
  /** 본관 칸에 「김해김씨」 를 모두 넣었다. */
  | { status: "seat_with_surname" }
  | { status: "unknown" }
  | { status: "found"; clans: readonly Clan[] };

const SYLLABLES = /^[가-힣]+$/;
/** 한글 입력기가 글자를 만드는 도중에는 낱자가 남는다. 잘못 넣은 것으로 보지 않는다. */
const COMPOSING = /[ㄱ-ㅎㅏ-ㅣ]/;

export function readClan(seatInput: string, surnameInput: string): ClanReading {
  const seat = seatInput.normalize("NFC").replace(/\s/g, "");
  const surname = surnameInput.normalize("NFC").replace(/\s/g, "").replace(/(?<=.)씨$/, "");
  if (COMPOSING.test(seat + surname)) return { status: "typing" };
  if (seat !== "" && !SYLLABLES.test(seat)) return { status: "not_hangul", field: "seat" };
  if (surname !== "" && !SYLLABLES.test(surname)) return { status: "not_hangul", field: "surname" };
  if (seat.length > 2 && seat.endsWith("씨")) return { status: "seat_with_surname" };
  if (seat === "" || surname === "") return { status: "typing" };
  const clans = CLANS.filter((clan) => clan.seat === seat && clan.surname === plain(surname));
  // 류씨 집안에는 류로 읽은 소리를 돌려준다.
  return clans.length === 0 ? { status: "unknown" } : { status: "found", clans: clans.map((clan) => ({ ...clan, surname })) };
}

/**
 * 지방에 쓰는 글귀다. 한국일생의례사전과 한국민족문화대백과사전이 함께 적은 조각만 이었다.
 * 두 사전에 없거나 자료마다 글자가 다른 관계(처가, 시가, 손윗누이 등)는 이름조차 두지 않는다. 틀린 글귀가 남의 제사에 오르기 때문이다.
 * 외조부모님도 같은 까닭으로 한자 글귀가 없고 한글 지방만 있다(`HANGUL_ONLY`).
 */
export const JIBANG_KINS = [
  "father",
  "mother",
  "grandfather",
  "grandmother",
  "great_grandfather",
  "great_grandmother",
  "great_great_grandfather",
  "great_great_grandmother",
  "husband",
  "wife",
  "brother",
  "brother_wife",
] as const;

export type JibangKin = (typeof JIBANG_KINS)[number];

export interface JibangPhrase {
  /** 본관과 성의 앞과 뒤다. 본관을 쓰지 않는 분은 뒤가 없다. */
  hanja: readonly [string] | readonly [string, string];
  /** 한자를 한 글자씩 읽은 소리다. 나뉜 자리는 한자와 같다. */
  sound: readonly [string] | readonly [string, string];
  hangul: string;
}

/** 여자분의 글귀는 「본관 성」 뒤가 모두 같다. */
const CLAN_TAIL = ["\u6c0f\u795e\u4f4d", "씨신위"] as const;
const MAN_TAIL = ["\u5b78\u751f\u5e9c\u541b\u795e\u4f4d", "학생부군신위"] as const;
const WOMAN = ["\u5b7a\u4eba", "유인"] as const;

const man = (hanja: string, sound: string, hangul: string): JibangPhrase => ({ hanja: [hanja + MAN_TAIL[0]], sound: [sound + MAN_TAIL[1]], hangul });
const woman = (hanja: string, sound: string, hangul: string): JibangPhrase => ({
  hanja: [hanja + WOMAN[0], CLAN_TAIL[0]],
  sound: [sound + WOMAN[1], CLAN_TAIL[1]],
  hangul,
});

export const JIBANG_PHRASES: Readonly<Record<JibangKin, JibangPhrase>> = {
  father: man("\u986f\u8003", "현고", "아버지신위"),
  mother: woman("\u986f\u59a3", "현비", "어머니신위"),
  grandfather: man("\u986f\u7956\u8003", "현조고", "할아버지신위"),
  grandmother: woman("\u986f\u7956\u59a3", "현조비", "할머니신위"),
  great_grandfather: man("\u986f\u66fe\u7956\u8003", "현증조고", "증조할아버지신위"),
  great_grandmother: woman("\u986f\u66fe\u7956\u59a3", "현증조비", "증조할머니신위"),
  great_great_grandfather: man("\u986f\u9ad8\u7956\u8003", "현고조고", "고조할아버지신위"),
  great_great_grandmother: woman("\u986f\u9ad8\u7956\u59a3", "현고조비", "고조할머니신위"),
  husband: man("\u986f\u8f9f", "현벽", "부군신위"),
  // 아내에게는 높이는 첫 글자(현)를 쓰지 않는다.
  wife: woman("\u4ea1\u5ba4", "망실", "부인신위"),
  brother: man("\u986f\u5144", "현형", "형님신위"),
  brother_wife: woman("\u986f\u5144\u5ac2", "현형수", "형수님신위"),
};

/** 한글 지방만 만드는 관계다. 「할아버지신위」 의 틀을 따랐다. */
export const HANGUL_ONLY = { maternal_grandfather: "외할아버지신위", maternal_grandmother: "외할머니신위" } as const;

export type HangulKin = keyof typeof HANGUL_ONLY;

export const hasHanja = (kin: JibangKin | HangulKin): kin is JibangKin => !(kin in HANGUL_ONLY);

export const needsClan = (kin: JibangKin | HangulKin): boolean => hasHanja(kin) && JIBANG_PHRASES[kin].hanja.length === 2;

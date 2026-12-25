/**
 * 신살 서른둘의 표다. 옛 책 원문과 대조한 자료를 옮겼고 축 점수와 잇지 않는다.
 * 천간 신과 지지 신은 한글이 같아 천간 표와 지지 표를 섞지 않는다.
 */

import { STEMS, type Branch, type Pillar, type Stem } from "../saju/ganzhi";

/** 이름 서른둘의 차례다. 공유 주소의 번호가 이 차례를 쓰므로 앞 열둘의 자리를 바꾸지 않는다. */
export const SINSAL_IDS = [
  "dohwa", "yeokma", "hwagae", "banan", "cheoneul", "taegeuk", "hongyeom", "yangin",
  "hyeonchim", "goegang", "wonjin", "gwimun",
  "geop", "jae", "cheon", "ji", "wol", "mangsin", "jangseong", "yukhae",
  "munchang", "hakdang", "amnok", "geumyeo",
  "baekho", "goran", "chachak", "sibak",
  "gongmang", "cheondeok", "woldeok", "cheolla",
] as const;

export type SinsalId = (typeof SINSAL_IDS)[number];

/** 열두 신살의 차례다. 겁살에서 세기 시작한다. */
export const TWELVE = [
  "geop", "jae", "cheon", "ji", "dohwa", "wol", "mangsin", "jangseong", "banan", "yeokma", "yukhae", "hwagae",
] as const satisfies readonly SinsalId[];

export type TwelveId = (typeof TWELVE)[number];

export type StemTable = Readonly<Record<Stem, readonly Branch[]>>;

/** 갑부터 계까지 차례로 적은 글자를 표로 바꾼다. 빈칸은 그 천간에 볼 글자가 없다는 뜻이다. */
function byStem(row: string): StemTable {
  const cells = row.split(" ");
  return Object.fromEntries(STEMS.map((stem, i) => [stem, cells[i] === "-" ? [] : [...cells[i]!]])) as unknown as StemTable;
}

/** 『신봉통고』 노래는 경을 신과 함께 인·오에 둔다. 나머지 아홉은 같다. */
export const CHEONEUL = byStem("축미 자신 해유 해유 축미 자신 축미 인오 사묘 사묘");
export const CHEONEUL_SONG = byStem("축미 자신 해유 해유 축미 자신 인오 인오 사묘 사묘");

/** 『오행정기』 노래를 글자대로 읽으면 임은 사, 계는 신만 본다. */
export const TAEGEUK = byStem("자오 자오 묘유 묘유 진술축미 진술축미 인해 인해 사신 사신");
export const TAEGEUK_SONG = byStem("자오 자오 묘유 묘유 진술축미 진술축미 인해 인해 사 신");

/** 『삼명통회』 3권은 을·무·임이 다르다. */
export const HONGYEOM = byStem("오 신 인 미 진 진 술 유 자 신");
export const HONGYEOM_SAMMYEONG = byStem("오 오 인 미 자 진 술 유 사 신");

/** 양의 천간만 센다. 음의 천간까지 세는 책은 녹의 다음 글자를 모두 쓴다. */
export const YANGIN = byStem("묘 - 오 - 오 - 유 - 자 -");
export const YANGIN_ALL = byStem("묘 진 오 미 오 미 유 술 자 축");

/** 『성학대성』은 신(천간)만 술로 둔다. */
export const MUNCHANG = byStem("사 오 신 유 신 유 해 자 인 묘");
export const MUNCHANG_SEONGHAK = byStem("사 오 신 유 신 유 해 술 인 묘");

/** 『오행정기』의 정학당은 음과 양을 나누지 않는다. */
export const HAKDANG = byStem("해 오 인 유 인 유 사 자 신 묘");
export const HAKDANG_OHAENG = byStem("해 해 인 인 신 신 사 사 신 신");

export const AMNOK = byStem("해 술 신 미 신 미 사 진 인 축");
export const GEUMYEO = byStem("진 사 미 신 미 신 술 해 축 인");

/** 『오행정기』 암록격은 간지 한 기둥이 통째로 맞아야 한다. 갑부터 계까지 차례다. */
export const AMNOK_PILLARS = "신해 갑술 무신 신미 임신 을미 기사 임진 병인 기축".split(" ");

/** 세로획이 바늘처럼 뻗은 글자다. */
export const HYEONCHIM_STEMS: readonly Stem[] = ["갑", "신"];
export const HYEONCHIM_BRANCHES: readonly Branch[] = ["묘", "오", "신"];

/** 괴강 날이다. 갈래마다 넣는 날이 다르다. */
export const GOEGANG = {
  old: ["경진", "경술", "임진", "무술"],
  modern: ["경진", "경술", "임진", "임술"],
  five: ["경진", "경술", "임진", "임술", "무술"],
  widest: ["경진", "경술", "임진", "임술", "무술", "무진"],
} as const;

/** 두 지지의 짝이다. */
export const WONJIN_PAIRS = ["자미", "축오", "인유", "묘신", "진해", "사술"] as const;
export const GWIMUN_PAIRS = ["자유", "축오", "인미", "묘신", "진해", "사술"] as const;

/** 백호살은 육십갑자를 구궁에 넣을 때 가운데 드는 일곱 간지다. */
export const BAEKHO = ["무진", "정축", "병술", "을미", "갑진", "계축", "임술"] as const;

export const GORAN = {
  main: ["갑인", "을사", "정사", "무신", "신해"],
  sammyeong: ["갑인", "을사", "정사", "무신", "신해", "병오", "무오", "임자"],
  yeonhae: ["갑인", "신해", "병오", "무오", "임자"],
} as const;

export const CHACHAK = ["병자", "정축", "무인", "신묘", "임진", "계사", "병오", "정미", "무신", "신유", "임술", "계해"] as const;

export const SIBAK = ["임신", "경진", "신사", "정해", "기축", "병신", "무술", "갑진", "을사", "계해"] as const;

/** 해의 간지와 날의 간지가 부딪칠 때만 세는 규칙이다. 왼쪽이 해, 오른쪽이 날이다. */
export const SIBAK_BY_YEAR: Readonly<Record<string, string>> = {
  경술: "갑진", 신해: "을사", 임인: "병신", 계사: "정해", 갑진: "무술",
  을미: "기축", 갑술: "경진", 을해: "신사", 병인: "임신", 정사: "계해",
};

/** 해의 천간과 달의 지지를 함께 보는 규칙이다. 정·임 해에는 드는 날이 없다. */
export const SIBAK_BY_MONTH: readonly { years: string; month: Branch; day: string }[] = [
  { years: "갑기", month: "진", day: "무술" },
  { years: "갑기", month: "신", day: "계해" },
  { years: "갑기", month: "해", day: "병신" },
  { years: "갑기", month: "자", day: "정해" },
  { years: "을경", month: "사", day: "임신" },
  { years: "을경", month: "술", day: "을사" },
  { years: "병신", month: "진", day: "신사" },
  { years: "병신", month: "술", day: "경진" },
  { years: "병신", month: "해", day: "갑진" },
  { years: "무계", month: "미", day: "기축" },
];

/** 달의 지지로 찾는 글자다. 인월부터 축월까지 차례이고 `stem` 이 거짓이면 지지에서 찾는다. */
export const CHEONDEOK: Readonly<Record<Branch, { letter: Stem | Branch; stem: boolean }>> = {
  인: { letter: "정", stem: true },
  묘: { letter: "신", stem: false },
  진: { letter: "임", stem: true },
  사: { letter: "신", stem: true },
  오: { letter: "해", stem: false },
  미: { letter: "갑", stem: true },
  신: { letter: "계", stem: true },
  유: { letter: "인", stem: false },
  술: { letter: "병", stem: true },
  해: { letter: "을", stem: true },
  자: { letter: "사", stem: false },
  축: { letter: "경", stem: true },
};

/** 달이 속한 삼합의 양간이다. 신자진 임, 사유축 경, 인오술 병, 해묘미 갑의 차례다. */
export const WOLDEOK: readonly Stem[] = ["임", "경", "병", "갑"];

export const CHEOLLA_PAIRS = ["술해", "진사"] as const;

export const ganjiOf = ({ stem, branch }: Pillar): string => `${stem}${branch}`;

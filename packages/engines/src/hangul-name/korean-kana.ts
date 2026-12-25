/**
 * 가나로 적은 한국 이름을 읽는다. 한글 이름에서 가나 꼴을 만들어 거꾸로 찾는다.
 * 가나는 「ㅓ」 와 「ㅗ」, 「ㄴ」 과 「ㅇ」 을 가르지 못해 한 적기에 여러 이름이 걸린다. 그래서 목록에 있는 이름만 읽는다. 순수 함수다.
 */
import { KOREAN_GIVEN, KOREAN_SURNAMES } from "./korean-given";

const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const TAILS = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];

/** 첫소리마다의 가나 줄이다. 낱말 첫머리에서는 앞의 줄로, 가운데에서는 뒤의 줄로 적을 때가 많다. */
const ROWS: Readonly<Record<string, readonly string[]>> = {
  ㄱ: ["k", "g"], ㄴ: ["n"], ㄷ: ["t", "d"], ㄹ: ["r"], ㅁ: ["m"], ㅂ: ["p", "b"], ㅅ: ["s"], ㅇ: [""], ㅈ: ["c", "j"], ㅊ: ["c"], ㅋ: ["k"], ㅌ: ["t"], ㅍ: ["p"], ㅎ: ["h"],
};

/** 가운뎃소리마다의 가나 홀소리다. 앞의 것을 더 많이 쓴다. */
const COLUMNS: Readonly<Record<string, readonly string[]>> = {
  ㅏ: ["a"], ㅐ: ["e"], ㅑ: ["ya"], ㅓ: ["o"], ㅔ: ["e"], ㅕ: ["yo"], ㅖ: ["ye", "e"], ㅗ: ["o"], ㅘ: ["wa"], ㅙ: ["we"], ㅚ: ["we", "e"], ㅛ: ["yo"],
  ㅜ: ["u"], ㅝ: ["wo"], ㅞ: ["we"], ㅟ: ["wi"], ㅠ: ["yu"], ㅡ: ["u"], ㅢ: ["i", "wi"], ㅣ: ["i"],
};

const FIVE = "aiueo";
const row = (key: string, kana: string): (readonly [string, string])[] => [...kana].map((one, at) => [key + FIVE[at]!, one] as const);

const KANA: Readonly<Record<string, string>> = Object.fromEntries([
  ...row("", "アイウエオ"), ...row("k", "カキクケコ"), ...row("g", "ガギグゲゴ"), ...row("n", "ナニヌネノ"), ...row("r", "ラリルレロ"), ...row("m", "マミムメモ"),
  ...row("p", "パピプペポ"), ...row("b", "バビブベボ"), ...row("s", "サシスセソ"), ...row("h", "ハヒフヘホ"),
  ["ta", "タ"], ["ti", "ティ"], ["tu", "トゥ"], ["te", "テ"], ["to", "ト"], ["da", "ダ"], ["di", "ディ"], ["du", "ドゥ"], ["de", "デ"], ["do", "ド"],
  ["ca", "チャ"], ["ci", "チ"], ["cu", "チュ"], ["ce", "チェ"], ["co", "チョ"], ["ja", "ジャ"], ["ji", "ジ"], ["ju", "ジュ"], ["je", "ジェ"], ["jo", "ジョ"],
  ["ya", "ヤ"], ["yu", "ユ"], ["yo", "ヨ"], ["ye", "イェ"], ["wa", "ワ"], ["wo", "ウォ"], ["we", "ウェ"], ["wi", "ウィ"],
  ["hwa", "ファ"], ["hwi", "フィ"], ["hwe", "フェ"], ["hwo", "フォ"], ["kwa", "クァ"], ["kwo", "クォ"], ["gwa", "グァ"], ["gwo", "グォ"],
]);

/** 첫소리와 가운뎃소리를 가나로 적은 꼴들이다. 「혀」 는 「ヒョ」, 「혜」 는 「ヘ」 와 「ヒェ」 다. */
function openKana(lead: string, vowel: string, head: boolean): string[] {
  const rows = ROWS[lead] ?? [];
  const found: string[] = [];
  for (const column of COLUMNS[vowel] ?? []) for (const key of head ? rows : [...rows].reverse()) {
    const whole = KANA[key + column];
    const small = { ya: "ャ", yu: "ュ", yo: "ョ", ye: "ェ" }[column];
    if (whole !== undefined) found.push(whole);
    else if (small !== undefined && KANA[`${key}i`] !== undefined) found.push((key === "c" || key === "j") && column === "ye" ? KANA[`${key}e`]! : KANA[`${key}i`]! + small);
    else if (column.startsWith("w") && KANA[key + column.slice(1)] !== undefined) found.push(`${KANA[`${key}u`] ?? ""}${KANA[column]!}`);
  }
  return found;
}

const CLOSING: Readonly<Record<string, readonly string[]>> = { "": [""], ㄱ: ["ク", "ッ", "グ"], ㄴ: ["ン"], ㄹ: ["ル"], ㅁ: ["ム", "ン"], ㅂ: ["プ", "ッ"], ㅅ: ["ッ", "ス"], ㅇ: ["ン"], ㅊ: ["ッ"] };
/** 받침이 다음 홀소리로 넘어가 나는 소리다. 「원영」 은 「ウォニョン」, 「준호」 는 「ジュノ」 다. */
const CARRIED: Readonly<Record<string, string>> = { ㄱ: "ㄱ", ㄴ: "ㄴ", ㄹ: "ㄹ", ㅁ: "ㅁ", ㅂ: "ㅂ" };

interface Written {
  kana: string;
  cost: number;
}

/** 한글 이름 하나를 가나로 적은 꼴을 모두 낸다. */
function kanaOf(hangul: string): Written[] {
  const letters = [...hangul].map((one) => {
    const at = one.charCodeAt(0) - 0xac00;
    return { lead: LEADS[Math.floor(at / 588)]!, vowel: VOWELS[Math.floor(at / 28) % 21]!, tail: TAILS[at % 28]! };
  });
  let all: (Written & { tail: string })[] = [{ kana: "", cost: 0, tail: "" }];
  letters.forEach(({ lead, vowel, tail }, at) => {
    all = all.flatMap((before) => {
      const next: (Written & { tail: string })[] = [];
      const add = (from: string, start: string, more: number) => {
        openKana(from, vowel, at === 0).forEach((open, cost) => next.push({ kana: before.kana + start + open, cost: before.cost + cost + more, tail }));
      };
      const carried = CARRIED[before.tail];
      if (carried !== undefined && (lead === "ㅇ" || (lead === "ㅎ" && before.tail !== "ㄱ" && before.tail !== "ㅂ"))) add(carried, "", 0.3);
      (CLOSING[before.tail] ?? []).forEach((closing, cost) => add(lead, closing, cost));
      return next;
    });
  });
  return all.flatMap(({ kana, cost, tail }) => (CLOSING[tail] ?? []).map((closing, more) => ({ kana: kana + closing, cost: cost + more })));
}

type Index = ReadonlyMap<string, readonly string[]>;

function indexOf(names: readonly string[]): Index {
  const found = new Map<string, { hangul: string; score: number }[]>();
  names.forEach((hangul, rank) => {
    const best = new Map<string, number>();
    for (const { kana, cost } of kanaOf(hangul)) best.set(kana, Math.min(best.get(kana) ?? Infinity, cost));
    for (const [kana, cost] of best) found.set(kana, [...(found.get(kana) ?? []), { hangul, score: cost + (rank / names.length) * 3 }]);
  });
  return new Map([...found].map(([kana, list]) => [kana, list.sort((a, b) => a.score - b.score).map(({ hangul }) => hangul)] as const));
}

/** 색인은 처음 물을 때 한 번만 만든다. */
let givens: Index | undefined;
let surnames: Index | undefined;

/** 가나를 한 꼴로 맞춘다. 긴소리표는 한국 이름에서 뜻이 없다. */
const plain = (kana: string): string => kana.replace(/[\u3041-\u3096]/g, (one) => String.fromCharCode(one.charCodeAt(0) + 0x60)).replaceAll("ー", "");

/** 목록에 있는 한국 이름이다. 흔한 것이 먼저다. */
export function givenOfKana(kana: string): readonly string[] {
  givens ??= indexOf([...KOREAN_GIVEN.keys()]);
  return givens.get(plain(kana)) ?? [];
}

export function surnameOfKana(kana: string): readonly string[] {
  surnames ??= indexOf(KOREAN_SURNAMES);
  return surnames.get(plain(kana)) ?? [];
}

/** 한국 이름을 가나로 적을 때만 나오는 묶음이다. 일본 이름에는 드물다. */
const KOREAN_ONLY = /[ァィェォ]|[キギニヒミビピリ]ョ[ンク]|[ジチ]ョン|[ヨソウフムドグ]ン|ヒョ[ナニヌネノ]|ニョ|[ムルプク]$|ミン|ソク|ナム/;

export const looksKoreanKana = (kana: string): boolean => KOREAN_ONLY.test(plain(kana));

/** 화면에 나올 수 있는 한글 글자다. 글꼴 조각을 뽑을 때 쓴다. */
export const KOREAN_SYLLABLES: readonly string[] = [...new Set([...KOREAN_GIVEN.keys(), ...KOREAN_SURNAMES].join(""))];

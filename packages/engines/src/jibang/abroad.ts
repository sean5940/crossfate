/**
 * 한글을 모르는 사람이 로마자나 한자로 성을 넣고 본관을 목록에서 고르게 한다. 본관을 맞혀 넣으라고 하지 않는다.
 *
 * 땅 이름의 로마자는 「국어의 로마자 표기법」(2000년)과, 그 전에 쓰던 매큔-라이샤워 표기에서 부호를 뺀 꼴 두 가지로 낸다.
 * 해외 서류에는 옛 꼴(Kimhae, Chonju)이 많이 남아 있다.
 */
import { CLANS, type Clan } from "./clans";

const FIRST = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const VOWELS = "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split(" ");
const NEW_FIRST = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
/** 지방의 글귀와 본관에 나오는 받침만 둔다. */
const LAST: Readonly<Record<number, string>> = { 0: "", 1: "k", 4: "n", 8: "l", 16: "m", 17: "p", 21: "ng" };
const at = (letter: string): number => FIRST.indexOf(letter);
const [G, N, D, R, M, B, SILENT, J] = [at("ㄱ"), at("ㄴ"), at("ㄷ"), at("ㄹ"), at("ㅁ"), at("ㅂ"), at("ㅇ"), at("ㅈ")];

interface Syllable {
  first: number;
  vowel: string;
  last: string;
}

function syllables(word: string): readonly Syllable[] {
  return [...word].map((char) => {
    const code = char.codePointAt(0)! - 0xac00;
    const last = LAST[code % 28];
    const vowel = VOWELS[Math.floor((code % 588) / 28)];
    if (last === undefined || vowel === undefined) throw new Error(`${word} 의 로마자를 적을 수 없다`);
    return { first: Math.floor(code / 588), vowel, last };
  });
}

/** 받침 뒤에서 첫소리가 바뀐 꼴이다. ㄹ 은 ㄴ·ㄹ 뒤에서 l, 다른 받침 뒤에서 n 이 된다. */
function lead({ first }: Syllable, before: Syllable | undefined): string {
  if (first !== R || before === undefined) return NEW_FIRST[first] ?? "";
  if (before.last === "") return "r";
  return before.last === "n" || before.last === "l" ? "l" : "n";
}

/** 다음 첫소리를 만나 바뀐 받침이다. */
function tail({ last }: Syllable, after: Syllable | undefined): string {
  if (after === undefined) return last;
  if (after.first === SILENT) return { k: "g", l: "r", p: "b" }[last] ?? last;
  if (last === "n" && after.first === R) return "l";
  if (after.first === N || after.first === M || after.first === R) return { k: "ng", p: "m" }[last] ?? last;
  return last;
}

const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/** 「국어의 로마자 표기법」 이다. */
export function romanize(word: string): string {
  const all = syllables(word);
  return all.map((one, i) => lead(one, all[i - 1]) + one.vowel + tail(one, all[i + 1])).join("");
}

const OLD_VOWELS: Readonly<Record<string, string>> = { eo: "o", yeo: "yo", eu: "u" };
const HARD: Readonly<Record<number, string>> = { [G]: "k", [D]: "t", [B]: "p", [J]: "ch" };

/** 매큔-라이샤워에서 부호를 뺀 꼴이다. */
function oldRomanize(word: string): string {
  const all = syllables(word);
  return all
    .map((one, i) => {
      const before = all[i - 1];
      const soft = before !== undefined && before.last !== "k" && before.last !== "p";
      return (soft ? lead(one, before) : (HARD[one.first] ?? lead(one, before))) + (OLD_VOWELS[one.vowel] ?? one.vowel) + tail(one, all[i + 1]);
    })
    .join("");
}

/** 성마다 해외에서 쓰는 철자다. 맨 앞의 것을 화면에 적는다. */
const SURNAME_SPELLINGS: Readonly<Record<string, string>> = {
  강: "Kang Gang",
  고: "Ko Koh Go Goh",
  공: "Kong Gong",
  곽: "Kwak Gwak Kwag Kwack",
  구: "Koo Ku Gu Goo",
  권: "Kwon Gwon Kwun",
  김: "Kim Gim",
  나: "Na Nah Ra Rah La",
  남: "Nam",
  노: "Noh No Roh Ro Rho",
  문: "Moon Mun",
  민: "Min",
  박: "Park Pak Bak Bark Pack",
  방: "Bang Pang",
  배: "Bae Pae Bai Pai Bea",
  백: "Baek Paek Paik Baik Back Beck",
  변: "Byun Byeon Byon Pyun Pyon",
  서: "Seo Suh Sur So Su Seoh",
  성: "Sung Seong Song",
  손: "Son Sohn Shon",
  송: "Song",
  신: "Shin Sin Sheen",
  심: "Shim Sim",
  안: "Ahn An Ann",
  양: "Yang Ryang Liang",
  어: "Eo Uh Auh",
  엄: "Um Eom Uhm Ohm Oum",
  오: "Oh O",
  우: "Woo Wu U Oo",
  원: "Won",
  유: "Yoo Yu You Ryu Ryoo Lyu Liu",
  윤: "Yoon Yun Youn",
  이: "Lee Yi Rhee Ree Ri Li Rhie I Yee",
  임: "Lim Im Yim Rim Leem Rhim",
  장: "Jang Chang",
  전: "Jeon Jun Chun Chon Cheon",
  정: "Jung Chung Jeong Cheong Chong Joung Choung",
  제: "Je Jae Che",
  조: "Cho Jo Joe Joh",
  주: "Joo Ju Chu Choo",
  지: "Ji Chi Jee Gee Chee",
  진: "Jin Chin Jinn",
  차: "Cha",
  채: "Chae Chai",
  천: "Chun Cheon Chon",
  최: "Choi Choe Choy Chey",
  하: "Ha Hah",
  한: "Han Hahn",
  허: "Huh Heo Hur Her Ho",
  홍: "Hong",
  황: "Hwang Whang",
};

const spellingsOf = (surname: string): readonly string[] => (SURNAME_SPELLINGS[surname] ?? "").split(" ");

/** 일본에서 쓰는 글자체를 본관 표의 글자로 바꾼다. 성과 땅 이름에 나오는 글자만 둔다. */
const JAPANESE_FORMS: ReadonlyMap<string, string> = new Map(
  (
    "\u6a29\u6b0a \u88f4\u88f5 \u8fba\u908a \u9089\u908a \u614e\u613c \u53b3\u56b4 \u5449\u5433 \u4fde\u516a \u66f9\u66fa \u9ec4\u9ec3 \u5e83\u5ee3 \u6e08\u6fdf \u970a\u9748 \u7adc\u9f8d \u5fb3\u5fb7 \u6ca2\u6fa4 " +
    "\u793c\u79ae \u664b\u6649 \u771f\u771e \u6e13\u6eaa \u5c1a\u5c19 \u6a2a\u6a6b \u9752\u9751 \u6e05\u6df8 \u5f93\u5f9e \u6e0a\u6df5 \u8c50\u8c4a \u6d44\u6de8 \u5869\u9e7d \u6804\u69ae \u967a\u96aa"
  )
    .split(" ")
    .map((pair) => [pair.charAt(0), pair.charAt(1)]),
);

const korean = (text: string): string => [...text].map((char) => JAPANESE_FORMS.get(char) ?? char).join("");
const clean = (text: string): string => text.normalize("NFKC").replace(/\s/g, "");

export interface AbroadClan extends Clan {
  /** 땅 이름의 로마자다. */
  place: string;
  /** 옛 표기다. 지금 표기와 같으면 null 이다. */
  oldPlace: string | null;
  /** 성의 로마자다. 로마자로 넣었으면 넣은 철자 그대로이고 아니면 해외에서 가장 흔한 철자다. */
  family: string;
}

function abroad(clan: Clan, typed: string | undefined): AbroadClan {
  const [place, old] = [romanize(clan.seat), oldRomanize(clan.seat)].map(capital) as [string, string];
  return { ...clan, place, oldPlace: old === place ? null : old, family: typed === undefined ? (spellingsOf(clan.surname)[0] ?? "") : capital(typed) };
}

const HAN = /^\p{Script=Han}+$/u;

/** 성 하나를 로마자, 한자, 한글로 받아 그 성의 본관을 모두 낸다. 「Gimhae Kim」 처럼 넣으면 성을 골라 읽는다. */
export function clansOfSurname(input: string): readonly AbroadClan[] {
  const text = korean(clean(input)).replace(/(?<=.)[\u6c0f씨]$/, "");
  if (text === "") return [];
  const words = input.normalize("NFKC").toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const spelled = (word: string): readonly Clan[] => CLANS.filter((clan) => spellingsOf(clan.surname).some((spelling) => spelling.toLowerCase() === word));
  const typed = words.find((word) => spelled(word).length > 0);
  if (typed !== undefined) return spelled(typed).map((clan) => abroad(clan, typed));
  const found = CLANS.filter((clan) => (HAN.test(text) ? clan.surnameHanja : clan.surname) === text);
  return found.map((clan) => abroad(clan, undefined));
}

/** 철자가 달라도 소리가 가까우면 같은 글이 된다. Kyungju, Kyongju, Gyeongju 가 그렇다. */
const loose = (roman: string): string =>
  roman
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/oo|ou|eo|eu|u/g, "o")
    .replace(/ae|ai|ay/g, "e")
    .replace(/sh/g, "s")
    .replace(/ch/g, "j")
    .replace(/k/g, "g")
    .replace(/t/g, "d")
    .replace(/p/g, "b")
    .replace(/r/g, "l")
    .replace(/(.)\1+/g, "$1")
    .replace(/ngl/g, "ngn");

/** 넣은 글로 시작하는 본관인지 본다. 목록에서 위로 올릴 때만 쓰고 걸러 내지는 않는다. */
export function placeMatches(clan: AbroadClan, input: string): boolean {
  const text = korean(clean(input));
  if (text === "") return false;
  if (HAN.test(text)) return clan.seatHanja.startsWith(text);
  const roman = loose(text);
  if (roman === "") return clan.seat.startsWith(text);
  return [clan.place, clan.oldPlace ?? clan.place].some((place) => loose(place).startsWith(roman));
}

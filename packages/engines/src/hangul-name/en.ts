/**
 * 로마자로 적은 이름을 한글로 옮긴다. 한국 이름처럼 적혔으면 한국 이름으로 읽고, 목록에 있으면 그 적기를 쓰고,
 * 둘 다 아니면 영어 글자가 흔히 내는 소리로 짓는다. 소리 규칙은 어림이라 후보마다 어떻게 얻었는지(`by`)를 함께 낸다. 순수 함수다.
 */
import { compose, withTail } from "./compose";
import { ENGLISH_NAMES } from "./en-names";
import { KOREAN_SURNAMES } from "./korean-given";
import { byHeart, isPair, looksKorean, onlySurname, readGiven, readPair, readSurname, readSyllable, strongSurname } from "./korean-roman";
import { storyOfRoman } from "./old-story";

/** 후보를 어떻게 얻었는지다. 화면이 고른 후보에 맞는 글을 보인다. */
export type HangulBy =
  /** 목록에 있는 적기다. */
  | "list"
  /** 소리 규칙으로 지었다. */
  | "sound"
  /** 한국 이름이나 한국 성으로 읽었다. */
  | "korean"
  /** 한자를 한국 한자음으로 읽었다. 번체 화면에만 있다. */
  | "hanja";

export interface HangulGuess {
  /** 첫째가 기본이다. 많아야 셋이다. */
  options: readonly string[];
  /** `options` 와 차례가 같다. */
  by: readonly HangulBy[];
}

const MAX_OPTIONS = 3;

type Sound =
  /** 홀소리다. 두 글자가 되는 것도 있다(「ㅔㅣ」). `short` 뒤의 ㅂ·ㅅ·ㄱ 은 받침이 된다. */
  | { kind: "vowel"; vowels: string; short: boolean }
  /** `end` 는 홀소리가 따르지 않을 때의 홀소리다. */
  | { kind: "consonant"; lead: string; tail?: string; soft?: string; end: string; glide?: boolean }
  | { kind: "glide"; glide: "y" | "w" };

const vowel = (vowels: string, short = false): Sound => ({ kind: "vowel", vowels, short });
const consonant = (lead: string, more: Partial<Extract<Sound, { kind: "consonant" }>> = {}): Sound => ({ kind: "consonant", lead, end: "ㅡ", ...more });

const [SH, CH, J] = [consonant("ㅅ", { end: "ㅣ", glide: true }), consonant("ㅊ", { end: "ㅣ" }), consonant("ㅈ", { end: "ㅣ" })];
const [P, T, K] = [consonant("ㅍ", { soft: "ㅂ" }), consonant("ㅌ", { soft: "ㅅ" }), consonant("ㅋ", { soft: "ㄱ" })];
const [M, N, NG] = [consonant("ㅁ", { tail: "ㅁ" }), consonant("ㄴ", { tail: "ㄴ" }), consonant("ㅇ", { tail: "ㅇ" })];
const [L, R, S, Z, F, H] = [consonant("ㄹ", { tail: "ㄹ" }), consonant("ㄹ", { end: "" }), consonant("ㅅ"), consonant("ㅈ"), consonant("ㅍ"), consonant("ㅎ", { end: "" })];
const [B, D, G] = [consonant("ㅂ"), consonant("ㄷ"), consonant("ㄱ")];

const V = "[aeiouy]";
const C = "[bcdfghjklmnpqrstvwxz]";
/** 앞에 홀소리가 이미 나왔다. 뒤쪽의 약한 소리를 가른다. */
const LATER = `${V}.*`;
/** 낱말의 첫 홀소리 자리다. */
const FIRST_VOWEL = `^${C}+`;
/** 짧은 소리가 되는 자리다. 뒤에 닿소리 둘이 오거나 닿소리 하나로 끝난다. */
const CLOSED = `(?=x|${C}(?:${C}|$))`;

/** 앞에서부터 처음 맞는 줄을 쓴다. 긴 글자 묶음이 먼저다. `^` 는 낱말 첫머리다. 셋째 칸은 앞에 와야 하는 글자다. */
const FORMS: readonly (readonly [string, readonly Sound[], string?])[] = [
  // 끝소리
  ["tion$", [SH, vowel("ㅓ"), N]],
  ["son$", [S, vowel("ㅡ"), N], LATER],
  ["xon$", [K, S, vowel("ㅡ"), N], LATER],
  ["den$", [D, vowel("ㅡ"), N], LATER],
  ["(?:en|on)$", [vowel("ㅓ"), N], `${LATER}[bcdfghjklmnpqrstvxz]`],
  ["an$", [vowel("ㅓ"), N], `${LATER}(?:g|m|l|th)`],
  ["que$", [K]],
  ["iell?(?=e?$|a)", [vowel("ㅣ"), vowel("ㅔ", true), L]],
  ["uel$", [vowel("ㅜ"), vowel("ㅔ", true), L]],
  ["eigh$", [vowel("ㅣ")], "l"],
  ["eah?$", [vowel("ㅣㅏ")]],
  ["ye?$", [vowel("ㅏㅣ")], FIRST_VOWEL],
  ["es$", [S], `${LATER}[lm]`],
  ["(?:gh|e)$", [], `${V}|${C}`],
  ["(?:ey|ie|ee|y|i)$", [vowel("ㅣ")], C],
  ["ai$", [vowel("ㅏㅣ")]],
  ["uy$", [vowel("ㅏㅣ")]],
  ["(?:ay|ae)$", [vowel("ㅔㅣ")]],
  ["(?:ah|a)$", [vowel("ㅏ")]],
  ["(?:oh|o|ow)$", [vowel("ㅗ")]],
  ["aire?$", [vowel("ㅔㅓ")]],
  ["ir$", [vowel("ㅣ"), consonant("ㄹ")], LATER],
  ["(?:er|or|ur)$", [vowel("ㅓ")], C],
  // 첫소리
  ["^mc(?=[ckgq])", [M, vowel("ㅐ")]], ["^mc(?=[aeiouyl])", [M, vowel("ㅐ"), consonant("ㅋ")]], ["^mc", [M, vowel("ㅐ", true), K]],
  ["^kn", [N]],
  ["^(?:wr|rh)", [R]],
  ["^x", [Z]],
  ["^wa(?=[lr])", [{ kind: "glide", glide: "w" }, vowel("ㅓ")]],
  ["^wh?", [{ kind: "glide", glide: "w" }]],
  ["^y(?=[aeiou])", [{ kind: "glide", glide: "y" }]],
  // 닿소리 묶음. 뒤에 r 나 l 이 오면 앞 글자의 받침으로 들어가지 않는다.
  ["tch", [CH]], ["sch", [S, K]], ["ch(?=r)", [consonant("ㅋ")]], ["ch", [CH]], ["sh", [SH]], ["ph", [F]], ["th", [S]], ["ck", [K]], ["gh", [G]], ["dg(?=e)", [J]],
  ["ng(?=[^aeiouylr]|$)", [NG]], ["n(?=k|c(?![eiy])|x|g[lr])", [NG]], ["qu", [K, { kind: "glide", glide: "w" }]], ["x", [K, S]], ["wh", [{ kind: "glide", glide: "w" }]],
  ["ss|sc(?=[eiy])", [S]], ["c(?=[eiy])", [S]], ["[ck](?=[rl])", [consonant("ㅋ")]], ["cc|c|kk|k|q", [K]], ["gg", [G]], ["g(?=[eiy])", [J]],
  ["bb|b", [B]], ["dd|d", [D]], ["ff|f", [F]], ["g", [G]], ["h", [H]], ["j", [J]], ["ll|l", [L]],
  ["mm(?=a$)", [M, M]], ["mm|m", [M]], ["nn(?=a$)", [N, N], "a"], ["nn|n", [N]], ["p(?=[rl])", [consonant("ㅍ")]], ["pp|p", [P]],
  ["rr|r", [R]], ["s", [S]], ["t(?=[rl])", [consonant("ㅌ")]], ["tt|t", [T]], ["v", [B]], ["zz|z", [Z]],
  [`w(?=${V})`, [{ kind: "glide", glide: "w" }]], ["w", []],
  // 뒤쪽의 -ine, -ice, -ace 는 약하다.
  ["i(?=ne$|[cs]e$)", [vowel("ㅣ")], LATER], ["a(?=ce$)", [vowel("ㅣ")], LATER],
  // 끝의 소리 없는 e 가 앞 홀소리를 길게 한다.
  [`a(?=${C}es?$)`, [vowel("ㅔㅣ")]], [`[iy](?=${C}es?$)`, [vowel("ㅏㅣ")]], [`o(?=${C}es?$)`, [vowel("ㅗ")]], [`u(?=${C}es?$)`, [vowel("ㅜ")]], [`e(?=${C}es?$)`, [vowel("ㅣ")]],
  ["a(?=[bcdfgklmnpstvz](?:ie|y|ey)$)", [vowel("ㅔㅣ")], FIRST_VOWEL], ["a(?=[bcdfgklpstvz](?:on|en|el|er)$)", [vowel("ㅔㅣ")], FIRST_VOWEL],
  ["y(?=[aeiou])", [vowel("ㅏㅣ")], `^${C}*[rw]`], ["y(?=[bcdfghjklmnpqrstvz][aeiou])", [vowel("ㅏㅣ")], FIRST_VOWEL],
  // 홀소리 묶음
  ["igh", [vowel("ㅏㅣ")]], ["ear(?=l)", [vowel("ㅓ")]], ["eau", [vowel("ㅗ")]], ["eu", [vowel("ㅠ")]], ["aa", [vowel("ㅏ")]], ["oa(?=h|n)", [vowel("ㅗㅏ")]],
  ["ay(?=[aeiou])", [vowel("ㅏ"), { kind: "glide", glide: "y" }]], ["iy(?=[aeiou])", [vowel("ㅣ"), { kind: "glide", glide: "y" }]], ["ow(?=[aeiou])", [vowel("ㅗ"), { kind: "glide", glide: "w" }]],
  ["ee|ea|ie(?=.)", [vowel("ㅣ")]], ["ai|ay|ei|ey", [vowel("ㅔㅣ")]], ["oo|ou(?=[^sn])|ui|ue", [vowel("ㅜ")]], ["ou|ow", [vowel("ㅏㅜ")]],
  ["oa|au|aw", [vowel("ㅗ")]], ["oi|oy", [vowel("ㅗㅣ")]], ["ew", [vowel("ㅠ")]], ["eo", [vowel("ㅣㅗ")]], ["ia", [vowel("ㅣㅏ")]], ["io", [vowel("ㅣㅗ")]],
  ["a(?=rr)", [vowel("ㅐ")]], ["e(?=rr)", [vowel("ㅔ")]], ["o(?=rr)", [vowel("ㅗ")]],
  [`ar(?=${C}|$)`, [vowel("ㅏ")]], [`or(?=${C}|$)`, [vowel("ㅗ")]], [`(?:er|ir|ur|yr)(?=${C}|$)`, [vowel("ㅓ")]],
  [`a(?=${C}$)`, [vowel("ㅏ", true)], LATER], ["a(?=nna$|sha|ssa|[bdfgkpt][lr])", [vowel("ㅏ")]],
  [`a${CLOSED}`, [vowel("ㅐ", true)]], [`e${CLOSED}`, [vowel("ㅔ", true)]], [`[iy]${CLOSED}`, [vowel("ㅣ", true)]], [`o${CLOSED}`, [vowel("ㅗ", true)]], [`u${CLOSED}`, [vowel("ㅓ", true)]],
  ["y(?=[aeiou])", [{ kind: "glide", glide: "y" }]],
  ["a", [vowel("ㅏ")]], ["e", [vowel("ㅔ")]], ["[iy]", [vowel("ㅣ")]], ["o", [vowel("ㅗ")]], ["u", [vowel("ㅜ")]],
];

const RULES = FORMS.map(([form, sounds, before]) => ({
  form: new RegExp(form.startsWith("^") ? form : `(?:${form})`, "y"),
  sounds,
  before: before === undefined ? undefined : new RegExp(`(?:${before})$`),
}));

function soundsOf(word: string): Sound[] {
  const sounds: Sound[] = [];
  for (let at = 0; at < word.length; ) {
    const found = RULES.find(({ form, before }) => {
      form.lastIndex = at;
      return form.test(word) && (before === undefined || (at > 0 && before.test(word.slice(0, at))));
    });
    if (found === undefined) return [];
    const { form, sounds: made } = found;
    form.lastIndex = at;
    at += form.exec(word)![0].length;
    sounds.push(...made);
  }
  return sounds;
}

const Y_GLIDE: Readonly<Record<string, string>> = { ㅏ: "ㅑ", ㅐ: "ㅒ", ㅓ: "ㅕ", ㅔ: "ㅖ", ㅗ: "ㅛ", ㅜ: "ㅠ" };
const W_GLIDE: Readonly<Record<string, string>> = { ㅏ: "ㅘ", ㅐ: "ㅙ", ㅓ: "ㅝ", ㅔ: "ㅞ", ㅗ: "ㅝ", ㅣ: "ㅟ" };

/** 소리 규칙으로 지은 한글이다. 옮길 글자가 없으면 빈 글이다. */
export function soundOut(word: string): string {
  const sounds = soundsOf(word);
  const out: string[] = [];
  let lead: Extract<Sound, { kind: "consonant" }> | null = null;
  let glide: "y" | "w" | null = null;
  let short = false;

  /** 홀소리가 따르지 않은 닿소리를 받침이나 「으」 붙은 글자로 적는다. */
  const close = () => {
    if (lead === null) return;
    const tail = lead.tail ?? (short ? lead.soft : undefined);
    const joined = tail === undefined ? null : withTail(out.at(-1) ?? "", tail);
    if (joined !== null) out[out.length - 1] = joined;
    else if (lead.end !== "" && lead.lead !== "ㅇ") out.push(compose(lead.lead, lead.end));
    lead = null;
    short = false;
  };

  for (const sound of sounds) {
    if (sound.kind === "glide") {
      // 「퀸」 과 「타냐」 처럼 앞 닿소리와 한 글자가 된다. w 는 ㅋ 뒤에서만 그렇다.
      if (sound.glide === "w" && lead?.lead !== "ㅋ") close();
      glide = sound.glide;
    } else if (sound.kind === "consonant") {
      close();
      if (glide === "w") out.push("우");
      glide = null;
      lead = sound;
    } else {
      const [first, ...rest] = [...sound.vowels];
      const from: Extract<Sound, { kind: "consonant" }> | null = lead;
      const glided: string = (glide === "w" ? W_GLIDE[first!] : glide === "y" || from?.glide === true ? Y_GLIDE[first!] : undefined) ?? first!;
      // 홀소리 사이의 l 은 ㄹ 을 겹쳐 적는다.
      if (from === L && out.length > 0) {
        const doubled = withTail(out.at(-1)!, "ㄹ");
        if (doubled !== null) out[out.length - 1] = doubled;
      }
      out.push(compose(from?.lead ?? "ㅇ", glided));
      for (const more of rest) out.push(compose("ㅇ", more));
      lead = null;
      glide = null;
      short = sound.short;
    }
  }
  close();
  // 「Jot」 은 펀자브의 흔한 이름이다. 받침으로 적으면 욕이 되어 풀어 적는다.
  return out.join("").replaceAll("좃", "조트");
}

/** 친 낱말 하나다. 붙임표나 대소문자로 갈린 두 조각이 모두 한국 글자면 `pair` 에 갈린 채로 둔다. */
interface Word {
  text: string;
  pair?: readonly [string, string];
}

/** 후보 하나와 그것을 어떻게 읽었는지다. */
interface Read {
  hangul: string;
  by: HangulBy;
}

const as = (by: HangulBy) => (hangul: string): Read => ({ hangul, by });

/** 성만 친 때의 차례를 따로 정한 것이다. 앞이 첫 후보고 영어로 읽은 꼴에는 한국 이름 표지를 붙이지 않는다. */
const SURNAME_ALONE: Readonly<Record<string, readonly Read[]>> = {
  kim: [as("korean")("김"), as("list")("킴")],
  lee: [as("list")("리"), as("korean")("이")],
  park: [as("korean")("박"), as("list")("파크")],
  choi: [as("korean")("최"), as("list")("초이")],
  cho: [as("korean")("조"), as("list")("초")],
  chang: [as("korean")("장"), as("list")("창")],
  lim: [as("korean")("임"), as("list")("림")],
  ko: [as("korean")("고"), as("list")("코")],
  song: [as("korean")("송"), as("list")("쑹")],
  sun: [as("korean")("선"), as("list")("쑨")],
  yu: [as("korean")("유"), as("list")("위")],
};

/** 성과 이름을 붙여 적은 것을 가를 때 쓰는 가장 짧은 성이다. 더 짧으면 다른 나라 이름이 걸린다. */
const JOINED_SURNAME = 3;

/** 부호를 떼어도 영어 글자가 되지 않는 글자다. 베트남, 폴란드, 북유럽, 독일, 터키 이름에 든다. */
const LATIN: Readonly<Record<string, string>> = { đ: "d", ð: "d", ł: "l", ø: "o", æ: "ae", œ: "oe", ß: "ss", þ: "th", ı: "i" };

function wordsOf(typed: string): Word[] | null {
  const plain = typed
    .normalize("NFD")
    .replace(/[\u0300-\u036f.'\u2018\u2019]/g, "")
    .replace(/[đĐðÐłŁøØæÆœŒßþÞı]/g, (one) => LATIN[one.toLowerCase()]!)
    // 휴대폰 자판은 붙임표를 긴 줄로 바꾸기도 한다.
    .replace(/[\u2010-\u2015]/g, "-")
    .trim();
  const words: Word[] = [];
  for (const chunk of plain.split(/\s+/).filter(Boolean)) {
    const parts = chunk.split("-").filter(Boolean);
    if (parts.some((part) => !/^[a-z]+$/i.test(part))) return null;
    if (parts.length === 2 && isPair(parts[0]!.toLowerCase(), parts[1]!.toLowerCase())) {
      const [head, tail] = [parts[0]!.toLowerCase(), parts[1]!.toLowerCase()];
      words.push({ text: head + tail, pair: [head, tail] });
      continue;
    }
    for (const part of parts) {
      const humps = /^([A-Z][a-z]+)([A-Z][a-z]+)$/.exec(part)?.slice(1).map((hump) => hump.toLowerCase());
      const text = part.toLowerCase();
      words.push(humps !== undefined && isPair(humps[0]!, humps[1]!) ? { text, pair: [humps[0]!, humps[1]!] } : { text });
    }
  }
  return words;
}

/** 한국 이름으로 읽은 것이다. `sure` 면 다른 읽기를 곁에 두지 않는다. `best` 는 믿을 만하지 않아도 가장 그럴듯한 것이다. */
function koreanOf({ text, pair }: Word): { names: readonly string[]; sure: boolean; known: boolean; best?: string } {
  const found = pair === undefined ? readGiven(text) : readPair(...pair);
  const [first, second] = found;
  if (first === undefined) return { names: [], sure: false, known: false };
  const known = first.how === "known";
  const sure = pair !== undefined || (looksKorean(text) && first.how !== "loose");
  // 목록에 없는 짝은 한국어에만 나오는 적기일 때만 하나 낸다. 아니면 다른 나라 이름마다 지어낸 이름이 붙는다.
  const names = known && second?.how === "known" ? [first.hangul, second.hangul] : known || sure ? [first.hangul] : [];
  return { names, sure, known, best: first.hangul };
}

/** 성과 이름을 붙여 적었다(`kimminji`). 이름이 목록에 있을 때만 그렇게 본다. */
function joinedFull(text: string): string[] {
  for (let at = JOINED_SURNAME; at < text.length - 2; at += 1) {
    const [surname] = readSurname(text.slice(0, at));
    const given = readGiven(text.slice(at)).filter(({ how }) => how === "known");
    if (surname !== undefined && given.length > 0) return given.slice(0, 2).map(({ hangul }) => surname + hangul);
  }
  return [];
}

function unique(reads: readonly Read[]): Read[] {
  return reads.filter((one, at) => one.hangul !== "" && reads.findIndex(({ hangul }) => hangul === one.hangul) === at);
}

/** 낱말 하나를 읽는다. 흔한 다른 나라 이름은 목록이 먼저고, 한국어에만 나오는 적기는 한국 이름으로만 읽는다. */
function readWord(word: Word): Read[] {
  const { text } = word;
  const listed = (ENGLISH_NAMES.get(text) ?? []).map(as("list"));
  const korean = koreanOf(word);
  if (word.pair !== undefined) return korean.names.map(as("korean"));
  if (Object.hasOwn(SURNAME_ALONE, text)) return [...SURNAME_ALONE[text]!];
  const syllables = readSyllable(text);
  const alones = syllables.filter(({ how }) => how === "known").map(({ hangul }) => hangul);
  // `Yeun` 처럼 성이면서 흔한 이름으로도 읽히면 둘 다 낸다.
  const surnames = readSurname(text);
  const single = [...alones, ...surnames, ...(surnames.length > 0 && (alones.length === 0 || byHeart(text)) && korean.known ? korean.names.slice(0, 1) : [])].map(as("korean"));
  if (listed.length > 0) return unique([...listed, ...single, ...(korean.known ? korean.names.map(as("korean")) : [])]);
  if (single.length > 0) return unique(single);
  const names = korean.names.map(as("korean"));
  // 낱말 전체가 한국 글자 하나다. `Jae` 는 제이가 아니라 재고 `Soo` 는 소오가 아니라 수다.
  if (syllables.length > 0) return unique([...(korean.known ? names : []), ...syllables.map(({ hangul }) => as("korean")(hangul))]);
  if (korean.sure) return names;
  const full = joinedFull(text).map(as("korean"));
  const sound = as("sound")(soundOut(text));
  if (full.length > 0) return looksKorean(text) ? full : unique([full[0]!, sound]);
  return unique(korean.known ? [names[0]!, sound, ...names.slice(1)] : [sound, ...names]);
}

/** 여러 낱말 가운데 하나로 읽는다. 맨 앞의 `Kim` 은 성이 아니라 이름이다. */
const inOrder = (word: Word, at: number): Read[] => (at === 0 && word.text === "kim" ? [as("list")("킴")] : readWord(word));

/** 낱말마다의 후보를 이어 붙인다. 첫 낱말의 첫 후보가 앞선다. 소리가 없는 낱말(`Sarah H` 의 H)은 건너뛴다. */
function joined(words: readonly (readonly Read[])[]): Read[] {
  let all: Read[] = [];
  for (const choices of words.filter(({ length }) => length > 0)) {
    const next = all.length === 0 ? choices : all.flatMap((start) => choices.map((one) => ({ hangul: start.hangul + one.hangul, by: mixed(start.by, one.by) })));
    // 앞의 셋만 남긴다. 모두 이어 두면 낱말이 늘 때마다 몇 곱절로 는다.
    all = unique(next).slice(0, MAX_OPTIONS);
  }
  return all;
}

/** 하나라도 소리대로 적었으면 그렇게 밝힌다. 모두 한국 이름일 때만 한국 이름이다. */
const mixed = (a: HangulBy, b: HangulBy): HangulBy => (a === b ? a : a === "sound" || b === "sound" ? "sound" : "list");

interface Given {
  names: readonly string[];
  /** 목록에 있는 이름이다. */
  known: boolean;
}

const NOT_KOREAN: Given = { names: [], known: false };

/**
 * 이름 자리의 낱말들이 한국 이름이면 그 한글이다. 아니면 빈 목록이다.
 * `beside` 는 성으로 굳은 적기가 곁에 있다는 뜻이고 성이 앞에 왔는지 뒤에 왔는지를 담는다.
 */
function givenOf(words: readonly Word[], beside?: "front" | "back"): Given {
  if (words.length === 2) {
    const [a, b] = [words[0]!, words[1]!];
    if (a.pair !== undefined || b.pair !== undefined || !isPair(a.text, b.text)) return NOT_KOREAN;
    const { names, known } = koreanOf({ text: a.text + b.text, pair: [a.text, b.text] });
    return { names, known };
  }
  const word = words[0]!;
  if (words.length !== 1) return NOT_KOREAN;
  const korean = koreanOf(word);
  const listed = ENGLISH_NAMES.has(word.text);
  // 한 글자로 읽히면 두 글자로 쪼개지 않는다. `Gong Yoo` 는 공요오가 아니라 공유다.
  const syllables = word.pair === undefined ? readSyllable(word.text) : [];
  const ones = syllables.map(({ hangul }) => hangul).slice(0, 2);
  // `Yeun` 은 연보다 예은일 때가 많다. 이렇게 통째로 외운 적기면 한 글자는 둘째다.
  if (syllables[0]?.how === "known") return { names: byHeart(word.text) ? [korean.names[0]!, ones[0]!] : ones, known: true };
  // 한 글자 이름으로 잘 쓰지 않는 글자는 굳은 성이 곁에 있을 때만 이름이다(`Soo Kim`). 다른 나라에서도 쓰는 이름이면 그 성이 앞에 와야 한다(`Kim Dan`).
  if (ones.length > 0 && (listed ? beside === "front" : beside !== undefined) && !strongSurname(word.text)) return { names: korean.known ? [korean.names[0]!, ones[0]!] : ones, known: korean.known };
  // 한 글자를 두 글자로 쪼갠 것은 이름이 아니다. `Ko Soo` 는 고소오가 아니라 고수다.
  if ((listed || ones.length > 0) && !korean.known) return NOT_KOREAN;
  // 성을 앞에 쳤으면 목록에 없어도 한국 이름이다(`Jang Kiha`).
  return beside === "front" && korean.names.length === 0 && korean.best !== undefined ? { names: [korean.best], known: false } : korean;
}

/**
 * 앞뒤가 모두 성처럼 보이면 뒤의 것이 성인지 가른다. 성으로만 쓰는 적기인 쪽, 나머지가 목록에 있는 이름인 쪽,
 * 성으로 굳은 적기인 쪽, 더 흔한 성인 쪽의 차례로 본다. `Ji Woo Jung` 은 지씨가 아니라 정씨다.
 */
function lastIsSurname(at: { first: Word; last: Word; head: string; tail: string; straight: boolean; turned: boolean }): boolean {
  const only = onlySurname(at.last.text);
  if (onlySurname(at.first.text) !== only) return only;
  if (at.straight !== at.turned) return at.turned;
  const [head, tail] = [strongSurname(at.first.text), strongSurname(at.last.text)];
  return head === tail ? KOREAN_SURNAMES.indexOf(at.tail) < KOREAN_SURNAMES.indexOf(at.head) : tail;
}

/** 한국 성이 든 이름이다. 성을 앞에 세운다. 성이 없으면 빈 목록이다. */
function fullName(words: readonly Word[]): Read[] {
  const [first, last] = [words[0]!, words.at(-1)!];
  const head = first.pair === undefined ? readSurname(first.text) : [];
  const tail = last.pair === undefined ? readSurname(last.text) : [];
  const afterHead = head.length > 0 ? givenOf(words.slice(1), strongSurname(first.text) ? "front" : undefined) : NOT_KOREAN;
  const beforeTail = tail.length > 0 ? givenOf(words.slice(0, -1), strongSurname(last.text) ? "back" : undefined) : NOT_KOREAN;

  const straight = afterHead.names.map((name) => head[0]! + name);
  const turned = beforeTail.names.map((name) => tail[0]! + name);
  const turn = turned.length > 0 && (straight.length === 0 || lastIsSurname({ first, last, head: head[0]!, tail: tail[0]!, straight: afterHead.known, turned: beforeTail.known }));
  // 고르지 않은 차례도 둘째 후보로 남긴다. `Han Kang` 은 한강이기도 강한이기도 하다. 세 낱말이면 그 이름이 목록에 있을 때만 남긴다.
  const left = turn ? { names: straight, known: afterHead.known } : { names: turned, known: beforeTail.known };
  const certain = turn ? beforeTail.known && onlySurname(last.text) : afterHead.known && onlySurname(first.text);
  const other = words.length === 2 || (left.known && !certain) ? left.names.slice(0, 1) : [];
  const korean = [...(turn ? turned : straight).slice(0, other.length > 0 ? 1 : 2), ...other].map(as("korean"));
  // `Kim Jung` 의 Kim 은 성일 수도 있고 킴벌리를 줄인 이름일 수도 있다.
  const both = words.length === 2 && (turn ? ENGLISH_NAMES.has(first.text) : first.text === "kim" && tail.length > 0);
  if (korean.length > 0 && !both) return korean;
  if (tail.length === 0) return [];

  // 다른 나라 이름에 한국 성이 붙었다. 친 차례가 먼저고 성을 앞에 세운 것이 다음이다.
  const given = joined(words.slice(0, -1).map(inOrder)).slice(0, 2).map((one) => (one.by === "korean" ? as("list")(one.hangul) : one));
  const typed = given.map((one) => ({ ...one, hangul: one.hangul + readWord(last)[0]!.hangul }));
  const front = given.map((one) => ({ ...one, hangul: tail[0]! + one.hangul }));
  // `Hana Kim` 처럼 두 나라에서 다 쓰는 이름이면 한국 이름을 먼저 낸다.
  const best = words.length === 2 && !ENGLISH_NAMES.has(first.text) ? koreanOf(first).best : undefined;
  // 굳은 성 둘이 나란하면 성을 앞에 세운 것이 먼저다. `Yang Kim` 은 양김이 아니라 김양이다.
  const [one, two] = words.length === 2 && strongSurname(first.text) && !ENGLISH_NAMES.has(first.text) ? [front, typed] : [typed, front];
  return unique([...korean.slice(0, 1), ...one.slice(0, 1), ...two.slice(0, 1), ...(best === undefined ? [] : [as("korean")(tail[0]! + best)]), ...two.slice(1), ...one.slice(1)]);
}

/** 로마자가 아닌 글자가 있으면 null 이다. 한국 성이 있으면 앞에 세우고 그 밖에는 띄어 쓴 낱말마다 옮겨 붙인다. */
export function hangulOfEnglish(typed: string): HangulGuess | null {
  const all = wordsOf(typed);
  if (all === null || all.length === 0) return null;
  const told = storyOfRoman(all.map(({ text }) => text));
  if (told !== undefined) return { options: [told], by: ["korean"] };
  // 가운데 이름의 머리글자는 옮기지 않는다. `John F. Kennedy` 는 존프케네디가 아니라 존케네디다.
  const words = all.filter(({ text }, at) => at === 0 || at === all.length - 1 || !/^[^aeiouy]$/.test(text));
  let reads: Read[] = [];
  if (words.length > 1) {
    const [first, last] = [words[0]!.text, words.at(-1)!.text];
    const { names, known } = givenOf(words);
    const together = names.map(as("korean"));
    // 굳은 성과 한 글자 이름이면 성명으로 본다. `Yoo Na` 처럼 뒤가 한 글자 이름으로 쓰지 않는 글자면 이름 하나다.
    const surnamed = strongSurname(last) || (strongSurname(first) && (!known || readSyllable(last)[0]?.how === "known"));
    reads = known && !surnamed ? together : fullName(words);
    // 띄어 쓴 두 글자는 성을 찾지 못했어도 이름 하나로 본다. `Tae Yang` 처럼 둘 다 되면 뒤에 붙인다.
    // 앞이 다른 나라에서 흔한 이름이면 바꾸지 않는다. `Sam Chung` 은 삼정이 아니라 샘정이다.
    if (reads.length === 0 || (!surnamed && reads[0]!.by !== "korean" && together.length > 0 && !ENGLISH_NAMES.has(first))) reads = together;
    else if (known) reads = unique([...reads, ...together]);
  }
  if (reads.length === 0) reads = words.length === 1 ? readWord(words[0]!) : joined(words.map(inOrder));
  const kept = reads.slice(0, MAX_OPTIONS);
  return kept.length === 0 ? null : { options: kept.map(({ hangul }) => hangul), by: kept.map(({ by }) => by) };
}

/**
 * 로마자로 적은 이름을 한글로 옮긴다. 목록에 있으면 그 적기를 쓰고 없으면 영어 글자가 흔히 내는 소리로 짓는다.
 * 소리 규칙은 어림이라 부르는 쪽이 「소리대로 적어 본 한글」 이라고 밝힌다. 순수 함수다.
 */
import { compose, withTail } from "./compose";
import { ENGLISH_NAMES } from "./en-names";

export interface HangulGuess {
  /** 첫째가 기본이다. 많아야 셋이다. */
  options: readonly string[];
  /** 목록에 없어 소리 규칙으로 지은 것이면 참이다. */
  sounded: boolean;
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

/** 로마자가 아닌 글자가 있으면 null 이다. 띄어 쓴 이름은 낱말마다 옮겨 붙인다. */
export function hangulOfEnglish(typed: string): HangulGuess | null {
  const plain = typed.normalize("NFD").replace(/[\u0300-\u036f.'\u2019]/g, "").toLowerCase().trim();
  const words = plain.split(/[\s-]+/).filter(Boolean);
  if (words.length === 0 || words.some((word) => !/^[a-z]+$/.test(word))) return null;
  const known = words.map((word) => ENGLISH_NAMES.get(word));
  const each = words.map((word, at) => known[at] ?? [soundOut(word)]);
  let options: string[] = [""];
  for (const choices of each) options = options.flatMap((start) => choices.map((choice) => start + choice));
  const kept = [...new Set(options)].filter(Boolean).slice(0, MAX_OPTIONS);
  return kept.length === 0 ? null : { options: kept, sounded: known.some((one) => one === undefined) };
}

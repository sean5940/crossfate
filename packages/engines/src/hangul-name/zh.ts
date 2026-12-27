/**
 * 한자 이름을 한국 한자음으로 읽는다. 중국어 소리가 아니다. 한자 한 글자가 한글 한 글자가 된다.
 * 소리는 `zh-readings.json` 에서 찾는다. 그 표는 `apps/web/scripts/name-match/hanja-readings.mts` 가 만든다. 순수 함수다.
 *
 * 첫소리 법칙은 한글 맞춤법 11항을 따른다. 성에는 늘 적용한다(이, 임, 유, 양, 노).
 * 이름의 첫 글자는 적용한 꼴과 적용하지 않은 꼴이 모두 쓰인다. 배우 이연걸은 적용한 꼴로, 가수 등려군은 적용하지 않은 꼴로 굳었다.
 * 어느 쪽인지 글자만 보고 알 수 없어 둘을 다 낸다. 맞춤법대로 두 글자 이름은 적용한 꼴을, 외자 이름은 적용하지 않은 꼴을 먼저 낸다.
 * 이름 안에서도 홀소리나 ㄴ 받침 뒤의 렬·률은 열·율로 적는다(왕지열, 진건율). 렬·률을 둘째로 낸다. 다른 받침 뒤에서는 그대로다(진명률).
 */
import { compose } from "./compose";
import { hangulOfEnglish, type HangulGuess } from "./en";
import READINGS from "./zh-readings.json";

const MAX_OPTIONS = 3;

const LEADS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const TAILS = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
/** 앞의 ㄴ·ㄹ 이 사라지는 홀소리다. 나머지 홀소리 앞에서는 ㄹ 이 ㄴ 이 된다. */
const SOFT = "ㅑㅕㅖㅛㅠㅣ";

/** 낱말 첫머리에서 나는 소리다. */
function headSound(sound: string): string {
  const at = sound.charCodeAt(0) - 0xac00;
  const [lead, vowel, tail] = [LEADS[Math.floor(at / 588)]!, VOWELS[Math.floor(at / 28) % 21]!, TAILS[at % 28]!];
  if (lead !== "ㄹ" && lead !== "ㄴ") return sound;
  return compose(SOFT.includes(vowel) ? "ㅇ" : "ㄴ", vowel, tail);
}

/** 「가佳假각各」 처럼 묶은 표를 한자마다의 소리로 푼다. */
function unpack(...packs: readonly string[]): ReadonlyMap<string, readonly string[]> {
  const found = new Map<string, string[]>();
  for (const pack of packs) for (const [, sound, all] of pack.matchAll(/([\uac00-\ud7a3])([^\uac00-\ud7a3]+)/g)) {
    for (const hanja of all!) found.set(hanja, [...(found.get(hanja) ?? []), sound!]);
  }
  return found;
}

interface Tables {
  given: ReadonlyMap<string, readonly string[]>;
  surname: ReadonlyMap<string, readonly string[]>;
}

/** 이름 앞에 붙여 부르는 글자다. 소, 아, 대, 노 넷이다. */
const NICK_HEADS = "\u5c0f\u963f\u5927\u8001";

/** 표는 처음 물을 때 한 번만 푼다. */
let tables: Tables | undefined;

/** 받침이 없거나 ㄴ 받침인 글자다. */
const openOrN = (hangul: string | undefined): boolean => hangul !== undefined && ["", "ㄴ"].includes(TAILS[(hangul.charCodeAt(0) - 0xac00) % 28]!);

/** 앞 글자에 따라 렬·률을 열·율로도 적는다. */
function afterSound(one: Choice, before: string | undefined): Choice[] {
  return (one.hangul === "렬" || one.hangul === "률") && openOrN(before) ? [{ ...one, hangul: headSound(one.hangul) }, { ...one, cost: one.cost + 1 }] : [one];
}

/** 한 자리에 올 수 있는 소리다. `sound` 는 첫소리 법칙을 적용하기 전의 소리고 `cost` 가 작을수록 먼저 낸다. */
interface Choice {
  hangul: string;
  sound: string;
  cost: number;
}

type Place =
  | "surname"
  /** 두 글자가 넘는 이름의 첫 글자다. 성 없이 친 이름의 첫 글자도 같다. */
  | "head"
  /** 외자 이름이다. */
  | "single"
  | "inside";

function choices(sounds: readonly string[], place: Place): Choice[] {
  return sounds.flatMap((sound, at) => {
    const [plain, head] = [sound, headSound(sound)];
    const order = place === "inside" ? [plain] : place === "surname" ? [head] : place === "single" ? [plain, head] : [head, plain];
    return [...new Set(order)].map((hangul, turn) => ({ hangul, sound, cost: at * 2 + turn }));
  });
}

/** 앞에서 몇 글자가 성인지다. 결혼해 성을 둘 쓰는 네 글자 이름도 두 글자로 본다. */
function surnameLength(letters: readonly string[]): number {
  if (READINGS.pairs.includes(letters.slice(0, 2).join(""))) return 2;
  const known = (at: number) => READINGS.surnames.includes(letters[at]!);
  // 세 글자면 목록에 없는 드문 성도 성으로 본다. 앞에 `\u5c0f`·`\u963f` 가 붙은 것은 부르는 이름이다.
  if (!known(0)) return letters.length === 3 && !NICK_HEADS.includes(letters[0]!) ? 1 : 0;
  return letters.length === 4 && known(1) ? 2 : 1;
}

/** 한자가 아닌 글자나 표에 없는 한자가 있으면 null 이다. */
export function readHanja(typed: string): HangulGuess | null {
  const letters = [...typed.normalize("NFC").replace(/[\s\u00b7\u2027\u30fb]/g, "")];
  if (letters.length === 0 || !letters.every((one) => /\p{Script=Han}/u.test(one))) return null;
  tables ??= { given: unpack(READINGS.table, READINGS.more), surname: unpack(READINGS.surname) };
  const { given, surname } = tables;
  if (letters.some((one) => !given.has(one))) return null;

  const cut = surnameLength(letters);
  const pair = READINGS.pairs.includes(letters.slice(0, cut).join(""));
  const slots = letters.map((hanja, at): Choice[] => {
    const sounds = given.get(hanja)!;
    if (at >= cut) return choices(sounds, at > cut ? "inside" : cut > 0 && letters.length === cut + 1 ? "single" : "head");
    if (pair) return choices(sounds.slice(0, 1), at === 0 ? "surname" : "inside");
    const own = choices(surname.get(hanja) ?? sounds.slice(0, 1), "surname");
    // 두 글자뿐이면 성을 뺀 이름일 수도 있다. `\u91d1\u9cf3` 은 김봉이기도 금봉이기도 하다.
    return letters.length > 2 ? own : [...own, ...choices(sounds, "surname").map((one) => ({ ...one, cost: one.cost + 1 }))];
  });

  let made: { hangul: string; cost: number; heard: ReadonlyMap<string, string> }[] = [{ hangul: "", cost: 0, heard: new Map() }];
  slots.forEach((slot, at) => {
    // 이름에서 되풀이한 글자는 같은 소리로 읽는다.
    made = made.flatMap(({ hangul, cost, heard }) =>
      slot
        .filter(({ sound }) => at < cut || (heard.get(letters[at]!) ?? sound) === sound)
        .flatMap((one) => (at > cut ? afterSound(one, hangul.at(-1)) : [one]))
        .map((one) => ({ hangul: hangul + one.hangul, cost: cost + one.cost, heard: at < cut ? heard : new Map(heard).set(letters[at]!, one.sound) })),
    );
    // 긴 글을 붙여 넣어도 가짓수가 불지 않게 한다.
    made = made.sort((a, b) => a.cost - b.cost).slice(0, 24);
  });
  const options = [...new Set(made.map(({ hangul }) => hangul))].slice(0, MAX_OPTIONS);
  return { options, by: options.map(() => "hanja") };
}

/** 번체 화면이 받는 이름이다. 한자가 아니면 로마자로 읽는다. */
export const hangulOfChinese = (typed: string): HangulGuess | null => readHanja(typed) ?? hangulOfEnglish(typed);

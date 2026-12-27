/**
 * 가나로 적은 이름을 한글로 옮긴다. 국립국어원 「외래어 표기법」 표 4(일본어의 가나와 한글 대조표)를 따른다.
 * 한국 이름을 가나로 친 것은 목록에서 찾아 한국 이름으로 읽는다.
 * 낱말 첫머리의 か·た 줄은 예사소리로, 가운데는 거센소리로 적는다. 긴소리는 따로 적지 않는다. 순수 함수다.
 */
import { withTail } from "./compose";
import { givenOfKana, KOREAN_SYLLABLES, looksKoreanKana, surnameOfKana } from "./korean-kana";
import { storyOfKana } from "./old-story";

/** 첫머리와 가운데의 소리가 다른 글자다. */
const HEAD: Readonly<Record<string, string>> = {
  か: "가", き: "기", く: "구", け: "게", こ: "고", た: "다", ち: "지", て: "데", と: "도",
  きゃ: "갸", きゅ: "규", きょ: "교", ちゃ: "자", ちゅ: "주", ちょ: "조", ちぇ: "제",
};

const REST: Readonly<Record<string, string>> = {
  あ: "아", い: "이", う: "우", え: "에", お: "오",
  か: "카", き: "키", く: "쿠", け: "케", こ: "코",
  さ: "사", し: "시", す: "스", せ: "세", そ: "소",
  た: "타", ち: "치", つ: "쓰", て: "테", と: "토",
  な: "나", に: "니", ぬ: "누", ね: "네", の: "노",
  は: "하", ひ: "히", ふ: "후", へ: "헤", ほ: "호",
  ま: "마", み: "미", む: "무", め: "메", も: "모",
  や: "야", ゆ: "유", よ: "요",
  ら: "라", り: "리", る: "루", れ: "레", ろ: "로",
  わ: "와", ゐ: "이", ゑ: "에", を: "오",
  が: "가", ぎ: "기", ぐ: "구", げ: "게", ご: "고",
  ざ: "자", じ: "지", ず: "즈", ぜ: "제", ぞ: "조",
  だ: "다", ぢ: "지", づ: "즈", で: "데", ど: "도",
  ば: "바", び: "비", ぶ: "부", べ: "베", ぼ: "보",
  ぱ: "파", ぴ: "피", ぷ: "푸", ぺ: "페", ぽ: "포",
  きゃ: "캬", きゅ: "큐", きょ: "쿄", ぎゃ: "갸", ぎゅ: "규", ぎょ: "교",
  しゃ: "샤", しゅ: "슈", しょ: "쇼", じゃ: "자", じゅ: "주", じょ: "조", ぢゃ: "자", ぢゅ: "주", ぢょ: "조",
  ちゃ: "차", ちゅ: "추", ちょ: "초",
  にゃ: "냐", にゅ: "뉴", にょ: "뇨", ひゃ: "햐", ひゅ: "휴", ひょ: "효",
  びゃ: "뱌", びゅ: "뷰", びょ: "뵤", ぴゃ: "퍄", ぴゅ: "퓨", ぴょ: "표",
  みゃ: "먀", みゅ: "뮤", みょ: "묘", りゃ: "랴", りゅ: "류", りょ: "료",
  // 밖에서 온 이름에 쓰는 가나다. 표 4 에 없어 들리는 소리대로 둔다.
  しぇ: "셰", じぇ: "제", ちぇ: "체", てぃ: "티", でぃ: "디", でゅ: "듀", とぅ: "투", どぅ: "두",
  ふぁ: "파", ふぃ: "피", ふぇ: "페", ふぉ: "포", うぃ: "위", うぇ: "웨", うぉ: "워",
  ゔ: "부", ゔぁ: "바", ゔぃ: "비", ゔぇ: "베", ゔぉ: "보",
};

const O_ROW = "おこそとのほもよろをごぞどぼぽょ";
const U_ROW = "うくすつぬふむゆるぐずづぶぷゅ";
const I_ROW = "きしちにひみりぎじぢびぴ";
const A_ROW = "あかさたなはまやらわがざだばぱゃ";
const E_ROW = "えけせてねへめれげぜでべぺ";

/** 앞 글자의 홀소리를 길게 끄는 글자다. え 줄 뒤의 い 는 「게이코」 처럼 적으므로 여기 들지 않는다. */
function isLong(kana: string, before: string | undefined, first: boolean): boolean {
  if (kana === "ー") return true;
  if (before === undefined) return false;
  const vowel = before.at(-1)!;
  if (kana === "う") return O_ROW.includes(vowel) || U_ROW.includes(vowel);
  if (kana === "お") return O_ROW.includes(vowel);
  if (kana === "あ") return A_ROW.includes(vowel);
  if (kana === "え") return E_ROW.includes(vowel);
  // 「けいいち」 의 둘째 い 는 다음 이름자의 첫소리다. 홀로 선 い 뒤에서는 낱말 첫머리일 때만 길게 끈 소리로 본다.
  if (kana === "い") return I_ROW.includes(vowel) || (vowel === "い" && first);
  return false;
}

const toHiragana = (text: string): string => text.replace(/[\u30a1-\u30f6]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));

/** 띄어 쓴 낱말로 가르고 히라가나로 맞춘다. */
const wordsOf = (typed: string): string[] => toHiragana(typed.normalize("NFKC")).split(/[\s・=-]+/).filter(Boolean);

/** 표대로만 옮긴다. 가나가 아닌 글자가 있으면 null 이다. 띄어 쓴 성과 이름은 따로 옮겨 붙인다. */
export function hangulOfKana(typed: string): string | null {
  const words = wordsOf(typed);
  if (words.length === 0) return null;
  let all = "";
  for (const word of words) {
    let out = "";
    let before: string | undefined;
    for (let at = 0; at < word.length; ) {
      const pair = word.slice(at, at + 2);
      const kana = pair in REST ? pair : word[at]!;
      if (kana === "っ" || kana === "ん") {
        const joined = withTail(out.at(-1) ?? "", kana === "っ" ? "ㅅ" : "ㄴ");
        if (joined === null) return null;
        out = out.slice(0, -1) + joined;
        before = undefined;
      } else if (isLong(kana, before, at === 1)) {
        if (out === "") return null;
        // 길게 끈 소리 뒤에는 다시 끌지 않는다. 「ゆういち」 의 い 는 새 글자다.
        before = undefined;
      } else {
        const sound = (at === 0 ? HEAD[kana] : undefined) ?? REST[kana];
        if (sound === undefined) return null;
        out += sound;
        before = kana;
      }
      at += kana.length;
    }
    all += out;
  }
  return all;
}

/** 후보를 어떻게 얻었는지다. 가나표로 옮긴 것과 한국 이름으로 읽은 것 둘뿐이다. */
export interface KanaGuess {
  options: readonly string[];
  by: readonly ("list" | "korean")[];
}

const MAX_OPTIONS = 3;

/** 소리가 한국 이름과 겹치지만 일본에서 쓰는 이름이다. 일본 이름으로 옮긴 것을 먼저 낸다. 여기 없으면 한국 이름이 먼저다. */
const JAPANESE_FIRST = new Set("じゅん けん しん じん りん れん えん あん ゆな みな はな そら りな さな まり ゆり ゆみ じゅり じゅな せな せら みら るい るり るび のあ だん じゅの じゅえ じゅんき かりん うの えな えり くに くみ くの この こな しな すえ すず すな すみ そあ そう そな たえ ちえ ちの とう なえ はに はの みえ みち みと ゆの ゆね よね たく みる ひらく らいむ いさく ゆい はる なな なみ みほ しほ りほ しおん しんじ かな せい はら はんな あみ ちほ りおん".split(" "));

/** 다른 나라 이름 뒤에 와도 한국 성으로 볼 만큼 성에만 쓰는 가나다. */
const PLAIN_SURNAMES = new Set("きむ ぱく ちぇ ちょん ゆん くぉん ふぁん ぺく いむ なむ ほん りゅ".split(" "));

type Kana = { hangul: string; by: "list" | "korean" };

/** 붙여 적은 성과 이름이다(`キムミンジ`). 이름이 두 글자로 읽힐 때만 그렇게 본다. */
function joinedFull(word: string): string[] {
  for (let at = 1; at <= Math.min(3, word.length - 2); at += 1) {
    const [surname] = PLAIN_SURNAMES.has(word.slice(0, at)) ? surnameOfKana(word.slice(0, at)) : [];
    const given = givenOfKana(word.slice(at)).filter((one) => one.length === 2);
    if (surname !== undefined && given.length > 0) return given.slice(0, 2).map((one) => surname + one);
  }
  return [];
}

function readWord(word: string): Kana[] {
  const moved = hangulOfKana(word);
  const plain: Kana[] = moved === null ? [] : [{ hangul: moved, by: "list" }];
  const asKorean = (hangul: string): Kana => ({ hangul, by: "korean" });
  const given = givenOfKana(word).slice(0, 2);
  const names = [...(PLAIN_SURNAMES.has(word) || given.length === 0 ? surnameOfKana(word).slice(0, 2) : []), ...given, ...joinedFull(word)].map(asKorean);
  if (names.length === 0) return plain;
  if (JAPANESE_FIRST.has(word)) return [...plain, ...names];
  if (looksKoreanKana(word)) return names;
  return given.length > 0 || /ん/.test(word) ? [names[0]!, ...plain, ...names.slice(1)] : [...plain, ...names];
}

/** 성과 이름을 띄어 적었다. 한국 성이면 앞에 세운다. */
function fullName([first, last]: readonly [string, string]): Kana[] {
  const straight = surnameOfKana(first).length > 0 ? givenOfKana(last).slice(0, 2).map((given) => surnameOfKana(first)[0]! + given) : [];
  const turned = surnameOfKana(last).length > 0 ? givenOfKana(first).slice(0, 2).map((given) => surnameOfKana(last)[0]! + given) : [];
  const names = turned.length > 0 && (straight.length === 0 || (PLAIN_SURNAMES.has(last) && !PLAIN_SURNAMES.has(first))) ? turned : straight;
  if (names.length > 0) return names.map((hangul) => ({ hangul, by: "korean" }));
  if (!PLAIN_SURNAMES.has(last)) return [];
  const [given, surname] = [hangulOfKana(first), surnameOfKana(last)[0]];
  return given === null || surname === undefined ? [] : [{ hangul: given + surname, by: "list" }, { hangul: surname + given, by: "list" }];
}

/** 가나 이름의 후보다. 일본 이름과 한국 이름이 겹치면 일본 이름이 먼저고, 일본에서 쓰지 않는 이름이면 한국 이름이 먼저다. 가나가 아닌 글자가 있으면 null 이다. */
export function readKana(typed: string): KanaGuess | null {
  const words = wordsOf(typed);
  if (words.length === 0 || words.some((word) => !/^[\u3041-\u3096ー]+$/.test(word))) return null;
  const told = storyOfKana(words);
  if (told !== undefined) return { options: [told], by: ["korean"] };
  const whole = words.length === 1 ? readWord(words[0]!) : words.length === 2 ? fullName([words[0]!, words[1]!]) : [];
  const moved = hangulOfKana(typed);
  const all: Kana[] = whole.length > 0 || moved === null ? whole : [{ hangul: moved, by: "list" }];
  const kept = all.filter(({ hangul }, at) => all.findIndex((one) => one.hangul === hangul) === at).slice(0, MAX_OPTIONS);
  return kept.length === 0 ? null : { options: kept.map(({ hangul }) => hangul), by: kept.map(({ by }) => by) };
}

/** 이름을 옮기면 나올 수 있는 한글 글자다. 화면이 이 글자만 담은 글꼴을 쓴다. */
export const KANA_SYLLABLES: readonly string[] = [
  ...new Set([...[...Object.values(HEAD), ...Object.values(REST)].flatMap((one) => [one, withTail(one, "ㄴ")!, withTail(one, "ㅅ")!]), ...KOREAN_SYLLABLES]),
];

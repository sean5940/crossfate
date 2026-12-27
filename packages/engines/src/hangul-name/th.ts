/**
 * 태국 글자로 적은 별명을 한글로 옮긴다. 순수 함수다.
 *
 * 차례는 셋이다. 영어에서 온 별명은 목록(`th-names.ts`)에서 찾고, 태국 글자로 적은 한국 이름은 `thaiName` 을 뒤집어 찾고,
 * 나머지는 국립국어원 「외래어 표기법」 의 태국어 규칙대로 소리를 옮긴다(ก ㄲ, ข ㅋ, ต ㄸ, ท ㅌ, ป ㅃ, พ ㅍ).
 *
 * 규칙은 짧은 별명에 맞춘 것이다. 글자만 보고 소리를 가를 수 없는 꼴(받침이 뒤 글자의 첫소리도 되는 산스크리트 말, 목록에 없는 영어)은
 * 틀린 한글을 내지 않고 null 을 낸다. 그러면 화면이 로마자를 묻는다.
 */
import { compose, withTail } from "./compose";
import { hangulOfEnglish, type HangulBy, type HangulGuess } from "./en";
import { givenOfThai, SURNAME_SPELLINGS, surnameOfThai } from "./korean-thai";
import { readsRude } from "./rude";
import { THAI_NICKNAMES, THAI_REAL_NAMES, TONED_NICKNAMES } from "./th-names";
import { ROMAN_NICKNAMES, speakRomanThai, type Spoken } from "./th-roman";

const MAX_OPTIONS = 3;

/** 첫소리다. ย 와 ว 는 홀소리와 합쳐진다. */
const ONSETS: Readonly<Record<string, string>> = {
  ก: "ㄲ", ข: "ㅋ", ฃ: "ㅋ", ค: "ㅋ", ฅ: "ㅋ", ฆ: "ㅋ", ง: "ㅇ", จ: "ㅉ", ฉ: "ㅊ", ช: "ㅊ", ฌ: "ㅊ", ซ: "ㅅ", ศ: "ㅅ", ษ: "ㅅ", ส: "ㅅ",
  ญ: "y", ย: "y", ด: "ㄷ", ฎ: "ㄷ", ต: "ㄸ", ฏ: "ㄸ", ถ: "ㅌ", ท: "ㅌ", ธ: "ㅌ", ฐ: "ㅌ", ฑ: "ㅌ", ฒ: "ㅌ", น: "ㄴ", ณ: "ㄴ",
  บ: "ㅂ", ป: "ㅃ", ผ: "ㅍ", พ: "ㅍ", ภ: "ㅍ", ฝ: "ㅍ", ฟ: "ㅍ", ม: "ㅁ", ร: "ㄹ", ล: "ㄹ", ฬ: "ㄹ", ว: "w", ห: "ㅎ", ฮ: "ㅎ", อ: "ㅇ",
};

/** 끝소리다. ซ·ฟ 로 끝나는 것은 영어에서 온 말이라 여기 두지 않는다. */
const CODAS: Readonly<Record<string, string>> = {
  ก: "ㄱ", ข: "ㄱ", ค: "ㄱ", ฆ: "ㄱ", ง: "ㅇ", จ: "ㅅ", ด: "ㅅ", ต: "ㅅ", ถ: "ㅅ", ท: "ㅅ", ธ: "ㅅ", ฎ: "ㅅ", ฏ: "ㅅ", ฐ: "ㅅ", ฑ: "ㅅ", ฒ: "ㅅ", ศ: "ㅅ", ษ: "ㅅ", ส: "ㅅ", ช: "ㅅ",
  น: "ㄴ", ณ: "ㄴ", ญ: "ㄴ", ร: "ㄴ", ล: "ㄴ", ฬ: "ㄴ", บ: "ㅂ", ป: "ㅂ", พ: "ㅂ", ภ: "ㅂ", ม: "ㅁ",
};
const NASALS = "งนณญม";

const WITH_Y: Readonly<Record<string, string>> = { ㅏ: "ㅑ", ㅐ: "ㅒ", ㅓ: "ㅕ", ㅔ: "ㅖ", ㅗ: "ㅛ", ㅜ: "ㅠ" };
const WITH_W: Readonly<Record<string, string>> = { ㅏ: "ㅘ", ㅐ: "ㅙ", ㅓ: "ㅝ", ㅔ: "ㅞ", ㅗ: "ㅝ", ㅣ: "ㅟ", ㅡ: "ㅜ" };

/** 뒤에 놓는 홀소리 꼴이다. `coda` 는 받침이 꼭 있어야 하는지(`must`), 올 수 없는지(`never`)다. 긴 꼴이 앞이다. */
interface Shape {
  after: string;
  vowels: string;
  coda?: "must" | "never";
}

const shape = (after: string, vowels: string, coda?: Shape["coda"]): Shape => (coda === undefined ? { after, vowels } : { after, vowels, coda });

/** 앞에 놓는 홀소리마다의 꼴이다. 열쇠가 빈 것은 앞에 놓는 글자가 없는 꼴이다. */
const SHAPES: Readonly<Record<string, readonly Shape[]>> = {
  "": [
    shape("ัวะ", "ㅜㅏ", "never"), shape("ัว", "ㅜㅏ", "never"), shape("ัย", "ㅏㅣ", "never"), shape("ั", "ㅏ", "must"), shape("ะ", "ㅏ", "never"),
    shape("าว", "ㅏㅗ", "never"), shape("าย", "ㅏㅣ", "never"), shape("า", "ㅏ"), shape("ิว", "ㅣㅜ", "never"), shape("ิ", "ㅣ"), shape("ี", "ㅣ"),
    shape("ึ", "ㅡ"), shape("ือ", "ㅡ", "never"), shape("ื", "ㅡ", "must"), shape("ุย", "ㅜㅣ", "never"), shape("ุ", "ㅜ"), shape("ู", "ㅜ"),
    shape("รร", "ㅏ", "must"), shape("วย", "ㅜㅏㅣ", "never"), shape("ว", "ㅜㅏ", "must"), shape("อย", "ㅗㅣ", "never"), shape("อ", "ㅗ"),
  ],
  เ: [
    shape("ียว", "ㅣㅏㅜ", "never"), shape("ียะ", "ㅣㅏ", "never"), shape("ีย", "ㅣㅏ"), shape("ือย", "ㅡㅏㅣ", "never"), shape("ือ", "ㅡㅏ"),
    shape("อะ", "ㅓ", "never"), shape("อย", "ㅓㅣ", "never"), shape("อ", "ㅓ"), shape("ิ", "ㅓ", "must"), shape("าะ", "ㅗ", "never"), shape("า", "ㅏㅗ", "never"),
    shape("ะ", "ㅔ", "never"), shape("ย", "ㅓㅣ", "never"), shape("ว", "ㅔㅜ", "never"), shape("", "ㅔ"),
  ],
  แ: [shape("ะ", "ㅐ", "never"), shape("ว", "ㅐㅜ", "never"), shape("", "ㅐ")],
  โ: [shape("ะ", "ㅗ", "never"), shape("ย", "ㅗㅣ", "never"), shape("", "ㅗ")],
  ไ: [shape("ย", "ㅏㅣ", "never"), shape("", "ㅏㅣ", "never")],
  ใ: [shape("", "ㅏㅣ", "never")],
};

const CONSONANT = /[\u0e01-\u0e2e]/;
/** 닿소리 뒤에 놓여 그 닿소리를 첫소리로 만드는 글자다. */
const SIGN = /[\u0e30-\u0e39]/;
const PRE = "เแโไใ";
/** 두 닿소리가 함께 첫소리가 되는 짝이다. */
const BLEND = /^(?:[กขคตปผพผบฟ]ร|[กขคปผพบฟ]ล|ดร|ทร|[กขค]ว)$/;
/** ห 뒤에서는 뒤 글자만 소리 난다. */
const LED = /^ห[งญนมยรลว]$/;

/** 이 자리의 닿소리가 뒤의 홀소리를 거느리는지 본다. */
const carries = (text: string, at: number): boolean =>
  CONSONANT.test(text[at] ?? "") && (SIGN.test(text[at + 1] ?? "") || text.startsWith("รร", at + 1) || (text[at + 1] === "อ" && !SIGN.test(text[at + 2] ?? "")) || (text[at + 1] === "ว" && CONSONANT.test(text[at + 2] ?? "") && !carries(text, at + 2)));

/** 이 자리에서 새 글자의 첫소리가 시작하는지 본다. */
const starts = (text: string, at: number): boolean =>
  carries(text, at) || ((BLEND.test(text.slice(at, at + 2)) || LED.test(text.slice(at, at + 2))) && carries(text, at + 1));

/** 홀소리 글자 없이 닿소리 둘이 이어지면 사이에 「오」 가 난다. 낱말 가운데서는 이 짝과 ง 받침만 믿는다. */
const CLOSED_PAIRS = ["สม", "ชม", "พร", "มน", "ตน"];

/**
 * 남은 글을 끝까지 소리로 나눈다. 가를 수 없으면 null 이다.
 * 받침일 수도 뒤 글자의 첫소리일 수도 있는 자리는 콧소리일 때만 받침으로 읽는다. `native` 면 그 밖의 소리도 받침으로 읽는다.
 */
function speak(text: string, native: boolean, at = 0): Spoken[] | null {
  if (at === text.length) return [];
  const pre = PRE.includes(text[at]!) ? text[at]! : "";
  const from = at + pre.length;
  const two = text.slice(from, from + 2);
  // 앞에 놓는 홀소리 뒤의 겹첫소리는 그 뒤에 홀로 남는 글자가 없을 때만 겹첫소리다.
  // `พรรณ` 의 พร 는 겹첫소리가 아니다. รร 가 홀소리다.
  const blended = LED.test(two) || (BLEND.test(two) && !text.startsWith("รร", from + 1) && (two[1] !== "ว" || (pre === "" ? /[\u0e31\u0e32]/ : CONSONANT).test(text[from + 2] ?? "")));
  for (const onset of blended ? [two, two[0]!] : [two.slice(0, 1)]) {
    if (!CONSONANT.test(onset)) return null;
    const rest = from + onset.length;
    // `เฉลิม` 처럼 앞에 놓은 홀소리가 둘째 닿소리에 붙는 꼴은 글자만 보고 알 수 없다.
    if ("เแโ".includes(pre) && pre !== "" && onset.length === 1 && "ฉสถผขฝ".includes(onset) && "งนมยรลว".includes(text[rest] ?? "-") && carries(text, rest)) return null;
    for (const { after, vowels, coda } of SHAPES[pre]!) {
      if (!text.startsWith(after, rest)) continue;
      const end = rest + after.length;
      // 홀소리 글자가 남으면 이 닿소리는 겹첫소리가 아니다(`โบรา` 는 「보라」 다).
      if (after === "" && SIGN.test(text[end] ?? "")) continue;
      // 꼴의 끝에 놓인 닿소리가 뒤의 홀소리를 거느리면 이 꼴이 아니다.
      if (after !== "" && CONSONANT.test(after.at(-1)!) && starts(text, end - 1) && after !== "รร") continue;
      // `ดอกรัก` 의 ก 은 받침인데 `กร` 겹첫소리로도 읽힌다. 가를 수 없다.
      if (coda !== "never" && BLEND.test(text.slice(end, end + 2)) && starts(text, end) && !carries(text, end)) return null;
      const closing = coda !== "never" && CONSONANT.test(text[end] ?? "") && !starts(text, end) && !(text.length - end === 2 && CONSONANT.test(text[end + 1]!));
      if (closing) {
        const tail = CODAS[text[end]!];
        if (tail === undefined) return null;
        const next = text[end + 1];
        // 터짐소리 받침 바로 뒤에 닿소리가 오면 그 받침이 다음 글자의 첫소리이기도 하다. `รัตนา` 는 「랏나」 가 아니라 「랏따나」 다.
        if (next !== undefined && !native && (text[end] === "ร" || (CONSONANT.test(next) && !NASALS.includes(text[end]!) && CODAS[next] !== tail))) return null;
        const more = speak(text, native, end + 1);
        return more === null ? null : [{ onset, vowels, coda: tail }, ...more];
      }
      if (coda === "must") continue;
      const more = speak(text, native, end);
      return more === null ? null : [{ onset, vowels, coda: "" }, ...more];
    }
  }
  return pre === "" ? bare(text, native, at) : null;
}

/** 홀소리 글자가 없는 닿소리에서 시작한다. 뒤 글자를 받침으로 거느리면 「오」, 홀로 서면 「아」 다. */
function bare(text: string, native: boolean, at: number): Spoken[] | null {
  const [first, second] = [text[at]!, text[at + 1]];
  if (second === undefined) return null;
  const left = text.length - at;
  const run = /^[\u0e01-\u0e2e]+/.exec(text.slice(at))![0].length;
  const closed = (length: number): Spoken[] | null => {
    const [onset, tail] = [text.slice(at, at + length - 1), CODAS[text[at + length - 1]!]];
    const more = tail === undefined ? null : speak(text, native, at + length);
    return more === null ? null : [{ onset, vowels: "ㅗ", coda: tail! }, ...more];
  };
  const open = (): Spoken[] | null => {
    const more = speak(text, native, at + 1);
    return more === null ? null : [{ onset: first, vowels: "ㅏ", coda: "" }, ...more];
  };
  if (left === 2) return closed(2);
  if (left === 3 && run === 3) return LED.test(first + second) || BLEND.test(first + second) ? closed(3) : open();
  if (run === 1 || starts(text, at + 1)) return open();
  if (second === "ง" || CLOSED_PAIRS.includes(first + second)) return closed(2);
  return null;
}

/** 소리를 한글로 적는다. 첫소리 ง 은 표기법의 표대로 「응」 을 따로 적는다(`งาม` 응암). 받침 ง 은 ㅇ 이다. */
function write(spoken: readonly Spoken[]): string {
  let out = "";
  for (const { onset, vowels, coda } of spoken) {
    const led = LED.test(onset);
    const [front, back] = [ONSETS[led ? onset[1]! : onset[0]!]!, led ? undefined : onset[1]];
    let lead = front;
    if ((led ? onset[1] : onset[0]) === "ง") out += "응";
    if (back === "ร" || back === "ล") {
      // 겹첫소리의 앞소리는 「으」 를 붙여 따로 적는다. ล 앞에서는 ㄹ 받침까지 붙는다.
      out += compose(front, "ㅡ", back === "ล" ? "ㄹ" : "");
      lead = "ㄹ";
    } else if (!led && /[ลฬ]$/.test(onset) && out !== "") {
      // 홀소리 사이의 ล 은 ㄹ 을 겹쳐 적는다.
      const doubled = withTail(out.at(-1)!, "ㄹ");
      if (doubled !== null) out = out.slice(0, -1) + doubled;
    }
    const [head, ...others] = [...vowels];
    const vowel = lead === "y" ? (WITH_Y[head!] ?? head!) : lead === "w" || back === "ว" ? (WITH_W[head!] ?? head!) : head!;
    const letters = [compose(lead === "y" || lead === "w" ? "ㅇ" : lead, vowel), ...others.map((one) => compose("ㅇ", one))];
    if (coda !== "") letters.push(withTail(letters.pop()!, coda)!);
    out += letters.join("");
  }
  return out;
}

const TONES = /[\u0e47-\u0e4b]/g;

/** 영어에서 온 말의 꼴이다. 끝소리를 줄여 적어 규칙대로 읽으면 다른 말이 된다. */
const LOAN: readonly RegExp[] = [
  // 태국 말의 끝에서는 ส์·ค์ 가 หงส์·องค์ 처럼 ง 뒤에만 온다.
  /[^ง][สค]์$/, /[ซดฟชบปกพ]์$/, /[\u0e47-\u0e4b][^\u0e31-\u0e39]?.?[ทต]์/, /[สกลปฟ][ทต]์$/, /[รลสซ]์[กขคจฉชซดตทธบปพฟสศ]/, /เ.ียร์$/, /แ.ร์$/, /ล์ม$/, /ช$/,
  // `โค้ก`·`พีท`·`โน้ต` 처럼 긴소리 뒤의 터짐소리다. ค 로 끝나는 태국 말은 โชค·นาค·ภาค 뿐이다.
  /[\u0e35\u0e39]ท$/, /^[เแโ].{1,2}[\u0e49\u0e4a][กคทต]$/, /^(?!(?:โช|นา|ภา)ค$).*ค$/,
];

/** 태국 말이지만 적은 대로 읽지 않는 꼴이다. 소리 나는 대로 고쳐 적는다. `.` 은 글자가 끊기는 자리다. */
const STEMS: readonly (readonly [RegExp, string])[] = [
  // 끝에 붙은 ิ·ุ 는 소리 나지 않는다(`ชาติ` 찻, `ธาตุ` 탓, `วุฒิ` 웃, `สมโชติ` 솜촛).
  [/(ชา|ญา|ธา|บั|โช)ต[ิุ]$/, "$1ต"], [/วุฒิ$/, "วุฒ"], [/ทธ$/, "ท"],
  // จน์ 는 통째로 소리 나지 않고 앞의 ญ 이 받침이다(`กาญจน์` 깐). `กาญจนา` 는 깐짜나 그대로다.
  [/ญจน์/, "ญ."],
  // 적히지 않은 「아」 가 앞에 끼는 말(`เจริญ` 짜런, `เสน่ห์` 사네)과 ห 가 소리 나지 않는 말(`พรหม` 프롬)이다.
  [/^เจริญ/, "จะเริน."], [/(.)เจริญ/, "$1.จะเริน."], [/^เสน่ห/, "สะเน่.ห"], [/พรหม$/, "พรม"], [/^พรหม(?=ิ)/, "พรม.ม"],
  // 본명의 앞에 붙어 「아」 를 하나 더 내는 말이다. `ณัฐพล` 은 「낫폰」 이 아니라 「낫타폰」 이다.
  [/^ณัฐ(?=[กนพรวล])/, "นัด.ทะ"], [/^ศุภ(?=[\u0e01-\u0e2e])/, "สุบ.พะ"], [/^นพ(?=[\u0e01-\u0e2e\u0e40-\u0e44])/, "นบ.พะ"], [/^รัช(?=[กดนพวม])/, "รัด.ชะ"],
  [/^สุร(?=[\u0e01-\u0e2e\u0e40-\u0e44])/, "สุระ"], [/^วร(?=[\u0e01-\u0e22\u0e24-\u0e2e\u0e40-\u0e44])/, "วอระ"], [/^อร(?=[\u0e01-\u0e2c\u0e2e])/, "ออระ"], [/^เ([สย])าว(?=[\u0e01-\u0e2e])/, "เ$1าวะ"],
  [/^(ศิ|ปิ)([วย])(?=[\u0e01-\u0e2e])/, "$1.$2ะ"], [/^จักร(?=[\u0e01-\u0e2e])/, "จัก.กระ"], [/^ฉัตร(?=[\u0e01-\u0e2e])/, "ฉัด."], [/^เพชร(?=ร)/, "เพด.ชะ"], [/^เพชร(?=[\u0e01-\u0e2e])/, "เพด."], [/นุช$/, "นุต"], [/^ชัช(?=[พวน])/, "ชัด.ชะ"],
  [/^กนก(?=[\u0e01-\u0e2c\u0e2e])/, "กะนก."], [/^กมล(?=[\u0e01-\u0e2c\u0e2e])/, "กะมน."], [/เกียรติ(?=[\u0e01-\u0e2e])/, "เกียด.ติ."], [/เกียรติ$/, "เกียด"],
  // รร 뒤의 ณ 은 받침이면서 다음 글자의 첫소리다(`วรรณา` 완나).
  [/รรณ(?=[\u0e30-\u0e39])/, "ัน.น"], [/ักษณ์$/, "ัก"], [/^เฉลิม/, "ฉะเลิม."], [/^เกษม/, "กะเสม."],
  [/(เด|รา)ช$/, "$1ต"], [/(เด|รา)ช(?=น์$)/, "$1ต"], [/^จริ/, "จิ"], [/ศรี/, "สี"], [/^ทร(?=[าง])/, "ซ"], [/^สร(?=้าง|้อย)/, "ส"],
  [/^ธน(?=[\u0e01-\u0e2e])/, "ธะนะ"], [/^(ธี|วี)ร(?=[\u0e01-\u0e2e\u0e40-\u0e44])/, "$1ระ"], [/^พัชร(?=[าี])/, "พัชชะร"], [/^ภัทร(?=[าี])/, "พัดทะร"], [/^ภัทร(?=[\u0e01-\u0e2e])/, "พัด.ทะระ."], [/^รัตนา/, "รัดตะนา"], [/^วาสนา/, "วาดสะนา"],
  // 이름 끝의 วดี 는 「와디」 다. 앞의 า 와 붙여 `าว`(아오)로 읽지 않는다. 앞의 규칙이 뒤 글자를 보므로 맨 끝에 둔다.
  [/(.)วดี$/, "$1.วะดี"],
];

/** 소리 나지 않는 글자를 뺀 글이다. 영어에서 온 말이라 규칙으로 읽으면 틀리는 꼴이면 null 이다. */
function voiced(word: string): string | null {
  const native = STEMS.reduce((text, [from, to]) => text.replace(from, to), word).replace(/\.$/, "");
  if (LOAN.some((shape) => shape.test(native))) return null;
  return native
    .replace(/^เ(.)ย์$/, "เ$1\u0e00")
    // 소리를 지운 글자(`ศักดิ์ชัย` 의 ดิ์) 앞의 닿소리는 받침이다. 뒤 글자로 넘어가지 않는다.
    .replace(/(?:[ทตด]ร|[\u0e01-\u0e2e])[\u0e34\u0e38]?\u0e4c/g, ".")
    .replace(/\.+$/, "")
    .replace(TONES, "")
    .replace(/([\u0e31\u0e34\u0e38]|^เ.)([ตท])ร$|(\u0e31)(ก)ร$/, "$1$2$3$4")
    .replaceAll("ำ", "\u0e31ม");
}

/** 규칙으로만 옮긴다. 자신 없는 꼴이면 null 이다. */
export function soundOutThai(word: string): string | null {
  // `ลูก` (아이, 열매)은 다른 말 앞에 붙어 별명을 만든다.
  const child = /^ลูก(?=.)(.+)$/.exec(word);
  if (child !== null) {
    const rest = soundOutThai(child[1]!);
    return rest === null ? null : `룩${rest}`;
  }
  const text = voiced(word);
  if (text === null) return null;
  // 성조 부호가 있으면 산스크리트 말이 아니다. 그런 말의 받침은 뒤 글자로 넘어가지 않는다(`ผักบุ้ง`).
  const native = /[\u0e48-\u0e4b]/.test(word);
  // `เมย์` 는 「메이」 다. 위에서 지운 ย์ 자리에 표지를 남겨 두었다.
  if (text.endsWith("\u0e00")) {
    const lead = speak(text.slice(0, -1).replaceAll(".", ""), native);
    return lead === null || lead.length === 0 ? null : `${write(lead)}이`;
  }
  const parts = text.split(/\.+/).map((part) => speak(part, native));
  return parts.some((part) => part === null || part.length === 0) ? null : write(parts.flatMap((part) => part!));
}

/** 성조 부호를 빼면 같은 별명이 하나로 모인다. ็ 도 뺀다. */
export const plainThai = (word: string): string => word.replace(TONES, "");

let names: ReadonlyMap<string, readonly string[]> | undefined;

/** 별명 목록과 본명 목록에서 찾는다. */
function listedOf(word: string): readonly string[] {
  const toned = TONED_NICKNAMES.get(word);
  if (toned !== undefined) return toned;
  names ??= new Map([...THAI_NICKNAMES, ...THAI_REAL_NAMES].map(([thai, hangul]) => [plainThai(thai), hangul]));
  return names.get(plainThai(word)) ?? [];
}

/** 된소리로 적은 한글이 뜻을 모르고 보내면 곤란한 말이 되면 거센소리로 적은 꼴을 함께 낸다. `ป้อง` 은 「뽕」 과 「퐁」 이다. */
const SOFTER: Readonly<Record<number, number>> = { 1: 15, 4: 16, 8: 17, 13: 14 };
const softer = (hangul: string): string =>
  [...hangul].map((one) => {
    const at = one.charCodeAt(0) - 0xac00;
    const lead = SOFTER[Math.floor(at / 588)];
    return lead === undefined ? one : String.fromCharCode(0xac00 + lead * 588 + (at % 588));
  }).join("");

interface Read {
  hangul: string;
  by: HangulBy;
}

function readWord(word: string): Read[] {
  const listed = listedOf(word).map((hangul): Read => ({ hangul, by: "list" }));
  const sound = READABLE.test(word) ? soundOutThai(word) : null;
  // 소리대로 옮긴 것과 같으면 한국 이름이라고 하지 않는다. `มีนา` 는 태국 이름이기도 하다.
  const korean = koreanOf(plainThai(word)).map((hangul): Read => ({ hangul, by: hangul === sound ? "sound" : "korean" }));
  if (listed.length > 0) return [...listed, ...korean];
  const sounded: Read[] = sound === null ? [] : [sound, ...(readsRude(sound) ? [softer(sound)] : [])].map((hangul) => ({ hangul, by: "sound" }));
  // 한 글자 이름은 태국 별명일 때가 많고 두 글자가 넘으면 한국 이름일 때가 많다.
  if (korean[0] === undefined || korean[0].hangul.length === 1) return [...sounded, ...korean];
  // 성까지 한국 이름이면 소리대로 적은 것은 덧붙이지 않는다.
  return korean[0].hangul.length > 2 ? korean : [...korean, ...sounded];
}

/** 목록에 있는 한국 이름이다. 성을 붙여 적었으면 성까지 읽는다(`คิมจีมิน`). 태국에서 굳은 적기면 성만 적은 것도 읽는다. */
function koreanOf(word: string): string[] {
  const alone = givenOfThai(word).slice(0, 2);
  if (alone.length > 0) return [...alone];
  for (let at = 2; at < word.length - 2; at += 1) {
    const [surname, given] = [surnameOfThai(word.slice(0, at))[0], givenOfThai(word.slice(at)).filter((one) => one.length === 2)];
    if (surname !== undefined && given.length > 0) return given.slice(0, 2).map((one) => surname + one);
  }
  const surname = SURNAME_SPELLINGS[word];
  return surname === undefined ? [] : [surname];
}

/** 숫자와 반복 부호와 홀소리를 품은 글자(ฤ, ฦ)는 읽지 않는다. ฤ 가 든 이름은 목록에 있을 때만 읽는다. */
const READABLE = /^[\u0e01-\u0e23\u0e25\u0e27-\u0e2e\u0e30-\u0e39\u0e40-\u0e44\u0e47-\u0e4c]+$/;

/** 태국 글자가 아닌 글자가 있거나 읽지 못하면 null 이다. 띄어 쓴 낱말은 따로 옮겨 붙인다. */
export function readThai(typed: string): HangulGuess | null {
  // NFKC 는 ำ 를 두 글자로 가른다.
  const words = typed.normalize("NFC").split(/[\s\u200b\u00b7-]+/).filter(Boolean);
  if (words.length === 0 || words.some((word) => !READABLE.test(word) && listedOf(word).length === 0)) return null;
  let reads: Read[] = [];
  if (words.length === 2) {
    const [surname] = surnameOfThai(plainThai(words[0]!));
    if (surname !== undefined) reads = givenOfThai(plainThai(words[1]!)).slice(0, 2).map((given) => ({ hangul: surname + given, by: "korean" }));
  }
  if (reads.length === 0) {
    const each = words.map(readWord);
    if (each.some((one) => one.length === 0)) return null;
    reads = each.length === 1 ? each[0]! : [{ hangul: each.map(([one]) => one!.hangul).join(""), by: each.every(([one]) => one!.by === "list") ? "list" : "sound" }];
  }
  const kept = reads.filter(({ hangul }, at) => reads.findIndex((one) => one.hangul === hangul) === at).slice(0, MAX_OPTIONS);
  return { options: kept.map(({ hangul }) => hangul), by: kept.map(({ by }) => by) };
}

/**
 * 로마자로 친 이름이다. 한국 이름과 영어 이름 목록에 있으면 그대로 두고 소리로 지어야 하는 낱말만 태국 이름으로 읽는다.
 * 짧은 별명은 영어에서 온 것도 많아(`Sun`) 영어 소리도 곁에 둔다. h 를 붙여 적은 것은 태국식이라 영어 소리를 내지 않는다.
 */
function readRoman(typed: string): HangulGuess | null {
  const english = hangulOfEnglish(typed);
  if (english === null || english.by[0] !== "sound") return english;
  const listed = ROMAN_NICKNAMES.get(typed.trim().toLowerCase());
  if (listed !== undefined) return { options: [listed], by: ["list"] };
  const words = typed.trim().split(/[\s-]+/).map((word) => {
    const read = hangulOfEnglish(word);
    if (read === null || read.by[0] !== "sound") return { read: read?.options[0], thai: undefined };
    const spoken = speakRomanThai(word.toLowerCase());
    return { read: read.options[0], thai: spoken === null ? undefined : write(spoken) };
  });
  if (words.every(({ thai }) => thai === undefined) || words.some(({ read }) => read === undefined)) return english;
  const thai = words.map((one) => one.thai ?? one.read!).join("");
  const beside = [...thai].length <= 2 && !/[ptk]h/i.test(typed) ? english.options : [];
  const options = [...new Set([thai, ...(readsRude(thai) ? [softer(thai)] : []), ...beside])].slice(0, MAX_OPTIONS);
  return { options, by: options.map((one) => english.by[english.options.indexOf(one)] ?? "sound") };
}

/** 태국어 화면이 받는 이름이다. 태국 글자가 아니면 로마자로 읽는다. */
export const hangulOfThai = (typed: string): HangulGuess | null => readThai(typed) ?? readRoman(typed);

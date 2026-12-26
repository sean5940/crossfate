/**
 * 1,000원 소원지에 걸 수 있는 글인지 본다. 순수 함수라 화면과 서버가 함께 부르고 막는 것은 서버다.
 * 거절한 글은 어디에도 남기지 않는다. 새벽 청소가 끌어오는 `settle.ts` 도 쓰므로 상대 경로만 쓴다.
 *
 * 뒤돌아보는 정규식은 쓰지 않는다. iOS 16.4 보다 낮은 Safari 는 그 글자가 든 파일을 통째로 못 읽는다.
 * 욕설 목록은 짧게 둔다. 펴지는 글은 운영자가 읽고 접힌 글은 신고를 받는다. 멀쩡한 소원을 막는 쪽이 더 나쁘다.
 */
import lines from "../../content/wish/lines.ko.json";
import { needsCare } from "../../lib/bell/care";
import { tidyOwnWish, visibleLetters } from "../../lib/bell/own-wish";
import { WISH_LETTERS } from "../../lib/wish/product";

/** `care` 는 죽고 싶다는 뜻의 말, `sick_open` 은 펴서 걸 글에 든 병 이야기다. */
export type WishTextRefusal = "empty" | "too_long" | "care" | "contact" | "rude" | "sick_open";
export type WishTextCheck = { ok: true; body: string } | { ok: false; code: WishTextRefusal };

const READY: ReadonlySet<string> = new Set([...lines.zodiac.flat(), ...lines.home]);

/** 미리 지어 둔 서른아홉 문장 가운데 하나와 똑같은가. 이 글은 읽지 않고 바로 편다. */
export function isReadyLine(body: string): boolean {
  return READY.has(body);
}

/** 표가 받는 글의 끝이다. 겹쳐 붙는 부호는 눈에 한 글자로 보여도 얼마든지 길어진다. */
const STORED_LETTERS = 400;

const LINK = /https?:|www\.|\S@\S|[\p{L}\p{N}-]\.(?:com|net|org|kr|me|ly|io|co|gg|app|shop|xyz|info|link|page|site|biz|tv|be|gl|to|cc|jp|cn)(?![a-z])/iu;
const BETWEEN_DIGITS = /(\d)[\s./\p{Pd}\u2212()\u00b7\uff65\u30fb]+(?=\d)/gu;
/** 해가 네 자리인 날짜다. 수능 날처럼 적는 것이라 연락처로 세지 않는다. 앞뒤에 숫자가 더 이어지면 전화번호일 수 있어 날짜로 보지 않는다. */
const DATE = /(\d[\s.\p{Pd}/]*)?(?:19|20)\d{2}\s*[.\p{Pd}/]\s*(?:0?[1-9]|1[0-2])\s*[.\p{Pd}/]\s*(?:0?[1-9]|[12]\d|3[01])(?![.\p{Pd}/]?\d|[\s.\p{Pd}/]*\d{3})/gu;

/** 끝이 0 으로 이어지는 큰돈이다. 앞에 다른 숫자가 이어지면 전화번호일 수 있어 돈으로 보지 않는다. */
const MONEY = /(\d[\s.\p{Pd}/]*)?[1-9]\d{0,3}0{4,}(?=\s?원)/gu;

/** 눈에 보이지 않거나 앞 글자에 겹쳐 붙는 글자다. 막히는 말 사이에 끼워 넣을 수 있어 뺀 뒤에 본다. */
const HIDDEN = /\p{Cf}|\u034f|\u115f|\u1160|\u3164|\uffa0|[\ufe00-\ufe0f]|\u20e3/gu;

/** 욕이 아닌데 욕과 글자가 겹치는 말이다. 먼저 빼고 본다. */
const RUDE_FINE = [
  /[수정입임동즉]시\s?발[표령행매송]/g,
  // 「공시발표」 처럼 붙여 쓴 시험 발표다. 「시발 표정」 을 붙여 쓴 것은 욕이다.
  /시발표(?!정)|날씨발표/g,
  /솜씨\s?발휘/g,
  /(?:우리|내|제|(?:고양|호랑|원숭|거북)이)\s?새끼야?/g,
  /(?:무지|번|조|베|안|날)개같은/g,
  /건강간|환자위|혼자위|병신경|질병신고/g,
  /(?:성폭행|강간)[이도]?\s?없/g,
];
const RUDE = [
  /[씨씌쒸]\d?[발팔벌](?!아)|(?:^|[^\d다역택잠])시\d?발(?!점|역|택시|지)|씹(?:새|할|년|놈|창|덕)|썅|쌍(?:년|놈)|[ㅅㅆ]ㅂ|ㅂㅅ|ㅄ|ㅈㄹ/,
  /병\d?신(?!년)|지랄|좆|존나|니[애에]미|느금마|엠창|뒈[져지]|호로자식|미친(?:년|놈|새끼)/,
  /(?:개|씹|놈의|호로)새끼|[이저그]새끼(?!손|발|줄|고양|강아|오리)|새끼야|개같은|죽여버/,
  /섹스|야동|포르노|강간|성폭행|창녀|자위(?!대|권)|발기부전|조건만남/,
  /\b(?:fuck\w*|shit\w*|bitch\w*|asshole|cunt|porn\w*|sex)\b/i,
];

const SICK = /수술|항암|(?:^|[^가편])입원(?!서)|퇴원|병원|투병|완치|치매|우울증|검진|암\s*(?:투병|치료|완치|판정)/;

function isRude(text: string): boolean {
  return [text, text.replace(/[\p{P}\p{S}]/gu, "")].some((one) => {
    const rest = RUDE_FINE.reduce((left, fine) => left.replace(fine, " "), one);
    return RUDE.some((word) => word.test(rest));
  });
}

export function checkWishText(raw: string, openWanted: boolean): WishTextCheck {
  const refuse = (code: WishTextRefusal): WishTextCheck => ({ ok: false, code });
  const body = tidyOwnWish(raw);
  if (body === "") return refuse("empty");
  if ([...body].length > STORED_LETTERS || visibleLetters(body).length > WISH_LETTERS) return refuse("too_long");
  const seen = body.replace(HIDDEN, "");
  if (needsCare(seen)) return refuse("care");

  const plain = seen.normalize("NFKC").replace(HIDDEN, "");
  const alone = (all: string, before?: string) => (before === undefined ? "수" : all);
  if (LINK.test(plain) || /\d{7}/.test(plain.replace(DATE, alone).replace(MONEY, alone).replace(BETWEEN_DIGITS, "$1"))) return refuse("contact");
  // 「ㅅㅂ」 같은 낱자는 NFKC 가 다른 글자로 바꾼다. 바꾸기 전 글도 함께 본다.
  if ([seen, plain].some(isRude)) return refuse("rude");
  if (openWanted && SICK.test(plain)) return refuse("sick_open");
  return { ok: true, body };
}

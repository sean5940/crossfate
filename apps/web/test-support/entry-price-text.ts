// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// luck-deep 진입 글과 결제 화면 가격 칸 글에서 금액 글을 읽는다. 서버 전용 모듈을 끌어오지 않는 순수 함수라 단위 시험이 된다.
// 금액 글을 가격 표기 함수로 만들지 않는다. 같은 함수끼리 견주면 틀린 금액도 통과한다.

const PRICE_SLOT = "{price}";

/**
 * 진입 글에서 틀의 `{price}` 대신 들어간 금액 글을 읽는다.
 * 틀에 `{price}` 가 없거나 글이 틀의 앞뒤 글과 맞지 않으면 null 이다.
 */
export function priceInEntryLabel(template: string, label: string): string | null {
  const slotAt = template.indexOf(PRICE_SLOT);
  if (slotAt === -1) return null;
  const prefix = template.slice(0, slotAt);
  const suffix = template.slice(slotAt + PRICE_SLOT.length);
  if (label.length < prefix.length + suffix.length) return null;
  if (!label.startsWith(prefix) || !label.endsWith(suffix)) return null;
  return label.slice(prefix.length, label.length - suffix.length);
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) return String.fromCodePoint(Number.parseInt(body.slice(2), 16));
    if (body.startsWith("#")) return String.fromCodePoint(Number.parseInt(body.slice(1), 10));
    return NAMED_ENTITIES[body.toLowerCase()] ?? whole;
  });
}

/**
 * 결제 화면 가격 칸 글에서 금액 글만 뗀다. 엔티티를 풀고 첫 ` · ` 앞만 남긴 뒤
 * 끝의 괄호 한 덩어리를 떼어 다듬는다. 칸이 없으면(null) null 이다.
 */
export function amountOfPriceCell(text: string | null): string | null {
  if (text === null) return null;
  const head = decodeEntities(text).split(" · ")[0] ?? "";
  return head.replace(/\s*\([^()]*\)\s*$/, "").trim();
}

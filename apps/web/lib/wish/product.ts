/**
 * 1,000원 소원지의 상품 값이다. 아무것도 가져오지 않는 순수 모듈이라 화면과 서버와 새벽 청소가 함께 쓴다.
 *
 * `ProductId`(리포트 상품)에는 넣지 않는다. 넣으면 이미 알린 약관의 가격 목록에 소원지가 끼어든다.
 * 시각은 모두 한국 시각이다.
 */

/** 구매 표와 결제의 `customData` 에 적는 상품 아이디다. */
export const WISH_PRODUCT = "bell-wish";
export const WISH_PRICE = 1000;
/** 결제창과 카드 전표에 나오는 이름이다. 소원은 싣지 않는다. */
export const WISH_ORDER_NAME = "소원지 1장 걸기";
/** 눈에 보이는 글자로 센 한도다. */
export const WISH_LETTERS = 40;

/** 파는 첫 순간이다. 이때부터 약관과 환불 정책 화면에 `WISH_TERMS_START` 의 새 판이 미리 보인다. 더 당기면 동의받을 글이 없다. */
export const WISH_SALE_START = new Date("2026-12-30T00:00:00+09:00");
/**
 * 소원지 기준이 든 약관·환불 정책·개인정보처리방침의 새 판이 모두에게 적용되는 순간이다.
 * `lib/legal.ts` 의 두 적용일과 같은 날이다. 이 파일은 아무것도 가져오지 않으므로 값을 적고 시험이 견준다.
 */
export const WISH_TERMS_START = new Date("2027-01-08T00:00:00+09:00");
/** 이 순간부터 팔지 않는다. */
export const WISH_SALE_END = new Date("2027-02-14T23:00:00+09:00");
/** 이 순간부터 결제된 것은 걸지 않는다. 닫기 직전에 연 결제창을 기다려 주는 끝이다. */
export const WISH_PAID_UNTIL = new Date("2027-02-15T00:30:00+09:00");
/** 이 순간부터는 확인이 늦게 된 것도 걸지 않는다. 15일에 걸어야 21일까지 이레를 채운다. */
export const WISH_HANG_UNTIL = new Date("2027-02-16T00:00:00+09:00");
/** 소원줄을 걷는 순간이다. 정월대보름(2월 21일) 밤이 끝나는 때다. */
export const WISH_LINE_END = new Date("2027-02-22T00:00:00+09:00");
/** 이 순간부터 새벽 청소가 글과 기록을 지운다. 소유 쿠키도 이때까지 둔다. */
export const WISH_ERASE_AT = new Date("2027-02-28T00:00:00+09:00");

/** 새 판이 모두에게 적용되기 전인가. 그때 사는 사람에게는 새 판을 먼저 적용하는 데 따로 동의를 받는다. */
export function needsEarlyTerms(at: Date): boolean {
  return at.getTime() < WISH_TERMS_START.getTime();
}

export interface WishWhom {
  no: number;
  /** 고르는 칸의 글이다. */
  name: string;
  /** 소원지의 제목이다. */
  title: string;
}

/** 누구 앞으로 거는지다. 번호가 표에 저장되므로 차례를 바꾸지 않는다. */
export const WISH_WHOMS: readonly WishWhom[] = [
  { no: 1, name: "나", title: "스스로에게 건 소원" },
  { no: 2, name: "엄마", title: "엄마 앞으로 건 소원" },
  { no: 3, name: "아빠", title: "아빠 앞으로 건 소원" },
  { no: 4, name: "할머니", title: "할머니 앞으로 건 소원" },
  { no: 5, name: "할아버지", title: "할아버지 앞으로 건 소원" },
  { no: 6, name: "짝꿍", title: "짝꿍 앞으로 건 소원" },
  { no: 7, name: "아이", title: "아이 앞으로 건 소원" },
  { no: 8, name: "친구", title: "친구 앞으로 건 소원" },
  { no: 9, name: "우리 집", title: "우리 집 소원" },
];

export function isWishWhom(value: unknown): value is number {
  return WISH_WHOMS.some(({ no }) => no === value);
}

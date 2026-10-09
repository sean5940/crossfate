/**
 * 결제창에 넘길 구매자 정보(이름·휴대폰 번호·이메일) 확인.
 *
 * KG이니시스 V2 는 이름·휴대폰 번호·이메일이 없으면 결제창 호출 자체를 400 으로
 * 거절한다. 포트원이 한 번 더 걸러 주므로 여기서는 눈에 띄는 오타만 막는다.
 */
export function isCheckoutEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** 앞뒤 공백을 뗀 이름이 1~30자인지 본다. */
export function isCheckoutName(value: string): boolean {
  const length = [...value.trim()].length;
  return length >= 1 && length <= 30;
}

/**
 * 하이픈·공백을 지우고 숫자만 남긴다. 결제창에는 이 값을 넘긴다.
 * 브라우저 자동 완성이 국가 번호(+82)를 붙여 채우면 앞자리 0 으로 되돌린다.
 */
export function normalizeCheckoutPhone(value: string): string {
  return value.replace(/[\s-]/g, "").replace(/^\+820?/, "0");
}

/** 국내 휴대폰 번호(010·011·016·017·018·019로 시작하는 10~11자리)인지 본다. */
export function isCheckoutPhone(value: string): boolean {
  return /^01[016789]\d{7,8}$/.test(normalizeCheckoutPhone(value));
}

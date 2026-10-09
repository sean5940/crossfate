/**
 * 결제창에 넘길 구매자 이메일 확인.
 *
 * KG이니시스 V2 는 이메일이 없으면 결제창 호출 자체를 400 으로 거절한다.
 * 포트원이 한 번 더 걸러 주므로 여기서는 눈에 띄는 오타만 막는다.
 */
export function isCheckoutEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

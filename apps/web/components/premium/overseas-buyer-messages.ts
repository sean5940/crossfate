/**
 * 해외 판매 결제 구획의 구매자 칸 문구다. 해외 판매는 en·ko 두 언어에서만 열리므로
 * ui.json(아홉 언어가 같은 키를 지킨다)에 넣지 않고 여기 둔다.
 *
 * - 휴대폰 칸 라벨·오류: KG이니시스 해외카드 판매는 국가 번호를 붙인 해외 번호를 받는다.
 * - 구매자 칸 아래 안내(`OVERSEAS_CUSTOMER_HELP_*`): 엑심베이 판매처럼 전화 칸이 없는 화면이 쓴다.
 *   국내 안내(`paywall.customerHelp`)에서 휴대폰 번호만 뺐다. 지금 판매 제안은 엑심베이 갈래를 내지 않는다.
 * 이름·휴대폰·이메일은 브라우저가 결제창 요청에만 싣고 우리 서버로 보내지 않는다.
 */
export const OVERSEAS_CUSTOMER_HELP_EN =
  "The name above appears on your payment history and receipt. Your name and email go only to the payment provider and are not stored by this service.";

export const OVERSEAS_CUSTOMER_HELP_KO =
  "결제 내역과 영수증에는 위 이름이 표시돼요. 이름과 이메일은 결제대행사에만 전달되고 이 서비스에는 저장하지 않아요.";

export const OVERSEAS_PHONE_LABEL_EN = "Mobile phone number (with country code)";
export const OVERSEAS_PHONE_LABEL_KO = "휴대폰 번호(국가 번호 포함)";

export const OVERSEAS_PHONE_INVALID_EN = "Please check the phone number. Example: +1 415 555 0123";
export const OVERSEAS_PHONE_INVALID_KO = "휴대폰 번호를 확인해 주세요. 예: +1 415 555 0123";

/** en 이면 영어, 그 밖의 언어는 한국어다(판매 문구와 같은 규칙). */
export function getOverseasCustomerHelp(locale: string): string {
  return locale === "en" ? OVERSEAS_CUSTOMER_HELP_EN : OVERSEAS_CUSTOMER_HELP_KO;
}

/** 해외 판매 휴대폰 칸의 라벨과 오류 문구. en 이면 영어, 그 밖은 한국어다. */
export function getOverseasPhoneMessages(locale: string): { label: string; invalid: string } {
  return locale === "en"
    ? { label: OVERSEAS_PHONE_LABEL_EN, invalid: OVERSEAS_PHONE_INVALID_EN }
    : { label: OVERSEAS_PHONE_LABEL_KO, invalid: OVERSEAS_PHONE_INVALID_KO };
}

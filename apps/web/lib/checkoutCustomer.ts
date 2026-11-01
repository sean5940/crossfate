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

/**
 * 칸을 벗어날 때 보여 줄 모양. 11자리는 `010-2779-5940`, 10자리는 `011-234-5678`.
 * 휴대폰 번호로 읽히지 않는 값은 그대로 돌려준다. 하이픈은 `normalizeCheckoutPhone` 이 다시 지운다.
 */
export function formatCheckoutPhone(value: string): string {
  const digits = normalizeCheckoutPhone(value);
  if (!/^01[016789]\d{7,8}$/.test(digits)) return value;
  return digits.length === 11
    ? `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
    : `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** 국내 휴대폰 번호(010·011·016·017·018·019로 시작하는 10~11자리)인지 본다. */
export function isCheckoutPhone(value: string): boolean {
  return /^01[016789]\d{7,8}$/.test(normalizeCheckoutPhone(value));
}

/** 해외 번호에 흔히 섞는 꾸밈 글자. 맨 앞 `+` 하나는 따로 본다. */
const PHONE_DECORATION = /[\s\-().]/g;

/**
 * 해외 판매(KG이니시스 해외카드) 휴대폰 번호인지 본다. 나라마다 자릿수가 달라 국가 번호를 포함한 숫자 8~15자리
 * (국제 번호 체계 E.164 의 최대 15자리)만 본다. 맨 앞 `+` 와 공백·하이픈·괄호·점은 허용한다.
 * 국내 휴대폰 번호(010-1234-5678)도 통과한다.
 */
export function isInternationalPhone(value: string): boolean {
  const compact = value.trim().replace(PHONE_DECORATION, "");
  return /^\+?\d{8,15}$/.test(compact);
}

/**
 * 해외 판매 결제창에 넘길 번호. 국내 휴대폰 번호로 읽히면 국내 칸과 같은 값(`01012345678`)이고
 * 그 밖에는 `+` 와 꾸밈 글자를 뺀 숫자만 넘긴다(`+1 415-555-0123` → `14155550123`).
 */
export function normalizeInternationalPhone(value: string): string {
  if (isCheckoutPhone(value)) return normalizeCheckoutPhone(value);
  return value.trim().replace(PHONE_DECORATION, "").replace(/^\+/, "");
}

/**
 * 결제자 이름 칸의 처음 값.
 * 결과를 만든 브라우저에서만 닉네임을 채운다. 링크를 받은 사람에게 남의 닉네임이
 * 결제자 이름으로 들어가면 안 된다. 닉네임이 없거나 이름 규칙(1~30자)에 맞지 않으면 빈 칸이다.
 * 기본 이름(초대한 사람 등)은 닉네임이 아니라서 호출하는 쪽이 넘기지 않는다.
 */
export function defaultPayerName(nickname: string | null | undefined, owner: boolean): string {
  if (!owner || nickname == null || !isCheckoutName(nickname)) return "";
  return nickname.trim();
}

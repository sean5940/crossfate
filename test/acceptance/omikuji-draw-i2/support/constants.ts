/**
 * omikuji-draw-i2 인수 시험이 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절과 에픽 brief 의 화면 명세 표에서 글자 그대로 옮겼고 구현 파일의 목록을 읽지 않는다.
 * 구현의 값과 같은지는 각 TC 머리에서 견준다. 이 파일은 값과 순수 함수만 둔다.
 * node 환경과 jsdom 환경 모두에서 불러온다. node 전용 모듈을 import 하지 않는다.
 */

/** 운영 주소다. 시험 안에서 `NEXT_PUBLIC_SITE_URL` 로 정하고 끝에서 되돌린다. */
export const PROD_ORIGIN = "https://crossfate.example";

/** 시각과 날짜다. T0 는 KST 2026-12-01 12:00, T_NEXT 는 KST 2026-12-02 00:00 이다. */
export const T0 = "2026-12-01T03:00:00.000Z";
export const T_NEXT = "2026-12-01T15:00:00.000Z";
export const DAY0 = "2026-12-01";
export const DAY0_KO = "2026년 12월 1일에 뽑은 운세";

/** 뽑기 토큰이다. 쿠키 값 꼴(32자)이다. */
export const TOKEN_A = "a".repeat(32);
export const TOKEN_B = "b".repeat(32);

/** 뽑기 토큰 쿠키 이름이다. 구현의 같은 이름 상수와 글자가 같은지는 TC 머리에서 본다. */
export const TOKEN_COOKIE = "omikuji_token";

/** 요청 키다. `rk(1)` 은 `rk-0000000000000001` 이다. */
export function rk(n: number): string {
  return `rk-${String(n).padStart(16, "0")}`;
}

/** 공유 주소 꼴이다. 값이 아니라 꼴만 견준다. */
export const SHARE_ID_RE = /^[0-9A-Za-z]{12}$/;
export const SHARE_PATH_RE = /^\/omikuji\/s\/([0-9A-Za-z]{12})$/;

/** 기대 경로다. */
export const DRAW_PATH = "/omikuji";
export const BIRTH_KO = "/birth";
export function resultPathOf(day: string, n: number): string {
  return `/omikuji/result/${day}/${n}`;
}

/** 단계다. 구현의 목록을 쓰지 않는다. */
export const GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"] as const;
export type Grade = (typeof GRADES)[number];
export const GRADE_NAMES: Readonly<Record<Grade, string>> = {
  daeun: "대운",
  jungun: "중운",
  soun: "소운",
  botong: "보통",
  sohyung: "소흉",
  junghyung: "중흉",
  daehyung: "대흉",
};
export const HYUNG: readonly Grade[] = ["sohyung", "junghyung", "daehyung"];
export const NOT_HYUNG: readonly Grade[] = ["daeun", "jungun", "soun", "botong"];

/** 수묵화 대체 텍스트다. UX-omikuji-draw-i2-02 3절 표 값이다. */
export const INK_ALT: Readonly<Record<Grade, string>> = {
  daeun: "대운 수묵화: 동쪽 산 소나무 위로 아침 해가 걸린 그림",
  jungun: "중운 수묵화: 보름달 아래 매화 가지가 핀 그림",
  soun: "소운 수묵화: 바람에 살짝 기운 대나무 몇 줄기 그림",
  botong: "보통 수묵화: 잔잔한 물 위 돌다리가 이어진 그림",
  sohyung: "소흉 수묵화: 옅은 안개 속 산길이 굽어 오르는 그림",
  junghyung: "중흉 수묵화: 비 내리는 처마 아래 빈 의자가 놓인 그림",
  daehyung: "대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림",
};

/** 흉 문구 기준이다(UX-omikuji-draw-i2-02 1절 「흉 문구 기준」). 낱말은 부분 문자열로 센다. */
export const ANXIETY_TERMS = ["불길", "재앙", "화를 입", "조심하지 않으면", "큰일", "위험", "망하", "죽", "사고", "병", "저주", "액운"] as const;
export const PUSH_TERMS = ["불태우", "없애", "풀어 드려", "막으려면", "지금 바로", "결제", "구매"] as const;
export const PRICE_RE = /\d[\d,]*\s*원/;
export const URGE_TERMS = ["지금 바로", "서둘러", "남은 시간", "곧 사라", "마감", "놓치", "오늘만", "안 태우면"] as const;
export const FATE_TERMS = ["운이 바뀌", "나쁜 기운", "씻어", "막아"] as const;
export const TIME_RE = /\d+\s*(초|분)/;

/** 광고 스크립트 표지다(ad-open-global 테스트 계획 1절과 같다). */
export const AD_HOST_RE = /securepubads|doubleclick|googlesyndication/;

/** GA4 측정 아이디다. 운영 값이 아니다. */
export const MEASUREMENT_ID = "G-TEST1234";
/** 이벤트 매개변수에서 GA4 기본 칸으로 치는 이름이다. 사용자 정의 매개변수는 이 칸을 뺀 키다. */
export const GA4_BASE_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"] as const;

/** 이 에픽 Key 머리와 앞 증분 Key 머리다. 실제 값은 머리에 `NN.element` 를 붙인다. */
export const KEY_HEAD = "ux.omikuji_draw_i2.";
export const OLD_KEY_HEAD = "ux.omikuji_draw.";

/** `key('02.share_url')` 는 `ux.omikuji_draw_i2.02.share_url` 이다. */
export function key(nnElement: string): string {
  return `${KEY_HEAD}${nnElement}`;
}

/**
 * epic-20261119 가 뽑기 화면(01)에서 옮긴 요소다. 옛 요소 이름 → 새 요소 이름이고 `ux.epic_20261119_i2.01.` 머리로 찾는다.
 * 이 파일은 다른 증분 도우미를 읽지 않아 같은 표를 여기에도 둔다.
 */
const E0119_MOVED_01: Readonly<Record<string, string>> = {
  remaining: "remaining",
  sound_toggle: "sound_toggle",
  gauge: "gauge",
  shake_start: "shake_start",
  hold_button: "hold_draw",
  hold_draw: "hold_draw",
  waiting_message: "waiting_message",
  fail_message: "fail_message",
  retry_button: "retry_button",
  exhausted_message: "sold_out_message",
  last_result_link: "last_result_link",
};

/** `oldKey('01.remaining')` 은 앞 증분 뽑기 화면 요소의 Key 다. 이 에픽이 옮긴 요소는 `ux.epic_20261119_i2.01.remaining` 이고 나머지는 `ux.omikuji_draw.01.*` 이다. */
export function oldKey(nnElement: string): string {
  const moved = nnElement.startsWith("01.") ? E0119_MOVED_01[nnElement.slice(3)] : undefined;
  return moved === undefined ? `${OLD_KEY_HEAD}${nnElement}` : `ux.epic_20261119_i2.01.${moved}`;
}

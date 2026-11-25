/**
 * omikuji-draw-i3 인수 시험이 함께 쓰는 독립 상수다.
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

/** 보관 기간이 지난 뽑기를 만드는 시각과 날짜다. T_OLD 는 KST 2026-07-20 12:00 이고 T0 보다 134일 앞이다. */
export const T_OLD = "2026-07-20T03:00:00.000Z";
export const DAY_OLD = "2026-07-20";
/** `purgeIssuedBefore` 에 넘기는 시각이다. T_OLD 에서 1시간 뒤이고 T0 보다 앞이다. */
export const CUTOFF = new Date("2026-07-20T04:00:00.000Z");

/** 뽑기 토큰이다. 쿠키 값 꼴(32자)이다. */
export const TOKEN_A = "a".repeat(32);
export const TOKEN_B = "b".repeat(32);

/** 뽑기 토큰 쿠키 이름이다. 구현의 같은 이름 상수와 글자가 같은지는 TC 머리에서 본다. */
export const TOKEN_COOKIE = "omikuji_token";

/** 요청 키다. `rk(1)` 은 `rk-0000000000000001` 이다. */
export function rk(n: number): string {
  return `rk-${String(n).padStart(16, "0")}`;
}

/** 시험 문맥의 `localStorage`·`sessionStorage` 에 미리 넣어 두는 생년월일·소원 꼴 글이다. 화면 밖 저장 값이 새는지 보려는 것이다. */
export const BIRTH_TEXT = "1990년 1월 1일";
export const WISH_TEXT = "합격하게 해 주세요";

/** 공유 주소 꼴이다. 값이 아니라 꼴만 견준다. */
export const SHARE_ID_RE = /^[0-9A-Za-z]{12}$/;
export const SHARE_PATH_RE = /^\/omikuji\/s\/([0-9A-Za-z]{12})$/;
/** 공유 주소에 붙는 추적 검색어다. */
export const SHARE_QUERY = "utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3";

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

/** 수묵화 대체 텍스트다. UX-omikuji-draw-i3-02 3절 표 값이다. */
export const INK_ALT: Readonly<Record<Grade, string>> = {
  daeun: "대운 수묵화: 동쪽 산 소나무 위로 아침 해가 걸린 그림",
  jungun: "중운 수묵화: 보름달 아래 매화 가지가 핀 그림",
  soun: "소운 수묵화: 바람에 살짝 기운 대나무 몇 줄기 그림",
  botong: "보통 수묵화: 잔잔한 물 위 돌다리가 이어진 그림",
  sohyung: "소흉 수묵화: 옅은 안개 속 산길이 굽어 오르는 그림",
  junghyung: "중흉 수묵화: 비 내리는 처마 아래 빈 의자가 놓인 그림",
  daehyung: "대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림",
};

/** 흉 문구 기준이다(UX-omikuji-draw-i3-02 1절 「흉 문구 기준」). 낱말은 부분 문자열로 센다. */
export const ANXIETY_TERMS = ["불길", "재앙", "화를 입", "조심하지 않으면", "큰일", "위험", "망하", "죽", "사고", "병", "저주", "액운"] as const;
export const PUSH_TERMS = ["불태우", "없애", "풀어 드려", "막으려면", "지금 바로", "결제", "구매"] as const;
export const PRICE_RE = /\d[\d,]*\s*원/;

/** 광고 스크립트 표지다(ad-open-global 테스트 계획 1절과 같다). */
export const AD_HOST_RE = /securepubads|doubleclick|googlesyndication/;

/** GA4 측정 아이디다. 운영 값이 아니다. */
export const MEASUREMENT_ID = "G-TEST1234";
/** 이벤트 매개변수에서 GA4 기본 칸으로 치는 이름이다. 사용자 정의 매개변수는 이 칸을 뺀 키다. */
export const GA4_BASE_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"] as const;

/** 이 증분 Key 머리, 앞 증분 공유 페이지 Key 머리, 첫 증분 뽑기 화면 Key 머리다. 실제 값은 머리에 `NN.element` 를 붙인다. */
export const KEY_HEAD = "ux.omikuji_draw_i3.";
export const I2_KEY_HEAD = "ux.omikuji_draw_i2.";
export const OLD_KEY_HEAD = "ux.omikuji_draw.";

/** omikuji-draw-i4 가 이름을 옮긴 Key 다(ADR-0044 2.6). 이 요소는 `ux.omikuji_draw_i4.` 머리로 찾는다. */
const MOVED_TO_I4 = new Set(["01.sound_toggle", "02.grade_name", "02.result_art", "02.ink_art", "02.reading", "02.save_image", "02.redraw", "02.not_found_title", "02.not_found_link"]);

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

function movedTo0119(nnElement: string): string | undefined {
  return nnElement.startsWith("01.") ? E0119_MOVED_01[nnElement.slice(3)] : undefined;
}

/** epic-20261119-i2 레지스트리 Key 머리다. 레지스트리 32개는 이 머리에 `NN.element` 를 붙인다. */
export const E2_KEY_HEAD = "ux.epic_20261119_i2.";

/** 레지스트리 02(결과 화면) 열세 개와 03(공유 페이지) 일곱 개 요소 이름이다. 01 열두 개는 아래 `E2_REGISTRY_01` 이다. */
const E2_REGISTRY_02_03 = new Set([
  "02.grade_name", "02.result_art", "02.ink_art", "02.reading", "02.today_task", "02.save_image", "02.save_status",
  "02.share_button", "02.copy_link", "02.redraw", "02.main_path", "02.not_found_title", "02.not_found_link",
  "03.shared_date", "03.grade_name", "03.ink_art", "03.reading_summary", "03.join_draw", "03.not_found_title", "03.not_found_link",
]);
const E2_REGISTRY_01 = new Set([
  "01.remaining", "01.sound_toggle", "01.bucket", "01.pulled_stick", "01.gauge", "01.shake_start",
  "01.hold_draw", "01.waiting_message", "01.fail_message", "01.retry_button", "01.sold_out_message", "01.last_result_link",
]);

/** `e2('02.main_path')` 는 `ux.epic_20261119_i2.02.main_path` 다. 레지스트리 32개 밖 값이면 던져 오타가 부정 단언을 조용히 통과시키지 않게 한다. */
export function e2(nnElement: string): string {
  if (!E2_REGISTRY_02_03.has(nnElement) && !E2_REGISTRY_01.has(nnElement)) {
    throw new Error(`레지스트리 32개 밖 요소다: ${nnElement}`);
  }
  return `${E2_KEY_HEAD}${nnElement}`;
}

/** `key('02.share_url')` 은 `ux.omikuji_draw_i3.02.share_url` 이다. 이 에픽(epic-20261119)이 옮긴 뽑기 화면 요소는 `ux.epic_20261119_i2.01.*` 이고 결과·공유 요소 중 레지스트리에 든 것은 `ux.epic_20261119_i2.02.*`·`03.*` 이다. */
export function key(nnElement: string): string {
  const moved = movedTo0119(nnElement);
  if (moved !== undefined) return `ux.epic_20261119_i2.01.${moved}`;
  if (E2_REGISTRY_02_03.has(nnElement)) return e2(nnElement);
  return `${MOVED_TO_I4.has(nnElement) ? "ux.omikuji_draw_i4." : KEY_HEAD}${nnElement}`;
}

/** `i2Key('03.grade_name')` 은 레지스트리 요소라 `ux.epic_20261119_i2.03.grade_name` 이고 레지스트리 밖 요소는 `ux.omikuji_draw_i2.` 머리를 붙인다. 앞 증분 공유 페이지 Key 에 쓴다. */
export function i2Key(nnElement: string): string {
  return E2_REGISTRY_02_03.has(nnElement) ? e2(nnElement) : `${I2_KEY_HEAD}${nnElement}`;
}

/** `oldKey('01.remaining')` 은 `ux.omikuji_draw.01.remaining` 이다. 첫 증분 뽑기 화면 Key 에 쓴다. */
export function oldKey(nnElement: string): string {
  const moved = movedTo0119(nnElement);
  return moved === undefined ? `${OLD_KEY_HEAD}${nnElement}` : `ux.epic_20261119_i2.01.${moved}`;
}

/** `legacyKey('01.waiting_message')` 는 첫 증분 머리를 그대로 붙인 `ux.omikuji_draw.01.waiting_message` 이다. 옮겨 간 옛 Key 가 화면에 없는지 볼 때 쓴다. */
export function legacyKey(nnElement: string): string {
  return `${OLD_KEY_HEAD}${nnElement}`;
}

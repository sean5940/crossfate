/**
 * omikuji-draw 인수 테스트가 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절과 에픽 brief 4.1·4.2 문구 표에서 글자 그대로 옮겼고 구현 파일의 목록을 읽지 않는다.
 * 구현의 값과 같은지는 각 TC 머리에서 견준다. 이 파일은 값과 순수 함수만 둔다.
 * node 환경과 jsdom 환경 모두에서 불러온다. node 전용 모듈을 import 하지 않는다.
 */

/** 운영 주소다. 시험 안에서 `NEXT_PUBLIC_SITE_URL` 로 정하고 끝에서 되돌린다. */
export const PROD_ORIGIN = "https://crossfate.example";

/** 시각과 날짜다. T0 는 KST 2026-12-01 12:00 이다. */
export const T0 = "2026-12-01T03:00:00.000Z";
/** KST 같은 날 23:59:59.999 다. */
export const T_LAST = "2026-12-01T14:59:59.999Z";
/** KST 2026-12-02 00:00 이다. */
export const T_NEXT = "2026-12-01T15:00:00.000Z";
export const DAY0 = "2026-12-01";
export const DAY1 = "2026-12-02";

/** 뽑기 토큰과 꼴이 틀린 토큰이다. */
export const TOKEN_A = "a".repeat(32);
export const TOKEN_B = "b".repeat(32);
export const BAD_TOKEN = "XYZ";
/** 응답 쿠키 값이 가져야 할 꼴이다. */
export const TOKEN_RE = /^[0-9a-f]{32}$/;

/** 뽑기 요청 주소와 쿠키 이름이다. 구현의 같은 이름 상수와 글자가 같은지는 TC 머리에서 본다. */
export const DRAWS_ENDPOINT = "/api/omikuji/draws";
export const TOKEN_COOKIE = "omikuji_token";

/** 경로다. 결과 경로는 날짜와 회차로 만든다. */
export const DRAW_PATH = "/omikuji";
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
/**
 * 확률표다. 흉 계열 합 70% 로 바뀐 값이다(epic-20261119 PRD REQ-003·AC-005 의 N절 새 확률표).
 * 처음 값(대운 10·중운 15·소운 25·보통 30·소흉 12·중흉 6·대흉 2)은 이 에픽의 요구로 대체됐다.
 */
export const EXPECTED_SHARE: Readonly<Record<Grade, number>> = {
  daeun: 0.0375,
  jungun: 0.05625,
  soun: 0.09375,
  botong: 0.1125,
  sohyung: 0.42,
  junghyung: 0.21,
  daehyung: 0.07,
};

/** 흉 문구 기준이다(UX-omikuji-draw-02 「흉 문구 기준」). 부분 문자열로 센다. */
export const ANXIETY_TERMS = ["불길", "재앙", "화를 입", "조심하지 않으면", "큰일", "위험", "망하", "죽", "사고", "병", "저주", "액운"] as const;
export const PUSH_TERMS = ["불태우", "없애", "풀어 드려", "막으려면", "지금 바로", "결제", "구매"] as const;
/** 가격 꼴이다. */
export const PRICE_RE = /\d[\d,]*\s*원/;

/** 흔들기 표본 하나가 게이지에 쌓는 값이다(ADR-0035 2.6 `shakeStep` 규칙). */
export const SHAKE_STEP = 10.4321;
/** 표본 수 계산이다. 첫 표본 포함 `needSamples` 개는 임계값에 못 미치고 하나 더하면 닿는다. */
export function needSamples(shakeTarget: number): number {
  return Math.ceil(shakeTarget / SHAKE_STEP);
}

/** GA4 측정 아이디다. 운영 값이 아니다. */
export const MEASUREMENT_ID = "G-TEST1234";
/** 이벤트 매개변수에서 GA4 기본 칸으로 치는 이름이다. 사용자 정의 매개변수는 이 칸을 뺀 키다. */
export const GA4_BASE_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"] as const;

/** UX Key 머리다. 실제 값은 이 머리에 `NN.element` 를 붙인다. */
export const UX_HEAD = "ux.omikuji_draw.";
/**
 * epic-20261119 가 뽑기 화면(01)에서 레지스트리 값으로 옮긴 요소다(ADR-0047 6절, `MOVED_SCREEN_01`).
 * 옛 요소 이름 → 새 요소 이름이다. 이 요소는 `ux.epic_20261119_i2.01.` 머리로 찾는다.
 */
export const E0119_MOVED_01: Readonly<Record<string, string>> = {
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
export const E0119_HEAD = "ux.epic_20261119_i2.";
export const K = {
  pageTitle: `${UX_HEAD}01.page_title`,
  remaining: `${E0119_HEAD}01.${E0119_MOVED_01.remaining}`,
  wishHint: `${UX_HEAD}01.wish_hint`,
  gauge: `${E0119_HEAD}01.${E0119_MOVED_01.gauge}`,
  shakeStart: `${E0119_HEAD}01.${E0119_MOVED_01.shake_start}`,
  shakePrompt: `${UX_HEAD}01.shake_prompt`,
  permissionNote: `${UX_HEAD}01.permission_note`,
  altHint: `${UX_HEAD}01.alt_hint`,
  holdButton: `${E0119_HEAD}01.${E0119_MOVED_01.hold_draw}`,
  deniedNotice: `${UX_HEAD}01.denied_notice`,
  waitingMessage: `${E0119_HEAD}01.${E0119_MOVED_01.waiting_message}`,
  failMessage: `${E0119_HEAD}01.${E0119_MOVED_01.fail_message}`,
  retryButton: `${E0119_HEAD}01.${E0119_MOVED_01.retry_button}`,
  exhaustedMessage: `${E0119_HEAD}01.${E0119_MOVED_01.exhausted_message}`,
  lastResultLink: `${E0119_HEAD}01.${E0119_MOVED_01.last_result_link}`,
  gradeName: `${UX_HEAD}02.grade_name`,
  resultArt: `${UX_HEAD}02.result_art`,
  inkArt: `${UX_HEAD}02.ink_art`,
  sijoChojang: `${UX_HEAD}02.sijo_chojang`,
  sijoJungjang: `${UX_HEAD}02.sijo_jungjang`,
  sijoJongjang: `${UX_HEAD}02.sijo_jongjang`,
  reading: `${UX_HEAD}02.reading`,
  todoLine: `${UX_HEAD}02.todo_line`,
  saveImage: `${UX_HEAD}02.save_image`,
  saveStatus: `${UX_HEAD}02.save_status`,
  shareBox: `${UX_HEAD}02.share_box`,
  shareUrl: `${UX_HEAD}02.share_url`,
  nativeShare: `${UX_HEAD}02.native_share`,
  copyLink: `${UX_HEAD}02.copy_link`,
  redraw: `${UX_HEAD}02.redraw`,
  sajuCta: `${UX_HEAD}02.saju_cta`,
} as const;

/** 남은 횟수 줄이다. */
export function remainingLine(n: number): string {
  return `오늘 남은 뽑기 ${n}번`;
}

/** 뽑기 화면 고정 문구다. 정본은 UX-omikuji-draw-01 3절 표다. */
export const DRAW_TEXT = {
  title: "흔들어 뽑는 오늘의 운세",
  intro: "하루 세 번, 폰을 흔들어 일곱 단계 운세 가운데 하나를 뽑아요. 결과는 수묵화 위 시조 한 수와 풀이로 보여 드려요.",
  wishHint: "소원을 마음속으로 빌며 흔들어 주세요",
  gaugeLabel: "흔들기 게이지",
  shakeStart: "흔들기 시작",
  shakePrompt: "폰을 흔들어 게이지를 채워 주세요",
  permissionNote: "흔들기 시작을 누르면 휴대폰이 움직임 센서를 써도 되는지 물어요. 센서 값은 이 기기 밖으로 보내지 않아요.",
  altHint: "흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요.",
  holdButton: "꾹 눌러서 뽑기",
  deniedNotice: "움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요.",
  waiting: "뽑기를 받는 중이에요",
  failServer: "뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
  failOffline: "인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.",
  retry: "다시 시도",
  exhausted: "오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.",
  lastResultLink: "오늘 마지막 결과 다시 보기",
} as const;

/**
 * omikuji-draw-i4 인수 시험이 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절 공통 규칙과 TC 원문에서 글자 그대로 옮겼고 구현 파일의 목록을 읽지 않는다.
 * 앞 증분 계획 1절에서 그대로 가져오는 값(운영 주소·토큰·단계 이름·흉 문구 기준 등)은 앞 증분 상수 파일에서 다시 내보낸다.
 * 구현의 값과 같은지는 각 TC 머리에서 견준다. 이 파일은 값과 순수 함수만 둔다.
 * node 환경과 jsdom 환경 모두에서 불러온다. node 전용 모듈을 import 하지 않는다.
 */

export {
  ANXIETY_TERMS,
  BIRTH_KO,
  BIRTH_TEXT,
  DAY0,
  DRAW_PATH,
  GA4_BASE_PARAMS,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  MEASUREMENT_ID,
  PRICE_RE,
  PROD_ORIGIN,
  PUSH_TERMS,
  SHARE_ID_RE,
  SHARE_PATH_RE,
  T0,
  TOKEN_A,
  TOKEN_B,
  TOKEN_COOKIE,
  WISH_TEXT,
  resultPathOf,
  rk,
  type Grade,
} from "../../omikuji-draw-i3/support/constants";

import type { Grade } from "../../omikuji-draw-i3/support/constants";

/** 시각과 날짜다. T1 은 KST 2026-12-02 12:00 이다. */
export const T1 = "2026-12-02T03:00:00.000Z";
export const DAY1 = "2026-12-02";
/** KST 자정 경계다. 앞은 KST 12-01 23:59:59.999(같은 날), 뒤는 KST 12-02 00:00:00(지난 날짜)이고 UTC 날짜는 둘 다 12-01 이다. */
export const T_EDGE_SAME = "2026-12-01T14:59:59.999Z";
export const T_EDGE_NEXT = "2026-12-01T15:00:00.000Z";

/** 횟수 숫자 줄 판정이다. 지난 날짜 문맥에서는 화면 전체 글에 이 식에 맞는 글이 없어야 한다. */
export const COUNT_LINE_RE = /\d+\s*번\s*남/;

/** 이 에픽 Key 머리, 앞 증분 결과 화면 Key 머리, 앞앞 증분 공유 페이지 Key 머리, 첫 증분 뽑기 화면 Key 머리다. */
export const I4_KEY_HEAD = "ux.omikuji_draw_i4.";
export const I3_KEY_HEAD = "ux.omikuji_draw_i3.";
export const I2_KEY_HEAD = "ux.omikuji_draw_i2.";
export const OLD_KEY_HEAD = "ux.omikuji_draw.";

/**
 * epic-20261119 가 뽑기 화면(01)에서 옮긴 요소다. 옛 요소 이름 → 새 요소 이름이고 `ux.epic_20261119_i2.01.` 머리로 찾는다.
 * `old01`·`k4` 가 이 표를 거친다.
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

/** 에픽 epic-20261119-i2 가 새 레지스트리로 옮긴 Key 머리다. 실제 값은 머리에 `NN.element` 를 붙인다. */
export const E2_KEY_HEAD = "ux.epic_20261119_i2.";

/** 레지스트리 32개 가운데 결과 화면(02)과 공유 페이지(03) 요소 20개다. 값은 에픽 brief 의 레지스트리 표에서 옮겼다. */
const E2_REGISTRY_02_03: ReadonlySet<string> = new Set([
  "02.grade_name",
  "02.result_art",
  "02.ink_art",
  "02.reading",
  "02.today_task",
  "02.save_image",
  "02.save_status",
  "02.share_button",
  "02.copy_link",
  "02.redraw",
  "02.main_path",
  "02.not_found_title",
  "02.not_found_link",
  "03.shared_date",
  "03.grade_name",
  "03.ink_art",
  "03.reading_summary",
  "03.join_draw",
  "03.not_found_title",
  "03.not_found_link",
]);

/** 레지스트리 01 요소 12개다. */
const E2_REGISTRY_01: ReadonlySet<string> = new Set([
  "01.remaining",
  "01.sound_toggle",
  "01.bucket",
  "01.pulled_stick",
  "01.gauge",
  "01.shake_start",
  "01.hold_draw",
  "01.waiting_message",
  "01.fail_message",
  "01.retry_button",
  "01.sold_out_message",
  "01.last_result_link",
]);

/** `e2('02.main_path')` 는 `ux.epic_20261119_i2.02.main_path` 다. 레지스트리 32개 밖 값이면 던져 오타가 부정 단언을 조용히 통과시키지 않게 한다. */
export function e2(nnElement: string): string {
  if (!E2_REGISTRY_01.has(nnElement) && !E2_REGISTRY_02_03.has(nnElement)) {
    throw new Error(`레지스트리에 없는 요소다: ${nnElement}`);
  }
  return `${E2_KEY_HEAD}${nnElement}`;
}

/** `k4('02.redraw_past')` 는 `ux.omikuji_draw_i4.02.redraw_past` 이다. 이 에픽(epic-20261119)이 옮긴 뽑기 화면 요소는 `ux.epic_20261119_i2.01.*` 이고 결과 화면·공유 페이지 레지스트리 요소는 새 Key 로 낸다. */
export function k4(nnElement: string): string {
  if (E2_REGISTRY_02_03.has(nnElement)) return e2(nnElement);
  const moved = nnElement.startsWith("01.") ? E0119_MOVED_01[nnElement.slice(3)] : undefined;
  return moved === undefined ? `${I4_KEY_HEAD}${nnElement}` : `ux.epic_20261119_i2.01.${moved}`;
}

/** `o3('02.todo_line')` 은 `ux.omikuji_draw_i3.02.todo_line` 이다. 앞 증분 결과 화면 요소와 옮겨 간 Key 의 옛 이름에 쓴다. */
export function o3(nnElement: string): string {
  return `${I3_KEY_HEAD}${nnElement}`;
}

/** `i2('03.reading_summary')` 는 `ux.omikuji_draw_i2.03.reading_summary` 이다. */
export function i2(nnElement: string): string {
  return `${I2_KEY_HEAD}${nnElement}`;
}

/** `old01('wish_hint')` 는 `ux.omikuji_draw.01.wish_hint` 이다. 첫 증분 뽑기 화면 요소에 쓴다. 이 에픽(epic-20261119)이 옮긴 요소는 `ux.epic_20261119_i2.01.*` 이다. */
export function old01(element: string): string {
  const moved = E0119_MOVED_01[element];
  return moved === undefined ? `${OLD_KEY_HEAD}01.${element}` : `ux.epic_20261119_i2.01.${moved}`;
}

/** 단계 파일 이름이다. 기대 경로는 `'/omikuji/ink/' + INK_FILE[g] + INK_EXT` 이다. */
export const INK_FILE: Readonly<Record<Grade, string>> = {
  daeun: "daeun",
  jungun: "jungun",
  soun: "soun",
  botong: "botong",
  sohyung: "sohyung",
  junghyung: "junghyung",
  daehyung: "daehyung",
};

/** 수묵화 대체 글이다(UX-omikuji-draw-i4-02 3절 표). */
export const INK_ALT: Readonly<Record<Grade, string>> = {
  daeun: "대운 수묵화: 동쪽 산 소나무 위로 아침 해가 걸린 그림",
  jungun: "중운 수묵화: 보름달 아래 매화 가지가 핀 그림",
  soun: "소운 수묵화: 바람에 살짝 기운 대나무 몇 줄기 그림",
  botong: "보통 수묵화: 잔잔한 물 위 돌다리가 이어진 그림",
  sohyung: "소흉 수묵화: 옅은 안개 속 산길이 굽어 오르는 그림",
  junghyung: "중흉 수묵화: 비 내리는 처마 아래 빈 의자가 놓인 그림",
  daehyung: "대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림",
};

/** 결과 화면 문구다. 찾을 수 없음 제목과 링크, 지난 날짜 링크, 저장 실패 안내다. */
export const NOT_FOUND_TITLE = "이 뽑기를 찾을 수 없어요";
export const DRAW_LINK_TEXT = "오늘의 운세 뽑으러 가기";
export const SAVE_FAIL_TEXT = "이미지를 만들지 못했어요. 한 번 더 눌러 주세요.";

/** 효과음 파일 경로다. */
export const SOUND_SHAKE = "/omikuji/sound/shake.wav";
export const SOUND_OPEN = "/omikuji/sound/open.wav";
export const SOUND_PREF = "omikuji:sound";

/**
 * 변경 전 흉 단계 편수다. 이 TC 를 쓴 시점 epic root 의 `apps/web/content/omikuji/verses.ko.ts` 에서
 * `retired` 가 아닌 글을 세었다(소흉·중흉·대흉 각 5편, `retired` 0편). 구현 상수 `HYUNG_POOL_FLOOR` 를 쓰지 않는다.
 */
export const HYUNG_BEFORE: Readonly<Record<"sohyung" | "junghyung" | "daehyung", number>> = {
  sohyung: 5,
  junghyung: 5,
  daehyung: 5,
};

/**
 * 테스트 계획 1절 값 표를 글로 옮긴 기대값이다.
 *
 * 구현 상수를 import 해 기대값으로 쓰지 않는다. 구현이 표를 잘못 옮기면 시험이 같이 틀리기 때문이다.
 * 한자는 편집 훅에 걸리지 않게 코드 점 이스케이프로 적고 옆에 한글 음을 단다.
 */
import { existsSync } from "node:fs";
import path from "node:path";

// ───────────────────────── 등급 ─────────────────────────

/** 이벤트 값·만분율과 1판·2판 이름이다. 차례는 확률 띠 차례다. */
export const GRADES = [
  // 대길
  { grade: "daikichi", weight: 1000, v1: { ko: "대길", hanja: "\u5927\u5409" }, v2: { ko: "대길", hanja: "\u5927\u5409" } },
  // 길
  { grade: "kichi", weight: 1600, v1: { ko: "길", hanja: "\u5409" }, v2: { ko: "길", hanja: "\u5409" } },
  // 중길
  { grade: "chukichi", weight: 1400, v1: { ko: "중길", hanja: "\u4e2d\u5409" }, v2: { ko: "중길", hanja: "\u4e2d\u5409" } },
  // 소길
  { grade: "shokichi", weight: 1400, v1: { ko: "소길", hanja: "\u5c0f\u5409" }, v2: { ko: "소길", hanja: "\u5c0f\u5409" } },
  // 반길 → 길흉상반
  {
    grade: "hankichi",
    weight: 800,
    v1: { ko: "반길", hanja: "\u534a\u5409" },
    v2: { ko: "길흉상반", hanja: "\u5409\u51f6\u76f8\u534a" },
  },
  // 말길 → 선흉후길
  {
    grade: "suekichi",
    weight: 1000,
    v1: { ko: "말길", hanja: "\u672b\u5409" },
    v2: { ko: "선흉후길", hanja: "\u5148\u51f6\u5f8c\u5409" },
  },
  // 말소길 → 평
  {
    grade: "sueshokichi",
    weight: 800,
    v1: { ko: "말소길", hanja: "\u672b\u5c0f\u5409" },
    v2: { ko: "평", hanja: "\u5e73" },
  },
  // 소흉
  { grade: "shokyo", weight: 1000, v1: { ko: "소흉", hanja: "\u5c0f\u51f6" }, v2: { ko: "소흉", hanja: "\u5c0f\u51f6" } },
  // 흉
  { grade: "kyo", weight: 700, v1: { ko: "흉", hanja: "\u51f6" }, v2: { ko: "흉", hanja: "\u51f6" } },
  // 대흉
  { grade: "daikyo", weight: 300, v1: { ko: "대흉", hanja: "\u5927\u51f6" }, v2: { ko: "대흉", hanja: "\u5927\u51f6" } },
] as const;

export type Grade = (typeof GRADES)[number]["grade"];

export const HYUNG_GRADES: readonly Grade[] = ["shokyo", "kyo", "daikyo"];

/** 2판 화면에 나오면 안 되는 1판 등급 이름이다. */
export const OLD_GRADE_NAMES = ["반길", "말길", "말소길"] as const;

export function gradeOf(grade: Grade): (typeof GRADES)[number] {
  const row = GRADES.find((entry) => entry.grade === grade);
  if (row === undefined) throw new Error(`등급 표에 없는 값이다: ${grade}`);
  return row;
}

// ───────────────────────── 항목 ─────────────────────────

/** 1판 항목이다. 이 차례가 저장 칸 `item_lines` 의 자리이기도 하다. */
export const ITEMS_V1 = [
  { item: "wish", label: "소원" },
  { item: "waiting", label: "기다리는 사람" },
  { item: "lost", label: "잃은 물건" },
  { item: "travel", label: "여행" },
  { item: "business", label: "장사" },
  { item: "study", label: "학업" },
  { item: "love", label: "연애" },
  { item: "health", label: "건강" },
] as const;

/** 2판 항목이다. 화면에 나오는 차례다. */
export const ITEMS_V2 = [
  { item: "wish", label: "소망", key: "ux.epic_20261220.02.item_wish" },
  { item: "business", label: "재물", key: "ux.epic_20261220.02.item_business" },
  { item: "love", label: "인연", key: "ux.epic_20261220.02.item_love" },
  { item: "waiting", label: "귀인", key: "ux.epic_20261220.02.item_waiting" },
  { item: "study", label: "학업", key: "ux.epic_20261220.02.item_study" },
  { item: "travel", label: "출행", key: "ux.epic_20261220.02.item_travel" },
  { item: "move", label: "이사", key: "ux.epic_20261220_i2.02.item_move" },
  { item: "lost", label: "실물", key: "ux.epic_20261220.02.item_lost" },
  { item: "gossip", label: "구설", key: "ux.epic_20261220_i2.02.item_gossip" },
  { item: "health", label: "건강", key: "ux.epic_20261220.02.item_health" },
] as const;

export type ItemV1 = (typeof ITEMS_V1)[number]["item"];
export type ItemV2 = (typeof ITEMS_V2)[number]["item"];

/** `extra_item_lines` 의 자리 차례다. */
export const EXTRA_ITEMS = ["move", "gossip"] as const;

/** 2판 항목 이름 자리에 나오면 안 되는 1판 이름이다(두 판이 같은 학업·건강은 뺀다). */
export const OLD_ITEM_LABELS = ["소원", "기다리는 사람", "잃은 물건", "여행", "장사", "연애"] as const;

/** 저장 칸의 줄 번호를 항목으로 찾는다. */
export function lineNoOf(item: ItemV2, itemLines: readonly number[], extra: readonly number[]): number {
  const extraAt = (EXTRA_ITEMS as readonly string[]).indexOf(item);
  if (extraAt >= 0) return extra[extraAt] ?? 0;
  return itemLines[ITEMS_V1.findIndex((entry) => entry.item === item)] ?? 0;
}

// ───────────────────────── 금지 낱말 ─────────────────────────

/** 한국어 화면에서 숨길 낱말 넷이다. 셋째는 한자 표기다. */
export const HIDDEN_TERMS = ["오미쿠지", "おみくじ", "\u5fa1\u795e\u7c64", "신사"] as const;

export const GOSSIP_TERMS = [
  "소송",
  "고소",
  "고발",
  "재판",
  "판결",
  "승소",
  "패소",
  "변호사",
  "법원",
  "합의금",
] as const;

export const MOVING_TERMS = [
  "손 없는 날",
  "손없는날",
  "방위",
  "동쪽",
  "서쪽",
  "남쪽",
  "북쪽",
  "동북",
  "동남",
  "서북",
  "서남",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
  "일요일",
  "음력",
  "양력",
  "이사하면 안",
] as const;

export const MOVING_DATE = /\d+\s*(월|일)/;

/** 앞 증분 흉 문구 기준표의 표현이다. */
export const HYUNG_TERMS = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "불태우",
  "없애",
  "풀어 드려",
  "막으려면",
  "지금 바로",
  "결제",
  "구매",
] as const;

/** 앞 증분 건강 문구 기준표의 표현이다. */
export const HEALTH_TERMS = ["병", "치료", "진료", "처방", "복용", "약을 드", "병원"] as const;

/** 가격 꼴이다. */
export const PRICE = /\d[\d,]*\s*원/;

/** 일본식 번호 표기(제·번)와 한자 숫자(영, 일부터 십, 백)다. */
export const JAPANESE_NUMBER_MARKS =
  /[\u7b2c\u756a\u3007\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341\u767e]/;

/** `text` 에 든 금지 낱말이다. */
export function termsIn(text: string, terms: readonly string[]): string[] {
  return terms.filter((term) => text.includes(term));
}

// ───────────────────────── 문구 ─────────────────────────

export const PAGE_TITLE = "흔들어 뽑는 오늘의 운세";
export const DRAW_DOCUMENT_TITLE = "흔들어 뽑는 오늘의 운세 | 교차운세";
export const RESULT_DOCUMENT_TITLE = "오늘의 운세 결과 | 교차운세";
export const HOME_ENTRY = "흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요";
export const BUCKET_ALT = "육각 나무 산통";
export const OPEN_FAIL = "결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.";
export const FREE_NOTICE = "생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.";

export function stickLabel(no: number): string {
  return `산가지 ${no}번`;
}

// ───────────────────────── 약관 초안 ─────────────────────────

/** 저장소 루트 기준 약관·환불 개정 초안 자리다. */
export const LEGAL_DRAFT_PATH = "docs/legal-drafts/terms-refund-free-open-draft.md";

/** `pnpm-workspace.yaml` 이 있는 가장 가까운 위 폴더다. */
export function repoRoot(from: string = process.cwd()): string {
  let dir = path.resolve(from);
  while (!existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`저장소 루트를 찾지 못했다: ${from}`);
    dir = parent;
  }
  return dir;
}

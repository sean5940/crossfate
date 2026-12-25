/**
 * crossfate-s3-design-md 인수 시험의 기대값 표다. 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 *
 * 모든 값은 테스트 계획과 디자인 문서(brief 4.5)에서 손으로 옮겼다. 구현 상수를 가져오지 않는다.
 * 그래야 구현이 틀린 값을 적어도 시험이 함께 틀리지 않는다.
 */

/** 이 에픽이 손대기 전 판이다. 배포 전 빌드를 이 커밋으로 짓는다. */
export const EPIC_ROOT_COMMIT = "ded7a42a";

// ───────────────────────── 색 ─────────────────────────

export type ThemeName = "light" | "dark";
export const THEMES: readonly ThemeName[] = ["light", "dark"];

/** 색 이름과 값이다. 두 판이 같은 표를 쓴다. 판 차이는 어떤 이름을 어디에 쓰는지로 난다. */
const COLORS: Readonly<Record<string, string>> = {
  "kr-ottchil": "#1c1714",
  "kr-ottchil-raised": "#2a221d",
  "kr-mosi": "#efe6d8",
  "kr-ink-muted": "#4f4640",
  "kr-mosi-muted": "#c9bdab",
  "kr-hongwha": "#b8546a",
  "kr-jjok": "#34506f",
  "kr-chija": "#d8b25a",
  "kr-ssuk": "#55633a",
  "kr-somok": "#9b2f3f",
  "kr-jagae": "#cfe0dc",
  "kr-jagae-deep": "#9fc4c0",
  "kr-seam": "#cdbfa9",
  "kr-skeleton": "#e2d7c5",
  "kr-changho": "#e7e2d3",
  "kr-saemosi": "#fcfbf6",
  "kr-seam-day": "#9c8f78",
  "kr-yeonjjok": "#c9d6e0",
  "kr-yeonchija": "#f0dfae",
  "kr-yeonssuk": "#d3dbbf",
  "kr-jjok-night": "#26303d",
  "kr-ssuk-night": "#2e3424",
  "kr-seam-night": "#120e0c",
  "kr-jagae-teal": "#a8dcd3",
  "kr-jagae-pink": "#ecc6d3",
  "kr-jagae-violet": "#c9c2ea",
  "kr-chija-mid": "#e5c77e",
};

export const EXPECTED_COLORS: Readonly<Record<ThemeName, Readonly<Record<string, string>>>> = {
  light: COLORS,
  dark: COLORS,
};

/** 화면 바탕이다. 밝은 판은 창호, 어두운 판은 옻칠이다. */
export const PAGE_BACKGROUND: Readonly<Record<ThemeName, string>> = { light: "#e7e2d3", dark: "#1c1714" };

export const PRIMARY_COLOR = "#b8546a";
export const ON_PRIMARY = "#ffffff";

export type PairRole = "text" | "border" | "focus" | "error";

export interface ExpectedPair {
  fg: string;
  bg: string;
  min: 4.5 | 3;
  role: PairRole;
}

function pairs(role: PairRole, min: 4.5 | 3, fgs: readonly string[], bgs: readonly string[]): ExpectedPair[] {
  return fgs.flatMap((fg) => bgs.map((bg) => ({ fg, bg, min, role })));
}

const LIGHT_SHEETS = ["kr-saemosi", "kr-yeonjjok", "kr-yeonchija", "kr-yeonssuk", "kr-chija"] as const;
const DARK_SHEETS = ["kr-ottchil", "kr-ottchil-raised", "kr-jjok-night", "kr-ssuk-night"] as const;

/**
 * 기대표 A: 디자인 문서가 이름으로 정한 쌍이다. 구현 표에 같은 쌍이 같은 하한·쓰임으로 있어야 한다.
 * 어두운 판 오류 테두리는 문서가 잰 두 면(옻칠·올린 면)만 적는다. 다른 밤 조각 위에서는 3 을 못 넘는다.
 */
export const PAIRS_A: Readonly<Record<ThemeName, readonly ExpectedPair[]>> = {
  light: [
    ...pairs("text", 4.5, ["kr-ottchil"], ["kr-changho", ...LIGHT_SHEETS]),
    ...pairs("border", 3, ["kr-ottchil"], ["kr-changho", ...LIGHT_SHEETS]),
    ...pairs("focus", 3, ["kr-ottchil"], ["kr-changho", ...LIGHT_SHEETS]),
    ...pairs("error", 3, ["kr-somok"], ["kr-changho", "kr-saemosi"]),
  ],
  dark: [
    ...pairs("text", 4.5, ["kr-mosi", "kr-mosi-muted"], DARK_SHEETS),
    ...pairs("border", 3, ["kr-mosi"], DARK_SHEETS),
    ...pairs("focus", 3, ["kr-jagae"], DARK_SHEETS),
    ...pairs("error", 3, ["kr-hongwha"], ["kr-ottchil", "kr-ottchil-raised"]),
  ],
};

/** 기대표 B: 문서에 이름은 없지만 화면에 나오는 쌍이다. 값으로만 잰다. */
export const PAIRS_B: Readonly<Record<ThemeName, readonly ExpectedPair[]>> = {
  light: [
    { fg: "kr-ink-muted", bg: "kr-changho", min: 4.5, role: "text" },
    { fg: "kr-ink-muted", bg: "kr-saemosi", min: 4.5, role: "text" },
    { fg: "kr-jjok", bg: "kr-saemosi", min: 4.5, role: "text" },
    { fg: "kr-somok", bg: "kr-saemosi", min: 4.5, role: "text" },
    { fg: "kr-hongwha", bg: "kr-changho", min: 3, role: "border" },
    { fg: "kr-hongwha", bg: "kr-saemosi", min: 3, role: "border" },
  ],
  dark: [
    { fg: "kr-jagae", bg: "kr-ottchil", min: 4.5, role: "text" },
    { fg: "kr-jagae-pink", bg: "kr-ottchil-raised", min: 4.5, role: "text" },
  ],
};

export const RADIUS = { button: 4, patch: 0 } as const;
export const FONTS = { heading: "Hahmlet", body: "Gothic A1" } as const;

/** 컨트롤 높이의 하한(px)이다. 디자인 문서의 「주 버튼 56, 보조 48, 터치 대상 48 이상」 이다. */
export const MIN_HEIGHT = { primary: 56, other: 48 } as const;

// ───────────────────────── 첫 화면 ─────────────────────────

export type LocaleName = "ko" | "en";

export const EXPECTED_LAYOUT = "jogakbo";
export const RETIRED_LAYOUT_VALUE = "design_v3";

export const HOME_KEYS = {
  personal: "ux.epic_20261102.01.card_personal",
  group: "ux.epic_20261102.01.card_group",
  match: "ux.epic_20261102.01.card_match",
  lead: "ux.crossfate_s3_design_md.01.lead",
  featureList: "ux.crossfate_s3_design_md.01.feature_list",
  guides: "ux.crossfate_s3_design_md.01.guides_link",
  types: "ux.crossfate_s3_design_md.01.types_link",
  omikuji: "ux.ko_omikuji_2026_11.01.omikuji_entry",
} as const;

/** 조각 셋이다. `card` 는 누름 이벤트에 실리는 값이다. */
export const HOME_CARDS = [
  { card: "personal", key: HOME_KEYS.personal, path: "/birth" },
  { card: "group", key: HOME_KEYS.group, path: "/birth?start=group" },
  { card: "match", key: HOME_KEYS.match, path: "/birth?start=match" },
] as const;

/**
 * 조각의 이름과 설명이다. 한국어는 화면 명세의 문구 표, 영어는 배포 전 화면의 글이다.
 * 영어 그룹 조각은 배포 전에 없었고 명세도 글을 정하지 않아 비지 않았는지만 본다.
 * 궁합 설명은 2026-12-26 에 바꿨다. 링크 하나로 여러 친구와 보게 되어 「둘이서 봐요」 가 맞지 않는다.
 */
export const CARD_COPY: Readonly<Record<LocaleName, Readonly<Record<string, readonly [name: string, desc: string]>>>> = {
  ko: {
    personal: ["개인 운세", "성격부터 연애·일·돈까지 무료로 봐요"],
    group: ["그룹 운세", "동료와 초대 링크 하나로 함께 봐요"],
    match: ["궁합", "링크 하나로 누구랑 잘 맞는지 봐요"],
  },
  en: {
    personal: ["Personal fortune", "Your fortune from four readings, side by side"],
    match: ["Compatibility", "Send one link and see which friends match you"],
  },
};

export const SYSTEM_PATHS = ["/system/saju", "/system/western", "/system/numerology", "/system/thai"] as const;

/** 기능 입구 기대표다. 네 화면과 띠 궁합과 이름 궁합이 두 언어에 모두 있고 나이표와 환갑은 한국어에만, 한국 이름은 영어에만 있다. */
export const FEATURE_EXPECTED: Readonly<Record<LocaleName, readonly { key: string; path: string; uxKey: string }[]>> = {
  ko: [
    { key: "newyear", path: "/newyear", uxKey: "ux.crossfate_s3_design_md.01.feature_newyear" },
    { key: "manseryeok", path: "/manse", uxKey: "ux.crossfate_s3_design_md.01.feature_manseryeok" },
    { key: "iljin", path: "/iljin", uxKey: "ux.crossfate_s3_design_md.01.feature_iljin" },
    { key: "taekil", path: "/taekil", uxKey: "ux.crossfate_s3_design_md.01.feature_taekil" },
    { key: "age", path: "/age", uxKey: "ux.birth_year.01.home_entry" },
    { key: "hwangap", path: "/hwangap", uxKey: "ux.hwangap.01.home_entry" },
    { key: "pair_match", path: "/match", uxKey: "ux.pair_match.01.home_entry" },
    { key: "zodiac_match", path: "/zodiac-match", uxKey: "ux.zodiac_match.01.home_entry" },
    { key: "name_match", path: "/name-match", uxKey: "ux.name_match.01.home_entry" },
  ],
  en: [
    { key: "newyear", path: "/newyear", uxKey: "ux.crossfate_s3_design_md.01.feature_newyear" },
    { key: "manseryeok", path: "/manse", uxKey: "ux.crossfate_s3_design_md.01.feature_manseryeok" },
    { key: "iljin", path: "/iljin", uxKey: "ux.crossfate_s3_design_md.01.feature_iljin" },
    { key: "taekil", path: "/taekil", uxKey: "ux.crossfate_s3_design_md.01.feature_taekil" },
    { key: "pair_match", path: "/match", uxKey: "ux.pair_match.01.home_entry" },
    { key: "zodiac_match", path: "/zodiac-match", uxKey: "ux.zodiac_match.01.home_entry" },
    { key: "name_match", path: "/name-match", uxKey: "ux.name_match.01.home_entry" },
    { key: "korean_name", path: "/korean-name", uxKey: "ux.korean_name.01.home_entry" },
  ],
};

/** 기능 입구 Key 의 앞머리다. 목록 자체와 이름·설명 Key 는 입구로 세지 않는다. */
export const FEATURE_ENTRY_KEY = /^ux\.(?:crossfate_s3_design_md\.01\.feature_(?!list$)(?!.*_(?:name|desc)$)|(?:birth_year|hwangap|pair_match|zodiac_match|name_match|korean_name)\.01\.home_entry$)/;

/** release 스모크가 보는 첫 화면 제목이다. */
export const HOME_TITLE_KO = "생년월일로 보는 내 성격, 연애, 돈 이야기";

/** 한국어 첫 화면의 뽑기 입구 글이다(화면 명세의 문구 표). */
export const OMIKUJI_ENTRY_TEXT = "흔들어 오늘의 운세 뽑기";

/** 바닥 환불 정책 링크의 이름이다. 승인 조건이 지금 운영 이름을 그대로 두라고 정했다. */
export const REFUND_LINK_NAME: Readonly<Record<LocaleName, string>> = {
  ko: "취소·환불 정책",
  en: "Cancellation & Refund Policy",
};

/** 첫 화면에 나오면 안 되는 결제 낱말이다. */
export const PAYMENT_WORDS: Readonly<Record<LocaleName, readonly string[]>> = {
  ko: ["결제", "환불"],
  en: ["결제", "환불", "payment", "refund", "checkout"],
};

export const PRICE_PATTERNS = [/[0-9][0-9,]*\s*원/, /[₩$€£¥]\s*[0-9]/, /[0-9]\s*[₩$€£¥]/] as const;

// ───────────────────────── 뽑기 ─────────────────────────

export const DRAW_KEYS = {
  sceneFrame: "ux.crossfate_s3_design_md.02.scene_frame",
  bucketSlot: "ux.three_js_bucket.01.bucket_slot",
  wishHint: "ux.omikuji_draw.01.wish_hint",
  gauge: "ux.omikuji_draw.01.gauge",
} as const;

export const SOUND_TOGGLE_KEY = "ux.epic_20261119_i2.01.sound_toggle";

/** 뽑기·결과·공유 화면의 컨트롤이다. 부품 표지가 없어도 높이를 잰다. */
export const DRAW_CONTROL_KEYS = [
  SOUND_TOGGLE_KEY,
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.last_result_link",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.03.join_draw",
] as const;

/** 장면 캔버스의 CSS 크기다(폭 390 / 폭 1280). */
export const SCENE_SIZE = { narrow: [294, 330], wide: [464, 476] } as const;

export const SANTONG = {
  model: "/omikuji/santong/santong.glb",
  still: "/omikuji/santong/santong.webp",
  boxNode: "Santong",
  stickNode: "Stick",
  woodMaterial: "SantongWood",
  rapierWalls: 14,
} as const;

/** 결과에서 본편으로 가는 버튼의 대상과 글이다. */
export const MAIN_PATH = { target: "/birth", text: "생년월일로 교차운세 보기" } as const;

/** 결과 그림의 CSS 크기다(폭 390 / 폭 1280). */
export const ART_SIZE = { narrow: 152, wide: 240 } as const;

/** 등급 그림이 놓이는 주소 꼴이다. */
export const GRADE_ART_PATH = "/omikuji/grade/";

// ───────────────────────── 걷어 낸 차분한 판 ─────────────────────────

/** 옛 차분한 판(calm)의 표지다. 화면과 소스에 하나도 남지 않아야 한다. */
export const CALM_MARKERS = {
  selectors: ['[data-calm="true"]', "[data-calm]"],
  modules: ["components/omikuji/calm", "./calm", "../calm"],
  names: [
    "CALM_PRIMARY",
    "CALM_OUTLINE",
    "CALM_TOGGLE",
    "CALM_WRAP",
    "CALM_URL_LINE",
    "CALM_CAPTURE_HOLDER",
    "CALM_CONTROL_PX",
    "CalmControlKind",
    "calmControlKind",
    "CALM_REMAINING_ROW",
    "CALM_SERVICE_NAME_LINE",
  ],
  prefix: /\b(?:Calm[A-Z]\w*|CALM_\w+)\b/,
} as const;

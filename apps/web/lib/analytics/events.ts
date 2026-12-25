/**
 * 분석 이벤트 이름·허용 값·주소 정리.
 * 부수 효과가 없고 서버·브라우저가 함께 쓴다.
 */
import { TYPE_KEYS } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";

import type { HomeCardId } from "@/components/home/messages";
import { SUPPORTED_LOCALES } from "@/i18n/config";
import { OPERATOR_LOCALES, type OperatorLocale } from "@/i18n/locale-route";
import { NEWYEAR_LOCALES, type NewyearLocale } from "@/i18n/newyear-locales";
import type { HomeLayout } from "@/lib/home/layout";
import { TRAIT_AXES } from "@/server/result-view/timing-item";
import type { TraitAxis } from "@/server/result-view/timing-item";
import { RESULT_SECTION_KEYS } from "@/server/result-view/section-groups";
import type { ResultSectionKey } from "@/server/result-view/section-groups";
import { SUBTYPE_CODES } from "@/server/result-view/subtypes";
import type { SubtypeCode } from "@/server/result-view/subtypes";
// 타입만 가져온다. 컴파일 때 지워지므로 서버 전용 모듈과 클라이언트 컴포넌트가 번들에 끌려오지 않는다.
import type { MatchShareMethod, MatchShareState } from "@/components/ShareBar";
import type { TaekilPurpose } from "@crossfate/engines/date-tools";
import type { DateTool, DateToolPlace } from "@/lib/date-tools/entries";
import type { InviteRole } from "@/server/invite/invite-role";
// 이 줄만 값 import 다. grades.ts 는 다른 모듈을 import 하지 않는 상수 파일이라 번들에 끌려오는 것이 없다.
import { OMIKUJI_GRADES, OMIKUJI_SLIP_GRADE_VALUES, OMIKUJI_VISITS } from "@/server/omikuji/grades";
import type { OmikujiAnyGrade, OmikujiInput, OmikujiSlipGradeValue, OmikujiVisit } from "@/server/omikuji/grades";
import type { TypeCtaPosition } from "@/server/type-pages/ux-key";
// 판 이름 셋(webgl·fallback·svg_only)이다(ADR-0069 2.7). render-variant 는 다른 모듈을 끌어오지 않는 순수 파일이다.
import { OMIKUJI_RENDERS, type OmikujiRender } from "@/components/omikuji/render-variant";
// share-marker 는 타입만 import 하는 순수 파일이라 번들에 끌려오는 것이 없다.
import { SHARE_SURFACES } from "@/lib/share/share-marker";
import type { ShareClickMethod, ShareSurface } from "@/lib/share/share-marker";

import type { EntryLang, EntryPageType, EntrySource, EntryViewParams } from "./entry-source";

export type CheckoutProduct = "luck-deep" | "match-deep";

/** 신년 입력 화면으로 가는 입구가 놓인 화면이다. 개인 결과, 공유로 연 신년 결과, 가족 띠 화면이다. */
export const NEWYEAR_ENTRY_PLACES = ["result", "shared", "family"] as const;
export type NewyearEntryPlace = (typeof NEWYEAR_ENTRY_PLACES)[number];

/** 결과·공유 화면 이벤트(저장·공유·본편 길·공유 페이지)가 받는 등급이다. 옛 일곱 단계 기록과 쪽지 열 등급을 함께 받는다. */
const OMIKUJI_RESULT_GRADES: readonly string[] = [...OMIKUJI_GRADES, ...OMIKUJI_SLIP_GRADE_VALUES];

/** 유입·공유 이벤트의 허용 값이다(ADR-0076 6절). */
const ENTRY_SOURCES: readonly EntrySource[] = ["share", "search", "direct", "other"];
const ENTRY_LANGS: readonly EntryLang[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];
const ENTRY_PAGE_TYPES: readonly EntryPageType[] = ["home", "guide", "system", "compare", "type", "omikuji", "result"];
const SHARE_CLICK_METHODS: readonly ShareClickMethod[] = ["kakao", "link", "system"];

type InviteRoleValue = InviteRole;
type MatchShareStateValue = MatchShareState;
type MatchShareMethodValue = MatchShareMethod;
type RewardProduct = CheckoutProduct;
type RewardSurface = "result_card" | "detail";
type RewardLocale = "ko" | "en";
type RewardUnavailableReason = "no_fill" | "unsupported" | "no_consent";

export interface AnalyticsEventParamMap {
  home_view: { layout: HomeLayout };
  home_card_click: { card: HomeCardId };
  checkout_view: { product: CheckoutProduct };
  purchase_button_click: { product: CheckoutProduct };
  result_view: { type_key: TypeKey; type_changed: "true" | "false" };
  result_section_view: { section: "timing" };
  // 세부형 문장 항목만 variant 에 그 결과 세부형 코드를 단다.
  trait_feedback: { axis: TraitAxis; value: "yes" | "no"; variant?: SubtypeCode };
  result_section_open: { section: ResultSectionKey };
  // 반응 항목 묶음이 그려졌을 때 한 번. variant 는 그 결과의 세부형 코드다.
  reaction_view: { variant: SubtypeCode };
  invite_view: { role: InviteRoleValue };
  invite_submit: { role: InviteRoleValue };
  match_share_box_view: { state: MatchShareStateValue };
  match_share_click: { state: MatchShareStateValue; method: MatchShareMethodValue };
  type_page_view: { type_key: TypeKey };
  type_cta_click: { type_key: TypeKey; cta_position: TypeCtaPosition };
  reward_offer_view: { product: RewardProduct; surface: RewardSurface; locale: RewardLocale };
  reward_ad_start: { product: RewardProduct; surface: RewardSurface; locale: RewardLocale };
  reward_ad_granted: { product: CheckoutProduct; locale: RewardLocale };
  reward_ad_unavailable: { product: CheckoutProduct; locale: RewardLocale; reason: RewardUnavailableReason };
  // 새로 뽑으면 늘 쪽지 열 등급이다. 허용 값 표도 열 등급만 둔다(ADR-0069 2.7).
  omikuji_draw: { grade: OmikujiSlipGradeValue; draw_index: "1" | "2" | "3"; input: OmikujiInput; visit: OmikujiVisit; render: OmikujiRender };
  omikuji_share_view: { grade: OmikujiAnyGrade };
  omikuji_share: { grade: OmikujiAnyGrade; method: "image" | "link" | "native" };
  omikuji_saju_cta_view: { grade: OmikujiAnyGrade };
  omikuji_saju_cta_click: { grade: OmikujiAnyGrade };
  omikuji_shared_view: { grade: OmikujiAnyGrade };
  // 첫 화면의 뽑기 입구를 눌렀다(ADR-0055 2.2). 자리 값은 home 하나뿐이다.
  omikuji_entry_click: { placement: "home" };
  // 출생 정보 입력을 시작한 사실만 보낸다. 매개변수는 없다. 보내는 코드는 뒤 task 가 둔다.
  calc_start: Record<never, never>;
  // 뽑기 화면을 봤다(ADR-0056 2.6). GA4 표준 이벤트를 뽑기 화면 하나에서만 손으로 보낸다. 주소는 쿼리·조각을 뗀 값이다.
  page_view: { page_location: string };
  // 뽑기 화면 산통을 어느 판으로 그렸는지 알린다(ADR-0057 2.3). 허용 값 표는 TASK-1 이 더한다. 그전까지는 거르기가 막아 보내지 않는다.
  omikuji_render: { render: OmikujiRender };
  // 상자 장면이 SVG 로 물러섰다(ADR-0069 6절). 매개변수는 없다. 보내는 코드는 뒤 task 가 둔다.
  omikuji_fallback: Record<string, never>;
  // 언어 자동 넘김·언어 바꿈·고른 언어와 다른 화면을 알린다(ADR-0074 6절). `LocaleSignalBeacon` 이 보낸다.
  locale_auto_route: { locale: OperatorLocale; browser_lang: string };
  locale_switch: { from: OperatorLocale; to: OperatorLocale };
  locale_pref_ignored: { pref: OperatorLocale; served: OperatorLocale };
  // 신년 화면이 보내는 이벤트다(ADR-0077 6절). 생년월일과 괘 키는 담지 않는다.
  newyear_content_view: { surface: "result" | "ddi_page"; lang: NewyearLocale };
  newyear_form_view: { lang: NewyearLocale };
  newyear_result_view: { lang: NewyearLocale; input: "birth_date" | "birth_year" };
  ddi_page_view: { lang: NewyearLocale };
  ddi_page_cta_click: { lang: NewyearLocale };
  newyear_share_view: { kind: "tojeong" | "ddi"; lang: NewyearLocale };
  newyear_share: { kind: "tojeong" | "ddi"; method: "kakao" | "web_share" | "copy"; lang: NewyearLocale };
  newyear_shared_open: { lang: NewyearLocale };
  newyear_cross_view: { kind: "tojeong" | "ddi"; lang: NewyearLocale };
  newyear_cross_click: { kind: "tojeong" | "ddi"; lang: NewyearLocale };
  tojeong_form_view: Record<string, never>;
  // 거르기가 글자 값만 받아 해를 글자로 둔다.
  tojeong_result_view: { year: "2027"; calendar_input: "solar" | "lunar" };
  tojeong_month_view: Record<string, never>;
  ddi_result_view: { samjae: "none" | "deul" | "nul" | "nal"; basis_split: "true" | "false" };
  // 가족 띠·삼재 화면과 신년 입력 화면으로 가는 입구다. 이름표·태어난 해·띠·사람 수는 담지 않는다.
  newyear_family_view: { lang: NewyearLocale };
  newyear_family_result: { lang: NewyearLocale };
  newyear_entry_click: { place: NewyearEntryPlace; lang: NewyearLocale };
  // 세션 첫 화면의 유입 길과 공유 묶음의 노출·누름을 알린다(ADR-0076 6절). `EntryViewBeacon`·`ShareViewTracker`·공유 상자들이 보낸다.
  entry_view: EntryViewParams;
  share_view: { surface: ShareSurface };
  share_click: { surface: ShareSurface; method: ShareClickMethod };
  // 만세력·오늘의 일진·택일 화면과 그 입구(ADR-0081 6절). 출생 입력과 고른 달·날짜는 싣지 않는다.
  date_tool_open: { tool: DateTool };
  date_tool_result: { tool: DateTool };
  taekil_reason_view: Record<string, never>;
  taekil_reason_open: { purpose: TaekilPurpose };
  date_tool_entry_view: { place: DateToolPlace };
  date_tool_entry_click: { place: DateToolPlace; tool: DateTool };
}

export type AnalyticsEventName = keyof AnalyticsEventParamMap;

export const ANALYTICS_EVENT_PARAMS = {
  home_view: ["layout"],
  home_card_click: ["card"],
  checkout_view: ["product"],
  purchase_button_click: ["product"],
  result_view: ["type_key", "type_changed"],
  result_section_view: ["section"],
  trait_feedback: ["axis", "value", "variant"],
  result_section_open: ["section"],
  reaction_view: ["variant"],
  invite_view: ["role"],
  invite_submit: ["role"],
  match_share_box_view: ["state"],
  match_share_click: ["state", "method"],
  type_page_view: ["type_key"],
  type_cta_click: ["type_key", "cta_position"],
  reward_offer_view: ["product", "surface", "locale"],
  reward_ad_start: ["product", "surface", "locale"],
  reward_ad_granted: ["product", "locale"],
  reward_ad_unavailable: ["product", "locale", "reason"],
  omikuji_draw: ["grade", "draw_index", "input", "visit", "render"],
  omikuji_share_view: ["grade"],
  omikuji_share: ["grade", "method"],
  omikuji_saju_cta_view: ["grade"],
  omikuji_saju_cta_click: ["grade"],
  omikuji_shared_view: ["grade"],
  omikuji_entry_click: ["placement"],
  calc_start: [],
  page_view: ["page_location"],
  omikuji_render: ["render"],
  omikuji_fallback: [],
  locale_auto_route: ["locale", "browser_lang"],
  locale_switch: ["from", "to"],
  locale_pref_ignored: ["pref", "served"],
  newyear_content_view: ["surface", "lang"],
  newyear_form_view: ["lang"],
  newyear_result_view: ["lang", "input"],
  ddi_page_view: ["lang"],
  ddi_page_cta_click: ["lang"],
  newyear_share_view: ["kind", "lang"],
  newyear_share: ["kind", "method", "lang"],
  newyear_shared_open: ["lang"],
  newyear_cross_view: ["kind", "lang"],
  newyear_cross_click: ["kind", "lang"],
  tojeong_form_view: [],
  tojeong_result_view: ["year", "calendar_input"],
  tojeong_month_view: [],
  ddi_result_view: ["samjae", "basis_split"],
  newyear_family_view: ["lang"],
  newyear_family_result: ["lang"],
  newyear_entry_click: ["place", "lang"],
  entry_view: ["entry", "lang", "page_type"],
  share_view: ["surface"],
  share_click: ["surface", "method"],
  date_tool_open: ["tool"],
  date_tool_result: ["tool"],
  taekil_reason_view: [],
  taekil_reason_open: ["purpose"],
  date_tool_entry_view: ["place"],
  date_tool_entry_click: ["place", "tool"],
} as const satisfies Readonly<Record<AnalyticsEventName, readonly string[]>>;

export const ANALYTICS_PARAM_VALUES = {
  layout: ["dashboard", "jogakbo"],
  card: ["personal", "group", "match"],
  product: ["luck-deep", "match-deep"],
  type_key: TYPE_KEYS,
  type_changed: ["true", "false"],
  section: ["timing"],
  axis: TRAIT_AXES,
  value: ["yes", "no"],
  role: ["owner", "guest"],
  state: ["locked", "unlocked"],
  method: ["kakao", "copy", "native"],
  variant: SUBTYPE_CODES,
} as const;

/** 이벤트마다 같은 이름의 매개변수에 다른 허용 값을 줄 때 쓰는 표다. 여기 있으면 `ANALYTICS_PARAM_VALUES` 보다 먼저 본다. */
export const ANALYTICS_EVENT_PARAM_VALUES: Readonly<
  Partial<Record<AnalyticsEventName, Readonly<Record<string, readonly string[]>>>>
> = {
  home_view: { layout: ["dashboard", "jogakbo"] },
  home_card_click: { card: ["personal", "group", "match"] },
  result_section_open: { section: RESULT_SECTION_KEYS },
  result_section_view: { section: ["timing"] },
  type_cta_click: { cta_position: ["top", "systems", "bottom"] },
  reward_offer_view: { product: ["luck-deep", "match-deep"], surface: ["result_card", "detail"], locale: ["ko", "en"] },
  reward_ad_start: { product: ["luck-deep", "match-deep"], surface: ["result_card", "detail"], locale: ["ko", "en"] },
  reward_ad_granted: { product: ["luck-deep", "match-deep"], locale: ["ko", "en"] },
  reward_ad_unavailable: { product: ["luck-deep", "match-deep"], locale: ["ko", "en"], reason: ["no_fill", "unsupported", "no_consent"] },
  omikuji_draw: { grade: OMIKUJI_SLIP_GRADE_VALUES, draw_index: ["1", "2", "3"], input: ["shake", "alt"], visit: OMIKUJI_VISITS, render: OMIKUJI_RENDERS },
  omikuji_share_view: { grade: OMIKUJI_RESULT_GRADES },
  omikuji_share: { grade: OMIKUJI_RESULT_GRADES, method: ["image", "link", "native"] },
  omikuji_saju_cta_view: { grade: OMIKUJI_RESULT_GRADES },
  omikuji_saju_cta_click: { grade: OMIKUJI_RESULT_GRADES },
  omikuji_shared_view: { grade: OMIKUJI_RESULT_GRADES },
  omikuji_entry_click: { placement: ["home"] },
  omikuji_render: { render: OMIKUJI_RENDERS },
  locale_auto_route: { locale: OPERATOR_LOCALES },
  locale_switch: { from: OPERATOR_LOCALES, to: OPERATOR_LOCALES },
  locale_pref_ignored: { pref: OPERATOR_LOCALES, served: OPERATOR_LOCALES },
  newyear_content_view: { surface: ["result", "ddi_page"], lang: NEWYEAR_LOCALES },
  newyear_form_view: { lang: NEWYEAR_LOCALES },
  newyear_result_view: { lang: NEWYEAR_LOCALES, input: ["birth_date", "birth_year"] },
  ddi_page_view: { lang: NEWYEAR_LOCALES },
  ddi_page_cta_click: { lang: NEWYEAR_LOCALES },
  newyear_share_view: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LOCALES },
  newyear_share: { kind: ["tojeong", "ddi"], method: ["kakao", "web_share", "copy"], lang: NEWYEAR_LOCALES },
  newyear_shared_open: { lang: NEWYEAR_LOCALES },
  newyear_cross_view: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LOCALES },
  newyear_cross_click: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LOCALES },
  tojeong_result_view: { year: ["2027"], calendar_input: ["solar", "lunar"] },
  ddi_result_view: { samjae: ["none", "deul", "nul", "nal"], basis_split: ["true", "false"] },
  newyear_family_view: { lang: NEWYEAR_LOCALES },
  newyear_family_result: { lang: NEWYEAR_LOCALES },
  newyear_entry_click: { place: NEWYEAR_ENTRY_PLACES, lang: NEWYEAR_LOCALES },
  entry_view: { entry: ENTRY_SOURCES, lang: ENTRY_LANGS, page_type: ENTRY_PAGE_TYPES },
  share_view: { surface: SHARE_SURFACES },
  share_click: { surface: SHARE_SURFACES, method: SHARE_CLICK_METHODS },
  date_tool_open: { tool: ["manse", "iljin", "taekil"] },
  date_tool_result: { tool: ["manse", "iljin", "taekil"] },
  taekil_reason_open: { purpose: ["move", "marriage", "opening", "contract"] },
  date_tool_entry_view: { place: ["home", "result"] },
  date_tool_entry_click: { place: ["home", "result"], tool: ["manse", "iljin", "taekil"] },
};

/** 값이 없어도 되는 허용 키. 값이 없으면 그 키만 빼고 보내며 값이 있으면 허용 값 안이어야 한다. */
export const ANALYTICS_OPTIONAL_PARAMS: Readonly<Partial<Record<AnalyticsEventName, readonly string[]>>> = {
  trait_feedback: ["variant"],
  entry_view: ["lang", "page_type"],
};

/** 허용 값 목록 대신 주소 정리 규칙으로 거르는 키다. 값은 `origin + pathname` 이고 경로의 아이디는 `sanitizePageUrl` 처럼 가린다. */
const PAGE_URL_PARAMS: ReadonlySet<string> = new Set(["page_location"]);

/** 허용 값 목록 대신 정규식으로 거르는 키다. `browser_lang` 은 주 언어 태그 2~3자나 `und` 만 보낸다(ADR-0074 2.5). */
const PATTERN_PARAMS: ReadonlyMap<string, RegExp> = new Map([["browser_lang", /^([a-z]{2,3}|und)$/]]);

/** 주소로 읽히면 쿼리·조각을 떼고 아이디를 가린 값을, 읽히지 않으면 null 을 낸다. */
function sanitizePageUrlParam(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const cleaned = sanitizePageUrl(value, new URL(value).origin);
    return cleaned === "" ? null : cleaned;
  } catch {
    return null;
  }
}

/** 이벤트의 허용 키 전부가 허용 값 안일 때만 그 키들을 담은 새 객체를 낸다. 하나라도 밖이면 null 이다. */
export function sanitizeEventParams<E extends AnalyticsEventName>(
  name: E,
  params: AnalyticsEventParamMap[E],
): Record<string, string> | null {
  const keys: readonly string[] = ANALYTICS_EVENT_PARAMS[name];
  const allowedValues: Readonly<Record<string, readonly string[]>> = ANALYTICS_PARAM_VALUES;
  const eventValues = ANALYTICS_EVENT_PARAM_VALUES[name];
  const optionalKeys = ANALYTICS_OPTIONAL_PARAMS[name];
  const sanitized: Record<string, string> = {};
  for (const key of keys) {
    const value = (params as Record<string, unknown>)[key];
    if (value === undefined && optionalKeys?.includes(key)) continue;
    if (PAGE_URL_PARAMS.has(key)) {
      const url = sanitizePageUrlParam(value);
      if (url === null) return null;
      sanitized[key] = url;
      continue;
    }
    if (typeof value === "string" && PATTERN_PARAMS.get(key)?.test(value)) {
      sanitized[key] = value;
      continue;
    }
    const allowed = eventValues?.[key] ?? allowedValues[key];
    if (typeof value !== "string" || allowed === undefined || !allowed.includes(value)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`분석 이벤트 ${name} 의 ${key} 값이 허용 목록 밖이라 보내지 않는다`);
      }
      return null;
    }
    sanitized[key] = value;
  }
  return sanitized;
}

/** 아이디가 따라붙는 경로 키워드. 이 목록 밖 경로의 아이디는 지우지 못하므로 새 이벤트 자리가 생기면 함께 고친다. */
const ID_FOLLOWS = new Set(["result", "match", "group", "report", "checkout", "payment", "invite", "r", "bell"]);

export function sanitizePageUrl(href: string, siteOrigin: string): string {
  if (href === "") return "";
  try {
    const url = new URL(href);
    const siteUrlOrigin = new URL(siteOrigin).origin;
    if (url.origin !== siteUrlOrigin) return `${url.origin}/`;
    const parts = url.pathname.split("/");
    const masked = parts.map((part, index) =>
      index > 0 && ID_FOLLOWS.has(parts[index - 1] ?? "") ? "_" : part,
    );
    return `${url.origin}${masked.join("/")}`;
  } catch {
    return "";
  }
}

export function pageKind(
  pathname: string,
): "home" | "birth" | "result" | "match" | "legal" | "other" {
  const parts = pathname.split("/").filter((part) => part !== "");
  if (parts[0] !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(parts[0])) {
    parts.shift();
  }
  const first = parts[0];
  if (first === undefined) return "home";
  if (first === "birth" || first === "result" || first === "match" || first === "legal") {
    return first;
  }
  return "other";
}

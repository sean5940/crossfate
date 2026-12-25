import { TYPE_KEYS } from "@crossfate/axes";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  RESULT_SECTION_GROUP_OF,
  RESULT_SECTION_GROUP_ORDER,
  RESULT_SECTION_KEYS,
} from "@/server/result-view/section-groups";
import { TYPE_CTA_UX_KEY } from "@/server/type-pages/ux-key";

import {
  ANALYTICS_EVENT_PARAMS,
  ANALYTICS_EVENT_PARAM_VALUES,
  ANALYTICS_PARAM_VALUES,
  sanitizeEventParams,
  sanitizePageUrl,
} from "../events";

/** 신년 화면이 있는 언어다. */
const NEWYEAR_LANGS = ["ko", "en", "ja", "zh-hant", "th", "vi"];
const ORIGIN = "https://crossfate.app";
const OMIKUJI_GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"];
// 쪽지 열 등급은 ADR-0069 6절 표의 글자다. 뽑기 이벤트는 이 열 등급만 받는다(ADR-0069 2.7).
const OMIKUJI_SLIP_GRADES = [
  "daikichi",
  "kichi",
  "chukichi",
  "shokichi",
  "hankichi",
  "suekichi",
  "sueshokichi",
  "shokyo",
  "kyo",
  "daikyo",
];
// 결과·공유 화면 이벤트는 옛 일곱 단계 뒤에 쪽지 열 등급을 함께 받는다.
const OMIKUJI_RESULT_GRADES = [...OMIKUJI_GRADES, ...OMIKUJI_SLIP_GRADES];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("새 분석 이벤트의 매개변수 거르기", () => {
  it("구획 펼침 이벤트는 section 이 구획 키이면 그 값을 통과시킨다", () => {
    expect(sanitizeEventParams("result_section_open", { section: "love" })).toEqual({ section: "love" });
  });

  it("시기 문단 노출 이벤트는 section 이 love 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("result_section_view", { section: "love" } as never)).toBeNull();
  });

  it("공유 클릭 이벤트는 method 가 fax 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("match_share_click", { state: "locked", method: "fax" } as never)).toBeNull();
  });

  it("공유 클릭 이벤트는 state 와 method 가 모두 허용 값이면 두 키를 통과시킨다", () => {
    expect(sanitizeEventParams("match_share_click", { state: "locked", method: "kakao" })).toEqual({
      state: "locked",
      method: "kakao",
    });
  });

  it("초대 화면 이벤트는 role 이 허용 값 밖이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("invite_view", { role: "admin" } as never)).toBeNull();
  });

  it("유형 페이지 조회 이벤트는 type_key 가 유형 키이면 그 값을 통과시킨다", () => {
    const typeKey = TYPE_KEYS[0]!;
    expect(sanitizeEventParams("type_page_view", { type_key: typeKey })).toEqual({ type_key: typeKey });
  });

  it("유형 버튼 클릭 이벤트는 cta_position 이 top·systems·bottom 이면 type_key 와 함께 통과시킨다", () => {
    const typeKey = TYPE_KEYS[0]!;
    for (const ctaPosition of ["top", "systems", "bottom"] as const) {
      expect(sanitizeEventParams("type_cta_click", { type_key: typeKey, cta_position: ctaPosition })).toEqual({
        type_key: typeKey,
        cta_position: ctaPosition,
      });
    }
  });

  it("유형 버튼 클릭 이벤트는 cta_position 이 middle 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      sanitizeEventParams("type_cta_click", { type_key: TYPE_KEYS[0]!, cta_position: "middle" } as never),
    ).toBeNull();
  });

  it("유형 버튼 클릭 이벤트는 type_key 가 유형 키 밖이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      sanitizeEventParams("type_cta_click", { type_key: "없는-유형", cta_position: "top" } as never),
    ).toBeNull();
  });

  it("유형 버튼 클릭 이벤트가 허용하는 위치는 버튼 위치별 UX Key 표의 키와 같다", () => {
    expect(ANALYTICS_EVENT_PARAM_VALUES.type_cta_click?.cta_position).toEqual(Object.keys(TYPE_CTA_UX_KEY));
  });
});

describe("초대 화면 주소의 아이디 가리기", () => {
  it("로캘 없는 초대 주소도 아이디를 밑줄로 바꾸고 쿼리와 해시를 뗀다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/invite/abc123?from=link#form`, ORIGIN)).toBe(`${ORIGIN}/invite/_`);
  });
});

describe("ADR-0029 가 정한 분석·구획 상수", () => {
  it("새 다섯 이벤트의 매개변수 이름이 ADR 표와 같다", () => {
    expect([
      ANALYTICS_EVENT_PARAMS.result_section_open,
      ANALYTICS_EVENT_PARAMS.invite_view,
      ANALYTICS_EVENT_PARAMS.invite_submit,
      ANALYTICS_EVENT_PARAMS.match_share_box_view,
      ANALYTICS_EVENT_PARAMS.match_share_click,
    ]).toEqual([["section"], ["role"], ["role"], ["state"], ["state", "method"]]);
  });

  it("role·state·method 의 허용 값이 ADR 표와 같다", () => {
    expect([ANALYTICS_PARAM_VALUES.role, ANALYTICS_PARAM_VALUES.state, ANALYTICS_PARAM_VALUES.method]).toEqual([
      ["owner", "guest"],
      ["locked", "unlocked"],
      ["kakao", "copy", "native"],
    ]);
  });

  it("이벤트별 허용 값 표가 구획 펼침은 구획 키 전체이고 시기 문단 노출은 timing 하나다", () => {
    expect(ANALYTICS_EVENT_PARAM_VALUES).toEqual({
      home_view: { layout: ["dashboard", "jogakbo"] },
      home_card_click: { card: ["personal", "group", "match"] },
      result_section_open: { section: RESULT_SECTION_KEYS },
      result_section_view: { section: ["timing"] },
      type_cta_click: { cta_position: ["top", "systems", "bottom"] },
      reward_offer_view: { product: ["luck-deep", "match-deep"], surface: ["result_card", "detail"], locale: ["ko", "en"] },
      reward_ad_start: { product: ["luck-deep", "match-deep"], surface: ["result_card", "detail"], locale: ["ko", "en"] },
      reward_ad_granted: { product: ["luck-deep", "match-deep"], locale: ["ko", "en"] },
      reward_ad_unavailable: { product: ["luck-deep", "match-deep"], locale: ["ko", "en"], reason: ["no_fill", "unsupported", "no_consent"] },
      omikuji_draw: {
        grade: OMIKUJI_SLIP_GRADES,
        draw_index: ["1", "2", "3"],
        input: ["shake", "alt"],
        visit: ["first", "return", "repeat"],
        render: ["webgl", "fallback", "svg_only"],
      },
      omikuji_share_view: { grade: OMIKUJI_RESULT_GRADES },
      omikuji_share: { grade: OMIKUJI_RESULT_GRADES, method: ["image", "link", "native"] },
      omikuji_saju_cta_view: { grade: OMIKUJI_RESULT_GRADES },
      omikuji_saju_cta_click: { grade: OMIKUJI_RESULT_GRADES },
      omikuji_shared_view: { grade: OMIKUJI_RESULT_GRADES },
      omikuji_entry_click: { placement: ["home"] },
      omikuji_render: { render: ["webgl", "fallback", "svg_only"] },
      locale_auto_route: { locale: ["ko", "en", "ja", "zh-hant", "th", "vi"] },
      locale_switch: {
        from: ["ko", "en", "ja", "zh-hant", "th", "vi"],
        to: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      },
      locale_pref_ignored: {
        pref: ["ko", "en", "ja", "zh-hant", "th", "vi"],
        served: ["ko", "en", "ja", "zh-hant", "th", "vi"],
      },
      newyear_content_view: { surface: ["result", "ddi_page"], lang: NEWYEAR_LANGS },
      newyear_form_view: { lang: NEWYEAR_LANGS },
      newyear_result_view: { lang: NEWYEAR_LANGS, input: ["birth_date", "birth_year"] },
      ddi_page_view: { lang: NEWYEAR_LANGS },
      ddi_page_cta_click: { lang: NEWYEAR_LANGS },
      newyear_share_view: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LANGS },
      newyear_share: { kind: ["tojeong", "ddi"], method: ["kakao", "web_share", "copy"], lang: NEWYEAR_LANGS },
      newyear_shared_open: { lang: NEWYEAR_LANGS },
      newyear_cross_view: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LANGS },
      newyear_cross_click: { kind: ["tojeong", "ddi"], lang: NEWYEAR_LANGS },
      tojeong_result_view: { year: ["2027"], calendar_input: ["solar", "lunar"] },
      ddi_result_view: { samjae: ["none", "deul", "nul", "nal"], basis_split: ["true", "false"] },
      newyear_family_view: { lang: NEWYEAR_LANGS },
      newyear_family_result: { lang: NEWYEAR_LANGS },
      newyear_entry_click: { place: ["result", "shared", "family"], lang: NEWYEAR_LANGS },
      entry_view: {
        entry: ["share", "search", "direct", "other"],
        lang: ["ko", "en", "ja", "zh-hant", "th", "vi"],
        page_type: ["home", "guide", "system", "compare", "type", "omikuji", "result"],
      },
      share_view: { surface: ["omikuji", "result", "match", "group", "taekil"] },
      share_click: { surface: ["omikuji", "result", "match", "group", "taekil"], method: ["kakao", "link", "system"] },
      date_tool_open: { tool: ["manse", "iljin", "taekil"] },
      date_tool_result: { tool: ["manse", "iljin", "taekil"] },
      taekil_reason_open: { purpose: ["move", "marriage", "opening", "contract"] },
      date_tool_entry_view: { place: ["home", "result"] },
      date_tool_entry_click: { place: ["home", "result"], tool: ["manse", "iljin", "taekil"] },
    });
  });

  it("유형 소개 이벤트 둘의 매개변수 이름이 ADR-0032 와 같다", () => {
    expect([ANALYTICS_EVENT_PARAMS.type_page_view, ANALYTICS_EVENT_PARAMS.type_cta_click]).toEqual([
      ["type_key"],
      ["type_key", "cta_position"],
    ]);
  });

  it("구획 키는 ADR 표의 열한 개가 앞에 오고 모든 키가 묶음 하나에 든다", () => {
    expect(RESULT_SECTION_KEYS.slice(0, 11)).toEqual([
      "personality",
      "love",
      "work",
      "money",
      "this_year",
      "life_flow",
      "decade",
      "luck_flow",
      "caution",
      "luck_items",
      "method",
    ]);
    expect(RESULT_SECTION_GROUP_ORDER).toEqual(["self", "timing", "more"]);
    expect(RESULT_SECTION_KEYS.map((key) => RESULT_SECTION_GROUP_OF[key])).toEqual([
      "self",
      "self",
      "self",
      "self",
      "timing",
      "timing",
      "timing",
      "timing",
      "timing",
      "more",
      "more",
      "more",
      "more",
    ]);
  });
});

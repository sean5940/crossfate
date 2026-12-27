import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MatchProfile } from "@crossfate/narrate";

import { ROW_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import { getMessages } from "@/i18n/messages";

import { MatchHero } from "../MatchPanels";

const t = getMessages("ko").ui.match;

// MatchHero 가 읽는 네 필드만 채운다. 점수 87 은 다른 글자와 겹치지 않는 값이다.
const profile = {
  title: "서로 결이 닮은 두 사람",
  score: 87,
  grade: "손발이 척척 맞는 사이",
  summary: "함께 있으면 편한 사이예요.",
} as unknown as MatchProfile;

function renderHero(extra: { scoreVisible?: boolean } = {}): string {
  return renderToStaticMarkup(createElement(MatchHero, { profile, t, ...extra }));
}

// 점수가 보이는 화면의 마크업 전문이다. 무료 기간 기록 화면이 이 모양으로 나간다.
const SCORED_MARKUP =
  `<section data-ui="patch" class="${patchClass("kr-yeonchija")}">` +
  "<div>" +
  `<p class="${KR_CAPTION}">${t.heroEyebrow}</p>` +
  `<h2 class="${KR_HEADLINE} mt-1 break-keep">서로 결이 닮은 두 사람</h2>` +
  '<div class="mt-4 flex items-baseline gap-1">' +
  `<span class="${KR_DISPLAY} tabular-nums">87</span>` +
  `<span class="${KR_LABEL}">점</span>` +
  "</div>" +
  `<p class="${KR_BODY} mt-1 font-bold break-keep [overflow-wrap:anywhere]">손발이 척척 맞는 사이</p>` +
  '<div class="mt-3 h-2 overflow-hidden bg-(--kr-seam-line)">' +
  '<div class="h-full bg-(--kr-text)" style="width:87%"></div>' +
  "</div>" +
  "</div>" +
  `<div class="${ROW_CLASS}">` +
  `<p class="${KR_BODY}">함께 있으면 편한 사이예요.</p>` +
  "</div>" +
  "</section>";

describe("궁합 상단 점수 표시", () => {
  // 무료 기간 기록 갈래는 점수를 끄는 prop 을 넘기지 않거나 참으로 넘긴다. 둘은 한 글자도 달라서는 안 된다.
  it.each([
    { situation: "점수 표시 여부를 넘기지 않고", extra: {} },
    { situation: "점수 표시를 참으로 넘기고", extra: { scoreVisible: true } },
  ])("$situation 그리면 점수와 게이지가 있는 같은 마크업이 나온다", ({ extra }) => {
    expect(renderHero(extra)).toBe(SCORED_MARKUP);
  });

  // 열기 전과 연 뒤 화면은 점수 숫자와 게이지를 궁합 유료 항목으로 보고 뺀다. 제목·등급·총평은 그대로 보인다.
  it("점수 표시를 거짓으로 넘기고 그리면 점수 숫자와 단위와 게이지는 빠지고 눈썹과 제목과 등급과 총평만 남는다", () => {
    const html = renderHero({ scoreVisible: false });

    expect(html).not.toContain("87");
    expect(html).not.toContain(`>${t.points}<`);
    expect(html).not.toContain("width:");
    for (const kept of [t.heroEyebrow, profile.title, profile.grade, profile.summary]) {
      expect(html).toContain(kept);
    }
  });
});

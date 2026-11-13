import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { MatchProfile } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

import { MatchHero } from "../MatchPanels";

const t = getMessages("ko").ui.match;

// MatchHero 가 읽는 네 필드만 채운다. 점수 87 은 다른 글자와 겹치지 않는 값이다.
const profile = {
  title: "서로 결이 닮은 두 사람",
  score: 87,
  grade: "더없이 잘 맞는 사이",
  summary: "함께 있으면 편한 사이예요.",
} as unknown as MatchProfile;

function renderHero(extra: { scoreVisible?: boolean } = {}): string {
  return renderToStaticMarkup(createElement(MatchHero, { profile, t, ...extra }));
}

// 점수를 끄는 prop 을 더하기 전의 출력이다. 무료 기간 기록 화면이 이 마크업 그대로 나가야 한다.
const LEGACY_MARKUP =
  '<section class="overflow-hidden rounded-3xl border border-[var(--color-line)] bg-gradient-to-b from-[var(--color-card)] to-[var(--color-ink-soft)]">' +
  '<div class="p-7 text-center">' +
  `<p class="font-display text-[11px] tracking-[0.08em] text-[var(--color-gold)]/70">${t.heroEyebrow}</p>` +
  '<h2 class="mt-3 font-display text-3xl font-bold text-[var(--color-gold-soft)]">서로 결이 닮은 두 사람</h2>' +
  '<div class="mt-6 flex items-baseline justify-center gap-1">' +
  '<span class="font-display text-6xl font-bold tabular-nums text-[var(--color-gold)]">87</span>' +
  '<span class="text-[15px] text-[var(--color-muted)]">점</span>' +
  "</div>" +
  '<p class="mt-2 font-display text-[17px] font-bold">더없이 잘 맞는 사이</p>' +
  '<div class="mt-5 h-2 overflow-hidden rounded-full bg-[var(--color-line)]">' +
  '<div class="h-full rounded-full bg-gradient-to-r from-[var(--color-split)] via-[var(--color-majority)] to-[var(--color-consensus)]" style="width:87%"></div>' +
  "</div>" +
  "</div>" +
  '<div class="border-t border-[var(--color-line)] px-6 py-5">' +
  '<p class="text-[15px] leading-relaxed">함께 있으면 편한 사이예요.</p>' +
  "</div>" +
  "</section>";

describe("궁합 상단 점수 표시", () => {
  // 무료 기간 기록 갈래는 점수를 끄는 prop 을 넘기지 않거나 참으로 넘긴다. 둘 다 기존 출력과 한 글자도 달라서는 안 된다.
  it.each([
    { situation: "점수 표시 여부를 넘기지 않고", extra: {} },
    { situation: "점수 표시를 참으로 넘기고", extra: { scoreVisible: true } },
  ])("$situation 그리면 기존과 같은 마크업이 나온다", ({ extra }) => {
    expect(renderHero(extra)).toBe(LEGACY_MARKUP);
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

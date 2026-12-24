import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { BirthCellSeasonView, MatchProfile } from "@crossfate/narrate";

import { PeopleStrip } from "../MatchPanels";

const profile = {
  people: [
    { name: "하늘", typeName: "돌벌 유형", line: "먼저 움직여요." },
    { name: "바다", typeName: "물새 유형", line: "오래 살펴요." },
  ],
} as unknown as MatchProfile;

function markup(cells?: readonly (BirthCellSeasonView | null)[]): string {
  return renderToStaticMarkup(createElement(PeopleStrip, { profile, cells }));
}

describe("연 궁합의 두 사람 소개", () => {
  it("별명을 넘기면 유형 이름과 한 줄 설명 사이에 나오고 근거 문장은 한 번만 나온다", () => {
    const html = markup([{ name: "봄에 온 잔치꾼", basis: "별명 근거" }, { name: "겨울에 온 살림꾼", basis: "별명 근거" }]);
    expect(html).toMatch(/돌벌 유형.*봄에 온 잔치꾼.*먼저 움직여요.*물새 유형.*겨울에 온 살림꾼.*오래 살펴요.*별명 근거/);
    expect(html.match(/별명 근거/g)).toHaveLength(1);
  });

  it("별명이 없으면 별명 줄도 근거 문장도 없다", () => {
    expect(markup()).not.toContain("data-birth-cell");
    expect(markup([null, null])).not.toContain("data-birth-cell");
  });
});

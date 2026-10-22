import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PreviousVersions } from "@/components/PreviousVersions";

import { legalDocs } from "../legal";

const render = (slug: string) => {
  const doc = legalDocs("ko").find((d) => d.slug === slug)!;
  return renderToStaticMarkup(createElement(PreviousVersions, { label: doc.previousLabel!, versions: doc.previous! }));
};

describe("바뀌기 전 약관 보기", () => {
  it("이용약관 화면은 접힌 제목 아래에 2026년 9월 25일 약관 본문을 담는다", () => {
    const html = render("terms");
    const [summary, body] = html.split("</summary>");
    expect(summary).toContain("바뀌기 전 약관 보기");
    expect(body).toContain("이 약관은 2026년 9월 25일부터 적용합니다.");
    expect(html).not.toMatch(/[{}]/);
  });

  it("처리방침 화면은 판 제목 둘을 최신순으로 보인다", () => {
    const html = render("privacy");
    const newer = html.indexOf("2026년 10월 9일부터 적용한 방침");
    const older = html.indexOf("2026년 9월 25일부터 적용한 방침");
    expect(newer).toBeGreaterThan(-1);
    expect(older).toBeGreaterThan(newer);
  });

  it("이전 판이 있으면 접힘 컨테이너와 접힘 제목에 열어보기 Key 가 한 번씩 달린다", () => {
    const html = render("terms");
    const details = html.match(/<details[^>]*>/)![0];
    const summary = html.match(/<summary[^>]*>/)![0];
    expect(details).toContain('data-ux-key="ux.open_to_unlock.03.previous_versions"');
    expect(summary).toContain('data-ux-key="ux.open_to_unlock.03.previous_versions_label"');
    expect(html.match(/ux\.open_to_unlock\.03\.previous_versions"/g)).toHaveLength(1);
    expect(html.match(/ux\.open_to_unlock\.03\.previous_versions_label"/g)).toHaveLength(1);
  });

  it("이전 판이 하나도 없으면 아무것도 그리지 않는다", () => {
    expect(renderToStaticMarkup(createElement(PreviousVersions, { label: "바뀌기 전 약관 보기", versions: [] }))).toBe("");
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import LegalPage from "@/app/[locale]/legal/[slug]/page";

// 약관 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면에 한국 판이 나온다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const ITEM_KEY = "ux.result_expectation_gap.04.";

async function render(slug: string): Promise<string> {
  return renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));
}

/** 조항 제목(h2)의 화면 글자. 서버 렌더가 글 노드 사이에 넣는 구분 주석은 뺀다. */
function headings(html: string): string[] {
  return [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => (m[1] ?? "").replaceAll("<!-- -->", ""));
}

describe("한국어 개인정보처리방침 화면", () => {
  it("반응 기록 항목이 한 번 나오고 5번이며 뒤 조항 번호가 하나씩 밀린다", async () => {
    const html = await render("privacy");
    const titles = headings(html);

    expect(html.split(`data-ux-key="${ITEM_KEY}reaction_privacy_item"`).length - 1).toBe(1);
    expect(titles).toContain("5. 결과 반응 기록");
    expect(titles).toContain("6. 보유 기간과 파기");
    expect(titles).toContain("15. 처리방침의 변경");
  });

  it("이전 판 접힘 안에는 반응 기록 항목이 없다", async () => {
    const html = await render("privacy");
    // 처리방침의 접힘에는 열어보기 Key 가 없어 접힘 요소(details)로 범위를 잡는다
    const folded = html.slice(html.indexOf("<details"), html.indexOf("</details>"));

    expect(folded.length).toBeGreaterThan(0);
    expect(folded).not.toContain(ITEM_KEY);
  });

  it("개정일 상수가 비어 있으면 개정일이 지금 판 그대로 2026-10-23 이다", async () => {
    expect(await render("privacy")).toContain("2026-10-23");
  });
});

describe("이용약관 화면", () => {
  it("반응 기록 Key 가 없고 조항 번호도 밀리지 않는다", async () => {
    const html = await render("terms");
    const titles = headings(html).filter((t) => /^\d+\. /.test(t));

    expect(html).not.toContain(ITEM_KEY);
    expect(titles.map((t) => Number.parseInt(t, 10))).toEqual(titles.map((_, i) => i + 1));
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import LegalPage from "@/app/[locale]/legal/[slug]/page";

// 약관 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면에 한국 판이 나온다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const ITEM_KEY = "ux.result_expectation_gap.04.";

afterEach(() => {
  vi.useRealTimers();
});

/** 처리방침은 2026-11-06 판이 따로 있어 날짜에 따라 본문이 바뀐다. 시각을 고정해 그린다. */
async function render(slug: string, at = "2026-11-02T12:00:00+09:00"): Promise<string> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(at));
  return renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));
}

/** 조항 제목(h2)의 화면 글자. 서버 렌더가 글 노드 사이에 넣는 구분 주석은 뺀다. */
function headings(html: string): string[] {
  return [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => (m[1] ?? "").replaceAll("<!-- -->", ""));
}

describe("한국어 개인정보처리방침 화면", () => {
  it.each([
    ["새 판 적용일 전", "2026-11-02T12:00:00+09:00"],
    ["새 판 적용일 뒤", "2026-11-06T00:00:00+09:00"],
  ])("%s 에도 반응 기록 항목이 한 번 나오고 5번이며 뒤 조항 번호가 하나씩 밀린다", async (_label, at) => {
    const html = await render("privacy", at);
    const titles = headings(html);

    expect(html.split(`data-ux-key="${ITEM_KEY}reaction_privacy_item"`).length - 1).toBe(1);
    expect(titles).toContain("4. 결과 주소와 공개 범위");
    expect(titles).toContain("5. 결과 반응 기록");
    expect(titles).toContain("6. 보유 기간과 파기");
    expect(titles).toContain("15. 처리방침의 변경");
  });

  it("이전 판과 새 판 미리 보기 접힘 안에는 반응 기록 항목이 없다", async () => {
    const html = await render("privacy");
    const firstFold = html.indexOf("<details");

    expect(firstFold).toBeGreaterThan(-1);
    expect(html.indexOf(ITEM_KEY)).toBeLessThan(firstFold);
    expect(html.slice(firstFold)).not.toContain(ITEM_KEY);
  });

  it("개정일 상수가 비어 있으면 개정일이 그 시각의 지금 판 날짜 그대로다", async () => {
    expect(await render("privacy", "2026-11-02T12:00:00+09:00")).toContain("2026-10-23");
    expect(await render("privacy", "2026-11-06T00:00:00+09:00")).toContain("2026-11-06");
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

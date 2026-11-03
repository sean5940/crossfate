import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { privacyPageElement } from "@/components/reactions/privacy-page-element";

// 약관 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면에 한국 판이 나온다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

describe("개인정보처리방침 진입점", () => {
  // slug 는 상수를 쓰지 않고 글자로 적는다. 진입점의 slug 상수가 틀려도 같이 틀리지 않게 하려는 것이다.
  it("한국어 진입점은 개인정보처리방침 페이지를 직접 그린 화면과 글자 그대로 같다", async () => {
    const direct = renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug: "privacy" }) }));

    expect(renderToStaticMarkup(await privacyPageElement("ko"))).toBe(direct);
  });

  // 위 비교가 빈 화면끼리의 비교로 통과하지 않게, 이용약관 화면과 다르다는 양성 대조를 둔다.
  it("한국어 진입점은 이용약관 페이지와 다른 화면을 그린다", async () => {
    const terms = renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug: "terms" }) }));

    expect(renderToStaticMarkup(await privacyPageElement("ko"))).not.toBe(terms);
  });
});

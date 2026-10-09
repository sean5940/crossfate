import { describe, expect, it } from "vitest";

import { noindexOffProduction } from "../hostPolicy";

function page(url: string, headers: Record<string, string> = {}) {
  return noindexOffProduction(url, new Response("본문", { status: 200, headers }));
}

describe("운영이 아닌 주소의 색인 막기", () => {
  it.each([
    "https://crossfate-dev.green5940.workers.dev/",
    "https://crossfate.green5940.workers.dev/type/a",
    "https://abc123-crossfate.green5940.workers.dev/",
    "http://localhost:8787/",
  ])("%s 에서 나가는 응답에는 noindex, nofollow 헤더를 붙인다", (url) => {
    expect(page(url).headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });

  it.each(["https://crossfate.app/", "https://www.crossfate.app/type/a", "https://CrossFate.app/"])(
    "운영 주소 %s 의 응답에는 헤더를 붙이지 않는다",
    (url) => {
      expect(page(url).headers.has("x-robots-tag")).toBe(false);
    },
  );

  // 비슷하게 생긴 주소가 운영으로 오인되면 개발 서버가 색인된다.
  it.each(["https://crossfate.app.evil.example/", "https://evilcrossfate.app/", "https://xcrossfate.app/"])(
    "운영 주소와 닮은 %s 도 운영으로 보지 않는다",
    (url) => {
      expect(page(url).headers.get("x-robots-tag")).toBe("noindex, nofollow");
    },
  );

  it("헤더를 붙여도 상태 코드와 본문과 다른 헤더는 그대로다", async () => {
    const res = noindexOffProduction(
      "https://crossfate-dev.green5940.workers.dev/",
      new Response("본문", { status: 308, headers: { Location: "https://crossfate.app/" } }),
    );
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://crossfate.app/");
    expect(await res.text()).toBe("본문");
  });

  // Worker 안에서 fetch 로 받은 응답은 헤더를 고칠 수 없다.
  it("헤더를 고칠 수 없는 응답에도 붙인다", () => {
    const upstream = Response.redirect("https://crossfate.app/", 308);
    const res = noindexOffProduction("https://crossfate-dev.green5940.workers.dev/", upstream);
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});

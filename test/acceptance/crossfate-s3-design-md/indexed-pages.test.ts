// @vitest-environment node
/** 검색에 올라간 화면의 주소와 글이 디자인을 바꾼 뒤에도 그대로인지 배포 전 빌드와 견준다. */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { extractIndexedText } from "./helpers";
import { fetchHtml, sitemapPaths, startBeforeWeb, startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

let now: Web;
let before: Web;

beforeAll(async () => {
  now = await startWeb();
  before = await startBeforeWeb();
});

afterAll(async () => {
  await now?.stop();
  await before?.stop();
});

/** 두 글이 처음 달라지는 자리의 앞뒤 40자다. 같으면 빈 문자열이다. */
function firstDifference(a: string, b: string): string {
  if (a === b) return "";
  let at = 0;
  while (at < a.length && a[at] === b[at]) at += 1;
  const cut = (text: string) => text.slice(Math.max(0, at - 40), at + 40);
  return `배포 전 「${cut(a)}」 / 지금 「${cut(b)}」`;
}

describe("검색에 올라간 화면", () => {
  it("TC-crossfate-s3-design-md-008 유형·체계·해설 글의 주소와 글이 배포 전과 같다", async () => {
    const sample = extractIndexedText(
      `<title>제목</title><body><nav data-language-links>English</nav><div data-frame-chrome>틀 이름</div>` +
        `<main><p class="font-display text-xs">교차운세</p><h1>머리</h1><p>본문</p></main><footer>바닥</footer></body>`,
    );
    expect(sample).toEqual({ title: "제목", h1: ["머리"], body: "머리 본문" });

    const paths = await sitemapPaths(before.baseUrl);
    const under = (prefix: string) => paths.filter((path) => path.startsWith(prefix));
    const typesKo = under("/type/");
    const typesEn = under("/en/type/");
    const systems = [...under("/system/"), ...under("/en/system/")];
    const guides = [...under("/guides/"), ...under("/en/guides/")];
    expect(typesKo, "한국어 유형 주소").toHaveLength(32);
    expect(typesEn, "영어 유형 주소").toHaveLength(32);
    expect(systems.length, "체계 주소 수").toBeGreaterThan(0);
    expect(guides.length, "해설 글 주소 수").toBeGreaterThan(0);

    const problems: string[] = [];
    for (const path of [...typesKo, ...typesEn, ...systems, ...guides]) {
      const [old, current] = await Promise.all([fetchHtml(before.baseUrl, path), fetchHtml(now.baseUrl, path)]);
      if (old.status !== 200 || current.status !== 200) {
        problems.push(`${path}: 응답 ${old.status} → ${current.status}`);
        continue;
      }
      const [was, is] = [extractIndexedText(old.html), extractIndexedText(current.html)];
      if (was.body.length < 100) problems.push(`${path}: 배포 전 본문이 너무 짧다(${was.body.length}자)`);
      if (is.h1.length !== 1) problems.push(`${path}: h1 이 ${is.h1.length}개다`);
      for (const [name, a, b] of [
        ["title", was.title, is.title],
        ["h1", was.h1.join("|"), is.h1.join("|")],
        ["body", was.body, is.body],
      ] as const) {
        const difference = firstDifference(a, b);
        if (difference !== "") problems.push(`${path} ${name}: ${difference}`);
      }
    }
    expect(problems).toEqual([]);
  });
});

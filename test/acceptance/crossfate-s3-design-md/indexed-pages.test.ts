// @vitest-environment node
/**
 * 검색에 올라간 화면의 주소와 글이 디자인을 바꾼 뒤에도 그대로인지 배포 전 빌드와 견준다.
 * 유형 페이지는 title 과 본문을 견주지 않는다(한국어는 유형 자료에서 뽑는 글이고 영어는 PR #1139 가 네 체계 풀이와 문답을 더했다). 주소·응답·h1 은 견주고 title 이 비지 않았는지와 본문이 100자 이상인지 본다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { extractIndexedText } from "./helpers";
import { fetchHtml, sitemapPaths, startBeforeWeb, startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

/**
 * 체계·해설 글을 견주는 기준 판이다. 에픽 전 판(ded7a42a) 뒤로 해설 글 둘을 체계 해설과 비교 페이지에 합쳤고 사주 해설에 신살 찾기와 띠 순서와 육십갑자 표 입구를, 태어난 시각을 모를 때 글에 사주 시간표 링크를, 띠가 바뀌는 날의 글에 띠 순서와 띠 궁합 입구를 넣었다. 태국 점성술 해설의 요일별 방향과 피할 색도 바로잡았다. 2026-12-28 에는 해설 글 여덟 편을 여섯 언어 모두 표와 읽은 자료를 넣어 다시 썼고 서양 점성술 해설의 상승궁이 바뀌는 시간도 고쳤다.
 * 같은 날 체계 해설 네 쪽에 계산한 보기와 헷갈리는 것과 읽은 자료를 더하고 셈과 다르던 문장을 고쳤다. 비교 쪽의 한 줄 소개도 바뀌어 그 글이 모두 든 커밋으로 올렸다.
 * 체계나 해설 글을 다시 일부러 고치면 그 글이 든 커밋으로 올린다.
 */
const TEXT_BASE_COMMIT = "ceca3588f";

let now: Web;
let before: Web;

beforeAll(async () => {
  now = await startWeb();
  before = await startBeforeWeb(TEXT_BASE_COMMIT);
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
  it("TC-crossfate-s3-design-md-008 체계·해설 글의 주소와 글이 배포 전과 같고 유형 페이지는 주소와 h1 이 같다", async () => {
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
      if (is.body.length < 100) problems.push(`${path}: 지금 본문이 너무 짧다(${is.body.length}자)`);
      if (is.title.trim() === "") problems.push(`${path}: 지금 title 이 비었다`);
      // 유형 페이지의 title 과 본문은 유형마다 자주 나오는 일간·별자리를 자료에서 뽑아 만든다. 유형을 가르는 값이 바뀌면 글도 바뀌어야 맞다.
      const fromTypeData = typesKo.includes(path) || typesEn.includes(path);
      const same: (readonly [string, string, string])[] = [["h1", was.h1.join("|"), is.h1.join("|")]];
      if (!fromTypeData) same.push(["title", was.title, is.title], ["body", was.body, is.body]);
      for (const [name, a, b] of same) {
        const difference = firstDifference(a, b);
        if (difference !== "") problems.push(`${path} ${name}: ${difference}`);
      }
    }
    expect(problems).toEqual([]);
  });
});

/** 띠 열두 쪽의 긴 글과 모음 쪽을 서버 HTML 로 본다. 스크립트가 없어도 다 읽혀야 한다. */
// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DDI_SLUGS, ddiBirthYears } from "@/server/newyear/constants";
import { loadDdiStories } from "@/server/newyear/ddi-story";
import { newyearDdiHubPath, newyearDdiPagePath } from "@/server/newyear/paths";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,th");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => vi.unstubAllEnvs());

async function open(path: string): Promise<{ html: string; document: Document }> {
  const { status, html } = await fetchNewyearPageForTest(path);
  expect(status, path).toBe(200);
  return { html, document: new JSDOM(html).window.document as Document };
}

const textOf = (node: Element | null) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();

/** 여덟 글자씩 끊은 조각이다. 띄어쓰기는 뺀다. */
function grams(text: string): Set<string> {
  const flat = text.replace(/\s/g, "");
  return new Set(Array.from({ length: Math.max(0, flat.length - 7) }, (_, i) => flat.slice(i, i + 8)));
}

describe("긴 글이 있는 띠 쪽", () => {
  it("띠마다 그 띠의 글을 모두 보이고 다른 띠의 글은 싣지 않는다", async () => {
    const stories = (await loadDdiStories("ko"))!;
    for (const [branch, slug] of DDI_SLUGS.entries()) {
      const { html, document } = await open(newyearDdiPagePath("ko", slug));
      const { lead, why, born, months, greetings } = stories[slug];
      const main = textOf(document.querySelector("main"));
      const sentences = [...born, ...months].flatMap((part) => part.sentences);
      for (const text of [...lead, ...why.sentences, ...sentences, ...Object.values(greetings)]) expect(main, slug).toContain(text);
      expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(lead.join(" "));
      for (const year of ddiBirthYears(branch)) {
        expect(document.querySelectorAll(`a[href="#y${year}"]`), `${slug} ${year}`).toHaveLength(1);
        expect(textOf(document.querySelector(`#y${year} h3`))).toBe(`${year}년생`);
      }
      const others = DDI_SLUGS.filter((one) => one !== slug).flatMap((one) => stories[one].lead);
      expect(others.filter((text) => html.includes(text)), slug).toEqual([]);
    }
  });

  /** 겹침은 함께 있는 조각 수를 두 쪽을 합한 조각 수로 나눈 값이다. 머리글·안내·다른 띠 링크처럼 쪽마다 같은 글도 빼지 않고 센다. */
  it("나이표에서 해를 누르는 자리는 그 해의 칸을 넘지 않는다", async () => {
    const { document } = await open(newyearDdiPagePath("ko", "rat"));
    const links = [...document.querySelectorAll('table a[href^="#y"]')];
    expect(links).toHaveLength(ddiBirthYears(0).length);
    for (const link of links) {
      // Safari 26 까지 tr 은 absolute 의 기준 칸이 되지 못한다. 기준을 th 가 맡아야 덮개가 다른 해를 덮지 않는다.
      expect(link.closest(".relative")?.tagName, link.getAttribute("href") ?? "").toBe("TH");
    }
  });

  it("쪽끼리 본문 여덟 글자 조각의 겹침이 가운데 값 0.2 아래다", async () => {
    const pages: Set<string>[] = [];
    for (const slug of DDI_SLUGS) pages.push(grams(textOf((await open(newyearDdiPagePath("ko", slug))).document.querySelector("main"))));
    const overlaps = pages
      .flatMap((a, i) =>
        pages.slice(i + 1).map((b) => {
          const shared = [...a].filter((gram) => b.has(gram)).length;
          return shared / (a.size + b.size - shared);
        }),
      )
      .sort((a, b) => a - b);
    const median = overlaps[Math.floor(overlaps.length / 2)]!;
    console.info(`띠 쪽 겹침 가운데 ${median.toFixed(3)}, 가장 큰 값 ${overlaps.at(-1)!.toFixed(3)}`);
    expect(median).toBeLessThanOrEqual(0.2);
  });

  it("고친 날이 화면과 구조화 데이터에서 같고 글이 없는 언어에는 둘 다 없다", async () => {
    const ko = await open(newyearDdiPagePath("ko", "rabbit"));
    const date = ko.document.querySelector("main time")?.getAttribute("datetime");
    expect(date).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(ko.html).toContain(`"dateModified":"${date}"`);
    const th = await open(newyearDdiPagePath("th", "rabbit"));
    expect(th.document.querySelector("main time")).toBeNull();
    expect(th.html).not.toContain("dateModified");
    expect(th.document.querySelector('[data-ux-key^="ux.newyear_ddi.01.greeting"], [id^="y19"], a[href^="#y"]')).toBeNull();
  });

  it("영어는 달 이름을 적고 일본어는 문장 사이를 띄지 않는다", async () => {
    const en = await open(newyearDdiPagePath("en", "rabbit"));
    const leaves = [...en.document.querySelectorAll('section[aria-labelledby="ddi-months"] h3')].map(textOf);
    expect(leaves).toEqual(["March", "July", "September", "November"]);
    const ja = await open(newyearDdiPagePath("ja", "pig"));
    expect(textOf(ja.document.querySelector("main"))).not.toMatch(/。 [^\s]*。/);
    expect(ja.document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain("集まります。猪突猛進");
  });
});

describe("띠별 운세 모음", () => {
  it.each(["ko", "en"] as const)("%s 모음은 소반과 목록에서 열두 띠를 잇고 태어난 해와 삼재를 글로 적는다", async (locale) => {
    const { html, document } = await open(newyearDdiHubPath(locale));
    const paths = DDI_SLUGS.map((slug) => newyearDdiPagePath(locale, slug));
    const hrefs = (root: Element) => [...root.querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(hrefs(document.querySelector('[data-ux-key="ux.newyear_ddi.02.soban"]')!)).toEqual(paths);
    const list = document.querySelector('section[aria-labelledby="ddi-list"]')!;
    expect(hrefs(list)).toEqual(paths);
    for (const branch of DDI_SLUGS.keys()) for (const year of ddiBirthYears(branch)) expect(textOf(list)).toContain(String(year));
    expect(textOf(list).split(locale === "ko" ? "날삼재" : "Nal-samjae").length - 1).toBe(3);
    expect(html.match(/"@type":"ListItem"/g)).toHaveLength(2);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    // 실의 여섯 가지 뜻과 실 없는 띠를 색 밖에서도 읽을 수 있다.
    expect(document.querySelectorAll('[data-ux-key="ux.newyear_ddi.02.ties"] dt')).toHaveLength(7);
  });

  it("무엇을 누르는지는 소반보다 먼저 한 번만 말한다", async () => {
    const { document } = await open(newyearDdiHubPath("ko"));
    const main = textOf(document.querySelector("main"));
    expect(main.split("내 띠를 누르면 2027년 운세가 나와요.")).toHaveLength(2);
    expect(textOf(document.querySelector("main h1 + p"))).toMatch(/내 띠를 누르면 2027년 운세가 나와요\.$/);
    const lead = document.querySelector("main h1 + p")!;
    const soban = document.querySelector('[data-ux-key="ux.newyear_ddi.02.soban"]')!;
    // 4 는 뒤에 온다는 뜻이다.
    expect(lead.compareDocumentPosition(soban) & 4).toBe(4);
  });

  it("띠 쪽과 신년 첫 화면에서 모음으로 간다", async () => {
    for (const path of [newyearDdiPagePath("ko", "rat"), "/newyear"]) {
      expect((await open(path)).document.querySelector('main a[href="/newyear/ddi"]'), path).not.toBeNull();
    }
  });
});

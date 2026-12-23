// @vitest-environment node
/** 세 주소가 검색 로봇과 영어 브라우저에 내는 응답의 인수 시험이다. */
import { JSDOM } from "jsdom";
import { expect, it, vi } from "vitest";

import { LANGUAGE_COOKIE_NAME } from "../../../apps/web/test-support/manse-daily-taekil-i2";
import { WEB_ENV } from "../crossfate-s3-design-md/support/web";
import { squash, TOOLS, type Tool } from "./support/screen";
import { useWeb } from "./support/suite";

vi.setConfig({ testTimeout: 120_000, hookTimeout: 2_400_000 });

const server = useWeb();

const SITE = WEB_ENV.NEXT_PUBLIC_SITE_URL;
const TITLES: Readonly<Record<Tool, string>> = {
  manse: "만세력 · 교차운세",
  iljin: "오늘의 일진 · 교차운세",
  taekil: "택일 · 교차운세",
};
const SMOKE_TEXT: Readonly<Record<Tool, string>> = { manse: "만세력", iljin: "오늘의 일진", taekil: "택일" };
const KEYS: Readonly<Record<Tool, { prefix: string; guides: readonly string[] }>> = {
  manse: { prefix: "ux.manse_daily_taekil_i2.01.", guides: ["guide_pillars", "guide_luck", "guide_words"] },
  iljin: { prefix: "ux.manse_daily_taekil_i2.02.", guides: ["guide_day", "guide_relation", "guide_text"] },
  taekil: { prefix: "ux.manse_daily_taekil_i2.03.", guides: ["guide_pick", "guide_reason", "guide_rule"] },
};

interface Response {
  status: number;
  location: string | null;
  robots: string;
  text: string;
}

async function get(path: string, headers: Record<string, string> = {}): Promise<Response> {
  const response = await fetch(`${server.web.baseUrl}${path}`, { redirect: "manual", headers });
  return {
    status: response.status,
    location: response.headers.get("location"),
    robots: response.headers.get("x-robots-tag") ?? "",
    text: await response.text(),
  };
}

function parse(html: string): Document {
  return new JSDOM(html).window.document;
}

/** 스크립트에 실린 글은 빼고 본문의 글만 낸다. */
function bodyText(document: Document): string {
  const body = document.body.cloneNode(true) as HTMLElement;
  for (const node of body.querySelectorAll("script, style, template")) node.remove();
  return squash(body.textContent ?? "");
}

function canonicals(document: Document): (string | null)[] {
  return [...document.querySelectorAll('link[rel="canonical"]')].map((node) => node.getAttribute("href"));
}

/** 모든 로봇에게 거는 `Disallow` 규칙이 이 경로를 막는지 본다. */
function blockedBy(robots: string, path: string): string[] {
  const rules = robots.split("\n").flatMap((line) => {
    const rule = /^\s*disallow\s*:\s*(\S+)/i.exec(line)?.[1];
    return rule === undefined ? [] : [rule];
  });
  return rules.filter((rule) => {
    const pattern = rule.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replaceAll("*", ".*");
    return new RegExp(`^${pattern}`).test(path);
  });
}

it("TC-manse-daily-taekil-i2-008 세 주소가 자바스크립트 없이도 서로 다른 제목과 안내를 내고 색인과 사이트맵에 열려 있다", async () => {
  const descriptions: string[] = [];
  const headings: string[] = [];
  const sitemap = await get("/sitemap.xml");
  const robotsTxt = await get("/robots.txt");
  expect([sitemap.status, robotsTxt.status], "사이트맵과 robots.txt").toEqual([200, 200]);
  const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  for (const tool of TOOLS) {
    const address = `${SITE}/${tool}`;
    const { status, robots, text } = await get(`/${tool}`);
    expect(status, `/${tool}: 상태`).toBe(200);
    const document = parse(text);
    expect([...document.querySelectorAll("head title")].map((node) => node.textContent), `/${tool}: 제목`).toEqual([TITLES[tool]]);
    const h1 = [...document.querySelectorAll("h1")].map((node) => squash(node.textContent ?? ""));
    expect(h1, `/${tool}: h1 은 하나다`).toHaveLength(1);
    headings.push(h1[0] ?? "");
    descriptions.push(document.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "");

    const { prefix, guides } = KEYS[tool];
    for (const name of ["page_lead", ...guides]) {
      const node = document.querySelector(`[data-ux-key="${prefix}${name}"]`);
      expect(squash(node?.textContent ?? ""), `/${tool}: ${name}`).not.toBe("");
    }
    expect(bodyText(document), `/${tool}: 배포 점검이 찾는 글`).toContain(SMOKE_TEXT[tool]);

    const metaRobots = [...document.querySelectorAll('meta[name="robots"], meta[name="googlebot"]')].map((node) => node.getAttribute("content"));
    expect(`${metaRobots.join(" ")} ${robots}`, `/${tool}: 색인 막기`).not.toMatch(/noindex/i);
    expect(blockedBy(robotsTxt.text, `/${tool}`), `/${tool}: 막는 robots.txt 규칙`).toEqual([]);
    expect(canonicals(document), `/${tool}: canonical`).toEqual([address]);
    expect(document.querySelectorAll('link[rel="alternate"][hreflang]'), `/${tool}: hreflang`).toHaveLength(0);
    expect(locs.filter((loc) => loc === address), `/${tool}: 사이트맵에 한 번 실린다`).toEqual([address]);

    const prefixed = await get(`/ko/${tool}`);
    if (prefixed.status === 200) expect(canonicals(parse(prefixed.text)), `/ko/${tool}: canonical`).toEqual([address]);
  }
  for (const [label, values] of [["설명 메타", descriptions], ["h1", headings]] as const) {
    expect(values, `${label} 이 비어 있지 않다`).not.toContain("");
    expect(new Set(values).size, `${label} 이 서로 다르다`).toBe(TOOLS.length);
  }
});

it("TC-manse-daily-taekil-i2-015 영어를 쓰는 브라우저와 로봇이 세 주소를 열어도 다른 주소로 옮기지 않고 한국어 화면을 받는다", async () => {
  const visitors: readonly { label: string; headers: Record<string, string> }[] = [
    { label: "영어 브라우저", headers: { "accept-language": "en-US,en;q=0.9" } },
    { label: "영어를 고른 쿠키", headers: { cookie: `${LANGUAGE_COOKIE_NAME}=en` } },
  ];
  for (const { label, headers } of visitors) {
    for (const tool of TOOLS) {
      const { status, location, text } = await get(`/${tool}`, headers);
      expect({ status, location }, `${label} /${tool}: 옮기지 않는다`).toEqual({ status: 200, location: null });
      const document = parse(text);
      expect(document.documentElement.lang, `${label} /${tool}: 언어`).toBe("ko");
      expect(document.querySelector("head title")?.textContent, `${label} /${tool}: 제목`).toBe(TITLES[tool]);
      const link = document.querySelector(`a[data-ux-key="${KEYS[tool].prefix}lang_en"]`);
      expect(link?.getAttribute("href"), `${label} /${tool}: 영어로 가는 링크`).toBe("/en");
      expect((await get(`/en/${tool}`, headers)).status, `${label} /en/${tool}: 상태`).toBe(404);
    }
  }
});

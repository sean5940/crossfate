// @vitest-environment node
/**
 * 약관·환불 개정 초안(TC-020)과 운영 약관 보존(TC-021) 인수 시험이다. 운영 빌드 위 Playwright chromium 이다.
 *
 * 초안은 마크다운이라 제목(`#`)으로 절을 나눠 읽는다. 제목에 「개정안」 이 든 절과 그 아래 절이 개정안 쪽이고 표는 개정안 문장에서 뺀다.
 * 그래서 초안의 절 제목(위쪽 제목을 합쳐)에는 「개정안」 과 「제4조」·「제8조」·「제9조」·「환불 정책」 이 있어야 하고 공지 절 제목에는 「공지 문안」 이 있어야 한다.
 * 조항 이름은 문서 제목이 아닌 절 제목에 적는다. 「개정안」 은 문서 제목에만 있어도 된다.
 * 비교 표의 「개정 전」 칸은 현행 조항이라 가격이 있어도 된다.
 * 021 은 2026-10-23 판의 조항이 약관 화면에 글자 그대로 남는지 본다. 처음에는 화면 전체를 해시로 견줬는데, 무료 전환 개정 판이
 * 게시되면 공지와 새 판 때문에 화면이 날짜마다 달라진다. 그 판은 시행 중일 때도 지난 판이 된 뒤에도 같은 화면에 실린다.
 * 조항 자료(`fixtures/legal-*-2026-10-23.txt`)는 개정 전 운영 화면에서 뽑았고 새 판에서 바뀌는 조항 번호는 뺐다.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Browser } from "playwright";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import { openTab, visit } from "../epic-20261220/support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "../epic-20261220/support/web";
import { launchChromium } from "../three-js-bucket/web-server";

import { LEGAL_DRAFT_PATH, PRICE, repoRoot, termsIn } from "./support/expected";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const LEGAL_PAGES = [
  { path: "/legal/terms", clauses: "legal-terms-2026-10-23.txt" },
  { path: "/legal/refund", clauses: "legal-refund-2026-10-23.txt" },
] as const;

let web: MeasuredWeb;
let browser: Browser;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

interface Section {
  /** 자기 제목과 위쪽 제목들이다. 바깥 제목이 앞에 온다. */
  titles: string[];
  lines: string[];
}

/** 마크다운을 제목마다 절로 나눈다. */
function sectionsOf(markdown: string): Section[] {
  const stack: { depth: number; title: string }[] = [];
  const sections: Section[] = [{ titles: [], lines: [] }];
  for (const line of markdown.split("\n")) {
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (!heading) {
      sections.at(-1)?.lines.push(line);
      continue;
    }
    const depth = (heading[1] ?? "").length;
    while ((stack.at(-1)?.depth ?? 0) >= depth) stack.pop();
    stack.push({ depth, title: heading[2] ?? "" });
    sections.push({ titles: stack.map((entry) => entry.title), lines: [] });
  }
  return sections;
}

const isTableLine = (line: string) => line.trim().startsWith("|");
const cellsOf = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

const NOTICE = "공지 문안";
const withoutSpace = (text: string) => text.replace(/\s/g, "");

/** 절 제목에 `term` 이 있는지 본다. 띄어쓰기는 가리지 않는다. */
function titled(titles: string[], term: string): boolean {
  return titles.some((title) => withoutSpace(title).includes(withoutSpace(term)));
}

function proseOf(sections: Section[]): string {
  return sections.flatMap((section) => section.lines.filter((line) => !isTableLine(line))).join("\n");
}

/**
 * 개정안 쪽 절들의 표 밖 글이다. `clause` 를 주면 그 조항의 절만 본다.
 * 문서 제목(첫 제목)은 모든 절의 위쪽 제목이라 조항을 찾을 때는 뺀다. 공지 문안은 개정안 문장이 아니라서 뺀다.
 */
function revisedProse(sections: Section[], clause?: string): string {
  const documentTitle = sections.find((section) => section.titles.length > 0)?.titles[0];
  return proseOf(
    sections.filter(
      ({ titles }) =>
        titled(titles, "개정안") &&
        !titled(titles, NOTICE) &&
        (clause === undefined || titled(titles.filter((title) => title !== documentTitle), clause)),
    ),
  );
}

/** 머리 행에 「개정 전」·「개정 후」 가 있는 첫 표의 본문 행이다. 표가 없으면 null 이다. */
function comparisonRows(markdown: string): string[][] | null {
  const lines = markdown.split("\n");
  const head = lines.findIndex((line) => isTableLine(line) && line.includes("개정 전") && line.includes("개정 후"));
  if (head === -1) return null;
  const rows: string[][] = [];
  for (const line of lines.slice(head + 1)) {
    if (!isTableLine(line)) break;
    const cells = cellsOf(line);
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue;
    rows.push(cells);
  }
  return rows;
}

/** 운영 배포처럼 색인 스위치를 켠 사이트맵 주소 목록과 llms.txt 본문이다. */
async function indexedBodies(): Promise<{ sitemap: string; llms: string }> {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  try {
    const sitemap = await import("@/app/sitemap");
    const llms = await import("@/app/llms.txt/route");
    return { sitemap: JSON.stringify(await sitemap.default()), llms: await llms.GET().text() };
  } finally {
    vi.unstubAllEnvs();
  }
}

it("TC-epic-20261220-i2-020 약관·환불 개정 초안이 세 조건과 게시 전 머리말을 담는다", async () => {
  expect(LEGAL_DRAFT_PATH).toBe("docs/legal-drafts/terms-refund-free-open-draft.md");
  expect(LEGAL_DRAFT_PATH.startsWith("apps/web/")).toBe(false);
  const file = path.join(repoRoot(), LEGAL_DRAFT_PATH);
  expect(existsSync(file), "초안 파일").toBe(true);
  const draft = readFileSync(file, "utf8");
  expect(draft.trim().length).toBeGreaterThan(0);

  const head = draft.split("\n").slice(0, 10).join("\n");
  expect(termsIn(head, ["게시 전 초안", "운영 약관이 아니다"])).toEqual(["게시 전 초안", "운영 약관이 아니다"]);

  // 운영 배포 경로 밖이다.
  const served = await fetch(`${web.baseUrl}/${LEGAL_DRAFT_PATH}`);
  expect(served.status, "초안 주소의 응답").not.toBe(200);
  const draftNames = ["legal-drafts", "terms-refund-free-open-draft"];
  for (const route of ["/sitemap.xml", "/llms.txt"]) {
    const body = await (await fetch(`${web.baseUrl}${route}`)).text();
    expect(termsIn(body, draftNames), `빌드의 ${route}`).toEqual([]);
  }
  // 시험 빌드는 색인 스위치가 꺼져 사이트맵이 비고 llms.txt 가 404 다. 운영처럼 켠 본문은 라우트를 직접 불러 본다.
  const indexed = await indexedBodies();
  for (const [name, body] of Object.entries(indexed)) {
    expect(body, `색인을 켠 ${name}`).toContain("https://crossfate.app/type");
    expect(termsIn(body, draftNames), `색인을 켠 ${name}`).toEqual([]);
  }

  const sections = sectionsOf(draft);
  const revised = revisedProse(sections);
  const paidProducts = revisedProse(sections, "제4조");
  expect(termsIn(paidProducts, ["무료", "모든 리포트"]), "제4조 개정안").toEqual(["무료", "모든 리포트"]);
  expect(PRICE.exec(revised)?.[0], "개정안 문장의 가격 꼴").toBeUndefined();

  const kept = ["제8조", "제9조", "환불 정책"].map((title) => ({ title, text: revisedProse(sections, title) }));
  for (const { title, text } of kept) expect(text.trim().length, `${title} 개정안`).toBeGreaterThan(0);
  const keptText = kept.map((entry) => entry.text).join("\n");
  expect(termsIn(keptText, ["환불", "열람"]), "이미 결제한 사람의 조항").toEqual(["환불", "열람"]);

  expect(proseOf(sections.filter(({ titles }) => titled(titles, NOTICE))), "공지 문안 절").toContain("7일");
  const rows = comparisonRows(draft);
  expect(rows, "개정 전후 비교 표").not.toBeNull();
  expect(rows?.length ?? 0, "비교 표 행 수").toBeGreaterThan(0);
});

it("TC-epic-20261220-i2-021 운영 약관·환불 정책 화면에 이 증분 시작 전 판의 조항이 그대로 남는다", async () => {
  const tab = await openTab(browser, web.baseUrl, { width: 1280 });
  try {
    for (const { path: route, clauses } of LEGAL_PAGES) {
      expect(await visit(tab.page, `${web.baseUrl}${route}`), route).toBe(200);
      // 지난 판은 접힌 자리에 있어 innerText 에 나오지 않는다.
      const body = withoutSpace((await tab.page.locator("main").textContent()) ?? "");
      const lines = readFileSync(path.join(import.meta.dirname, "fixtures", clauses), "utf8").trim().split("\n");
      expect(lines.length, `${clauses} 줄 수`).toBeGreaterThan(20);
      expect(lines.filter((line) => !body.includes(withoutSpace(line))), `${route} 에서 사라진 조항`).toEqual([]);
    }
  } finally {
    await tab.close();
  }
});

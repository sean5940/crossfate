/**
 * 서버의 화면을 열어 글꼴·굵기마다 그려지는 글자를 모은다. 글꼴과 그림은 받지 않는다.
 *
 * 공개 쪽은 사이트맵의 한국어·영어 주소를 모두 연다. 비공개 화면(결과·궁합·초대·그룹·산통·신년)은 지어낸 생년월일로
 * 만들어 연다. 쓰기 요청을 보내므로 이 기기의 개발 서버에서만 만들고 다른 주소를 주면 공개 쪽만 연다.
 */
import { ALL_GUA_KEYS } from "@crossfate/engines";
import { chromium, devices } from "playwright";
import type { BrowserContext, Page } from "playwright";

import { weightOf } from "./faces.mts";
import type { Face, Family } from "./faces.mts";

export type Used = Record<Face["name"], Set<string>>;

/** 개발 서버는 여러 화면을 한꺼번에 처음 지으면 자기 목록 파일을 깨뜨려 500 을 낸다. */
const WORKERS = 2;
const TIMEOUT = 90_000;
/** 한국어 주소에는 언어 이름이 없다. 여기 든 언어의 화면은 기기 글꼴로 그린다. */
const DEVICE_FONT_LOCALE = /^\/(ja|zh-hant|th|vi)(\/|$)/;
const FAMILY_NAMES: Record<string, Family> = { krSerif: "serif", krSans: "sans" };

/** 태어난 해와 시각과 성별을 갈라 결과의 갈래를 넓게 연다. */
const PEOPLE = [
  { nickname: "지민", date: "19940315", time: "0720", gender: "여성" },
  { nickname: "현우", date: "19910823", time: "1905", gender: "남성" },
  { nickname: "서연", date: "19881201", time: "0010", gender: "여성" },
  { nickname: "도윤", date: "20020617", time: "1230", gender: "남성" },
  { nickname: "하은", date: "19790209", time: "2340", gender: "여성" },
  { nickname: "준호", date: "19651030", time: "0455", gender: "남성" },
] as const;

export async function crawl(server: string, log: (line: string) => void): Promise<Used> {
  const used = {} as Used;
  const origin = new URL(server).origin;
  const browser = await chromium.launch();
  try {
    const open = async () => {
      const context = await browser.newContext({ ...devices["Pixel 7"], locale: "ko-KR", timezoneId: "Asia/Seoul" });
      context.setDefaultTimeout(TIMEOUT);
      await context.route("**/*", (route) => (["image", "font", "media"].includes(route.request().resourceType()) ? route.abort() : route.continue()));
      return context;
    };
    const paths = await sitemapPaths(origin);
    const isLocal = ["localhost", "127.0.0.1"].includes(new URL(origin).hostname);
    if (isLocal) paths.push(...ALL_GUA_KEYS.flatMap((key) => [`/newyear/r/${key}-goat`, `/en/newyear/r/${key}-goat`]), "/deleted", "/en/deleted");
    let next = 0;
    const worker = async () => {
      const context = await open();
      const page = await context.newPage();
      while (next < paths.length) {
        const path = paths[next++]!;
        const visit = () => page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: TIMEOUT });
        // 처음 짓는 화면은 그래도 가끔 500 이다. 한 번 더 연다.
        const first = await visit();
        const response = first?.ok() === true ? first : await visit();
        if (response?.ok() !== true) throw new Error(`${path} 가 ${response?.status()} 로 답했다`);
        await collect(page, used);
      }
      await context.close();
    };
    await Promise.all(Array.from({ length: WORKERS }, worker));
    log(`연 쪽 ${paths.length}개`);
    if (isLocal) for (const prefix of ["", "/en"]) log(`비공개 화면 ${await walkPrivate(open, origin, prefix, used)}개 (${prefix || "/ko"})`);
  } finally {
    await browser.close();
  }
  return used;
}

async function sitemapPaths(origin: string): Promise<string[]> {
  const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
  const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url!).pathname);
  return paths.filter((path) => !DEVICE_FONT_LOCALE.test(path));
}

/** 화면에 보이거나 접혀 있는 글, 입력 칸의 보기 글, 꾸밈 글을 글꼴·굵기마다 모은다. */
async function collect(page: Page, used: Used): Promise<void> {
  const found = await page.evaluate(() => {
    const out: Record<string, string> = {};
    const add = (style: CSSStyleDeclaration, text: string) => {
      const key = `${style.fontFamily.split(",")[0]!.replace(/["']/g, "")}|${style.fontWeight}`;
      out[key] = [...new Set((out[key] ?? "") + text)].join("");
    };
    for (const element of document.body.querySelectorAll("*")) {
      if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(element.tagName)) continue;
      const own = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent).join("");
      const field = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element.placeholder + element.value : "";
      if ((own + field).trim() !== "") add(getComputedStyle(element), own + field);
      for (const pseudo of ["::before", "::after"]) {
        const style = getComputedStyle(element, pseudo);
        if (/^".+"$/.test(style.content)) add(style, style.content.slice(1, -1));
      }
    }
    return out;
  });
  for (const [key, text] of Object.entries(found)) {
    const [name, weight] = key.split("|");
    const family = FAMILY_NAMES[name!];
    if (family === undefined) continue;
    const set = (used[`${family}-${weightOf(Number(weight))}`] ??= new Set());
    for (const char of text) if (char > " ") set.add(char);
  }
}

/**
 * 개인 결과·초대·궁합·그룹·산통을 지어낸 사람으로 만들어 연다. 연 화면의 수를 돌려준다.
 * 같은 주소라도 만든 사람, 링크로 들어와 생년월일을 넣은 친구, 링크만 받은 사람의 화면이 달라 브라우저 셋으로 연다.
 */
async function walkPrivate(open: () => Promise<BrowserContext>, origin: string, prefix: string, used: Used): Promise<number> {
  const [maker, friend, visitor] = [await (await open()).newPage(), await (await open()).newPage(), await (await open()).newPage()];
  let seen = 0;
  const look = async (page: Page) => {
    await page.waitForLoadState("networkidle");
    await collect(page, used);
    seen += 1;
  };
  const visit = async (page: Page, url: string) => {
    await page.goto(url, { waitUntil: "networkidle" });
    await look(page);
  };
  const go = (page: Page, path: string) => visit(page, origin + prefix + path);
  const fill = async (page: Page, person: (typeof PEOPLE)[number]) => {
    await page.fill('input[name="nickname"]', person.nickname);
    await page.fill('input[name="date"]', person.date);
    await page.fill('input[name="time"]', person.time);
    const gender = page.locator('main label:has(input[name="gender"])');
    if ((await gender.count()) > 1) await gender.nth(person.gender === "여성" ? 0 : 1).click();
    await page.locator('main form button[type="submit"]').first().click();
  };

  const results: string[] = [];
  for (const person of PEOPLE) {
    await go(maker, "/birth");
    await fill(maker, person);
    await maker.waitForURL("**/result/**");
    await look(maker);
    await visit(visitor, maker.url());
    results.push(new URL(maker.url()).pathname.split("/").pop()!);
  }
  for (const [index, id] of results.entries()) {
    await go(maker, `/invite/${id}`);
    // 둘째 링크부터는 앞서 넣은 생년월일로 바로 보는 단추가 나온다.
    await go(friend, `/invite/${id}`);
    await fill(friend, PEOPLE[(index + 1) % PEOPLE.length]!);
    await friend.waitForURL("**/match/**");
    await look(friend);
    for (const page of [maker, visitor]) await visit(page, friend.url());
    // 친구가 들어온 뒤에는 모인 사람이 보인다.
    await go(maker, `/invite/${id}`);
  }
  // 결과를 만든 브라우저의 첫 화면에는 돌아가는 줄이 있다.
  for (const page of [maker, friend]) await go(page, "/");
  // 그룹과 산통은 화면의 단추 대신 단추가 부르는 요청을 바로 보낸다. 산통은 흔드는 몸짓을 흉내 내야 해서 단추로는 더디다.
  const locale = prefix === "" ? "ko" : "en";
  const post = async (path: string, body: Record<string, unknown>) => {
    const answer = await maker.evaluate(
      async ([url, text]) => {
        const response = await fetch(url!, { method: "POST", headers: { "content-type": "application/json" }, body: text! });
        return { ok: response.ok, status: response.status, body: (await response.json()) as Record<string, unknown> };
      },
      [path, JSON.stringify(body)],
    );
    if (!answer.ok) throw new Error(`${path} 가 ${answer.status} 로 답했다: ${JSON.stringify(answer.body)}`);
    return answer.body;
  };
  const group = await post("/api/groups", { resultId: results[0], requestId: crypto.randomUUID(), locale });
  for (const path of [`/group/${String(group.groupId)}`, `/group/${String(group.groupId)}/join`]) await go(maker, path);
  for (let draw = 0; draw < 3; draw += 1) {
    const { resultPath } = await post("/api/omikuji/draws", { requestKey: crypto.randomUUID() });
    await go(maker, String(resultPath));
  }
  return seen;
}

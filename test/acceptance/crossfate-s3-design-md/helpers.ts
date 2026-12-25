/** 서버가 준 HTML 에서 글과 링크를 뽑는 순수 함수다. */
import { JSDOM } from "jsdom";

const HERE = "https://crossfate.test";

/** 이름줄로 쓰는 브랜드 이름이다. 화면 틀이 옮겨 가도 본문 비교가 흔들리지 않게 뺀다. */
const BRAND_NAMES: readonly string[] = ["교차운세", "CrossFate", "Crossfate"];

const squash = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim();

export interface IndexedText {
  title: string;
  h1: string[];
  body: string;
}

/**
 * 검색에 잡히는 글이다. 화면 틀(바닥글·언어 링크·틀 표지·이름줄·분석 쿠키 띠)은 뺀다.
 * 결과 본문이 `header` 를 쓰므로 `header` 는 빼지 않는다.
 */
export function extractIndexedText(html: string): IndexedText {
  const { document } = new JSDOM(html).window;
  const h1 = [...document.querySelectorAll("h1")].map((node) => squash(node.textContent));
  const title = squash(document.querySelector("title")?.textContent);
  const drop = "script, style, noscript, template, footer, [data-language-links], [data-frame-chrome], [data-ux-key='ux.epic_20261102.05.banner']";
  for (const node of document.querySelectorAll(drop)) node.remove();
  for (const node of document.querySelectorAll("main .font-display.text-xs")) {
    if (BRAND_NAMES.includes(squash(node.textContent))) node.remove();
  }
  // 요소 경계마다 빈칸을 넣어 태그만 바뀐 두 글이 같게 읽히게 한다.
  const parts: string[] = [];
  const walker = document.createTreeWalker(document.body, 4 /* SHOW_TEXT */);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) parts.push(node.textContent ?? "");
  return { title, h1, body: squash(parts.join(" ")) };
}

/** `/ko` 접두어를 떼어 같은 화면을 가리키는 두 꼴을 하나로 맞춘다. */
export function normalizeTarget(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href, HERE);
  } catch {
    return null;
  }
  if (url.origin !== HERE) return null;
  const path = url.pathname.replace(/^\/ko(?=\/|$)/, "") || "/";
  return `${path}${url.search}`;
}

/** 우리 화면을 가리키는 링크 대상이다(경로와 질의). 겹치는 것은 하나로 줄인다. */
export function linkTargets(html: string): string[] {
  const { document } = new JSDOM(html).window;
  const found = [...document.querySelectorAll("a[href]")]
    .map((node) => node.getAttribute("href") ?? "")
    .filter((href) => !href.startsWith("#"))
    .map(normalizeTarget)
    .filter((target): target is string => target !== null);
  return [...new Set(found)].sort();
}

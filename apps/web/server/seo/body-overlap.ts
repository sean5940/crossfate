/**
 * 두 페이지의 본문에 같은 문단이 있는지 보는 순수 판정이다 (ADR-0076 2.9·6절).
 * Node 와 workerd 어디서나 돌도록 HTML 은 DOM 없이 정규식으로 훑는다. 우리 화면이 낸 HTML 만 다룬다.
 */

/** 견줄 본문 영역의 바깥 요소에 단다. */
export const BODY_DOM_ATTR = "data-cf-body";

/** 본문 영역 안에서 견주지 않을 틀 문구 요소에 단다. */
export const TEMPLATE_DOM_ATTR = "data-cf-template";

export const BODY_PARAGRAPH_TAGS: readonly ["p", "li", "dd", "blockquote", "td"] = ["p", "li", "dd", "blockquote", "td"];

const VOID_TAGS: ReadonlySet<string> = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
]);

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  middot: "·",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

/** 따옴표 안의 `>` 를 태그 끝으로 보지 않는다. */
const ATTRS = `(?:"[^"]*"|'[^']*'|[^'">])*`;
const HIDDEN = `<!--[\\s\\S]*?-->|<(script|style)\\b${ATTRS}>[\\s\\S]*?</\\1\\s*>`;

/** 주석과 script·style 을 통째로 뗀다. */
export function stripHiddenHtml(html: string): string {
  return html.replace(new RegExp(HIDDEN, "gi"), "");
}

/** 엔티티를 한 번만 푼다. `&amp;lt;` 는 `&lt;` 가 된다. 모르는 이름은 그대로 둔다. */
export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (whole, hex?: string, dec?: string, name?: string) => {
    if (name !== undefined) return NAMED_ENTITIES[name] ?? whole;
    const code = hex !== undefined ? Number.parseInt(hex, 16) : Number(dec);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/** 태그를 떼고 엔티티를 풀고 공백을 한 칸으로 줄인다. 그 밖의 글자는 그대로 둔다. */
export function normalizeParagraphText(raw: string): string {
  const text = stripHiddenHtml(raw).replace(new RegExp(`</?[a-z]${ATTRS}>`, "gi"), "");
  return decodeHtmlEntities(text).replace(/\s+/g, " ").trim();
}

function hasAttr(attrs: string, name: string): boolean {
  const names = attrs.replace(/"[^"]*"|'[^']*'/g, '""');
  return new RegExp(`(?:^|\\s)${name}(?=[\\s=/]|$)`, "i").test(names);
}

interface OpenElement {
  tag: string;
  inBody: boolean;
  inTemplate: boolean;
  contentStart: number;
}

/** 본문 영역 안에서 틀 문구 조상이 없는 문단을 문서 순서로 낸다. 본문 영역이 없으면 던진다. */
export function bodyParagraphsOf(html: string): readonly string[] {
  const source = stripHiddenHtml(html);
  const stack: OpenElement[] = [];
  const found: { start: number; text: string }[] = [];
  let sawBody = false;

  for (const match of source.matchAll(new RegExp(`<(/?)([a-z][\\w:-]*)(${ATTRS})>`, "gi"))) {
    const [whole, slash, rawTag = "", attrs = ""] = match;
    const tag = rawTag.toLowerCase();

    if (slash === "") {
      if (VOID_TAGS.has(tag) || attrs.endsWith("/")) continue;
      const parent = stack.at(-1);
      const opensBody = hasAttr(attrs, BODY_DOM_ATTR);
      sawBody ||= opensBody;
      stack.push({
        tag,
        inBody: opensBody || parent?.inBody === true,
        inTemplate: hasAttr(attrs, TEMPLATE_DOM_ATTR) || parent?.inTemplate === true,
        contentStart: match.index + whole.length,
      });
      continue;
    }

    const at = stack.findLastIndex((open) => open.tag === tag);
    if (at === -1) continue;
    for (const open of stack.splice(at)) {
      if (!open.inBody || open.inTemplate || !(BODY_PARAGRAPH_TAGS as readonly string[]).includes(open.tag)) continue;
      const text = normalizeParagraphText(source.slice(open.contentStart, match.index));
      if (text !== "") found.push({ start: open.contentStart, text });
    }
  }

  if (!sawBody) throw new Error(`${BODY_DOM_ATTR} 를 단 본문 영역이 없습니다`);
  return found.sort((a, b) => a.start - b.start).map((p) => p.text);
}

export interface BodyPage {
  locale: "ko" | "en";
  url: string;
  paragraphs: readonly string[];
}

export interface ParagraphOverlap {
  locale: "ko" | "en";
  /** 입력 순서에서 앞선 페이지의 주소 */
  a: string;
  b: string;
  text: string;
}

/** 같은 언어의 두 페이지마다 같은 문단을 낸다. 한 페이지 안의 반복은 내지 않는다. */
export function paragraphOverlaps(pages: readonly BodyPage[]): readonly ParagraphOverlap[] {
  const overlaps: ParagraphOverlap[] = [];
  pages.forEach((a, i) => {
    const own = new Set(a.paragraphs);
    for (const b of pages.slice(i + 1)) {
      if (b.locale !== a.locale) continue;
      const other = new Set(b.paragraphs);
      for (const text of own) if (other.has(text)) overlaps.push({ locale: a.locale, a: a.url, b: b.url, text });
    }
  });
  return overlaps;
}

// 글 출처 검사. 규칙은 타입·픽스처·인수 테스트에서 도출했다(ADR-0010 2절 원문과 다르면 원문이 이긴다).
import { GUIDE_SLUG_PATTERN, isGuideLang, type GuideArticle, type GuideBlock } from "./guide-types";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** 실제 달력에 있는 YYYY-MM-DD 인지 본다. 2026-02-30 같은 날짜는 거른다. */
export function isCalendarDate(raw: string): boolean {
  const m = ISO_DATE.exec(raw);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function blank(text: string): boolean {
  return text.trim() === "";
}

/** 휴대폰 폭에서 글이 읽히는 열 수의 끝이다. */
const TABLE_MAX_COLUMNS = 4;

function tableProblems({ caption, head, rows }: Extract<GuideBlock, { kind: "table" }>): readonly string[] {
  const problems: string[] = [];
  if (blank(caption)) problems.push("table 제목이 비어 있음");
  if (head.length < 2) problems.push("table 열이 둘보다 적음");
  if (head.length > TABLE_MAX_COLUMNS) problems.push(`table 열이 ${TABLE_MAX_COLUMNS}개를 넘음`);
  if (rows.length === 0) problems.push("table 에 줄이 없음");
  rows.forEach((row, index) => {
    if (row.length !== head.length) problems.push(`table ${index + 1}번째 줄의 칸 수가 머리와 다름(${row.length} / ${head.length})`);
  });
  if ([head, ...rows].some((cells) => cells.some(blank))) problems.push("table 에 빈 칸이 있음");
  return problems;
}

function sourcesProblems({ items }: Extract<GuideBlock, { kind: "sources" }>): readonly string[] {
  const problems: string[] = [];
  if (items.length === 0) problems.push("sources 에 자료가 없음");
  if (items.some(({ text }) => blank(text))) problems.push("sources 에 이름이 빈 자료가 있음");
  for (const { href } of items) {
    if (href !== undefined && !(/^https?:\/\//.test(href) && URL.canParse(href))) problems.push(`sources 주소가 http 주소가 아님(${href})`);
  }
  return problems;
}

export function guideBlockProblems(block: GuideBlock): readonly string[] {
  switch (block.kind) {
    case "table":
      return tableProblems(block);
    case "sources":
      return sourcesProblems(block);
    case "compare": {
      const problems: string[] = [];
      if (block.rows.length === 0) problems.push("compare 블록에 행이 없음");
      if (block.rows.some((r) => blank(r.system) || blank(r.basedOn) || blank(r.looksAt))) problems.push("compare 행에 빈 칸이 있음");
      return problems;
    }
    case "link":
      return [...(blank(block.to) ? ["link 의 쪽 열쇠가 비어 있음"] : []), ...(blank(block.text) ? ["link 텍스트가 비어 있음"] : [])];
    case "heading":
    case "paragraph":
      return blank(block.text) ? [`${block.kind} 텍스트가 비어 있음`] : [];
    default:
      // 번역 자료는 JSON 이라 타입 검사가 종류 이름의 오타를 잡지 못한다.
      return [`모르는 블록 종류(${String((block as { kind: unknown }).kind)})`];
  }
}

export function validateGuideArticles(articles: readonly GuideArticle[]): readonly string[] {
  const problems: string[] = [];
  const seenKeys = new Set<string>();
  const seenTitles = new Set<string>();
  const seenSummaries = new Set<string>();

  for (const a of articles) {
    const at = (reason: string) => problems.push(`${a.lang}/${a.slug}: ${reason}`);

    if (!GUIDE_SLUG_PATTERN.test(a.slug)) at("slug 가 패턴에 맞지 않음");
    if (!isGuideLang(a.lang)) at("lang 이 지원하지 않는 언어");

    const key = `${a.lang}/${a.slug}`;
    if (seenKeys.has(key)) at("같은 언어에 같은 slug 가 두 번 있음");
    seenKeys.add(key);

    if (blank(a.title)) at("title 이 비어 있음");
    if (blank(a.summary)) at("summary 가 비어 있음");
    if (blank(a.shortAnswer)) at("shortAnswer 가 비어 있음");
    if (blank(a.targetQuery)) at("targetQuery 가 비어 있음");
    if (!blank(a.targetQuery) && !a.title.includes(a.targetQuery)) at("title 이 targetQuery 를 담지 않음");

    const publishedOk = isCalendarDate(a.datePublished);
    const modifiedOk = isCalendarDate(a.dateModified);
    if (!publishedOk) at("datePublished 가 실제 날짜의 YYYY-MM-DD 가 아님");
    if (!modifiedOk) at("dateModified 가 실제 날짜의 YYYY-MM-DD 가 아님");
    if (publishedOk && modifiedOk && a.dateModified < a.datePublished) at("dateModified 가 datePublished 보다 앞섬");

    const titleKey = `${a.lang}\n${a.title}`;
    if (seenTitles.has(titleKey)) at("같은 언어의 다른 글과 title 이 같음");
    seenTitles.add(titleKey);
    const summaryKey = `${a.lang}\n${a.summary}`;
    if (seenSummaries.has(summaryKey)) at("같은 언어의 다른 글과 summary 가 같음");
    seenSummaries.add(summaryKey);

    if (!a.body.some((b) => b.kind === "paragraph")) at("본문에 문단이 없음");
    for (const block of a.body) guideBlockProblems(block).forEach(at);
    if (a.body.filter((b) => b.kind === "compare").length > 1) at("compare 블록이 두 개 이상임");
    if (a.body.filter((b) => b.kind === "sources").length > 1) at("sources 블록이 두 개 이상임");
    if (a.body.slice(0, -1).some((b) => b.kind === "sources")) at("sources 블록이 본문의 맨 끝이 아님");
  }

  return problems;
}

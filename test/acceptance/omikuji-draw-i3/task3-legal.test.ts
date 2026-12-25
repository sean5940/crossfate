// @vitest-environment node
/**
 * 처리방침 인수 시험이다. TC-omikuji-draw-i3-015·016 을 다룬다(oracle: integration, baseline: green).
 * 015 는 지금 판이 시행일 2026-11-25 이고 바뀐 점 요약·이전 판 링크·뽑기 토큰과 130일 보관이 있으며 이전 판에는 뽑기 문단이 없는지,
 * 016 은 지금 판과 이전 판 모두에 만 14세 미만 문장이 없는지 본다.
 * 판 내용은 앞 증분이 머지했고 이 증분은 바꾸지 않으므로 둘 다 쓰자마자 통과한다.
 * 머리 단언은 이전 판 주소를 만드는 `legalEditionHref` 와 지운 문장 상수가 비지 않는지만 본다.
 * 지금 판은 시행일 이후의 시각이라야 고르는 판이다. 그래서 화면과 판 데이터를 읽는 동안 시계를 시행일 뒤로 옮긴다.
 * `pickLegalEdition` 은 판 이름(`KR.ko`)만 돌려주므로 그 이름을 확인한 뒤 같은 판의 본문을 `legalDocs` 로 읽는다.
 * 저장소는 쓰지 않는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import LegalEditionPage from "@/app/[locale]/legal/[slug]/editions/[date]/page";
import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { PRIVACY_SLUG, findPastEdition, legalEditionHref, legalHref, pickLegalEdition } from "@/i18n/legal/editions";
import { legalDocAt, legalDocs } from "@/lib/legal";

import { T0 } from "./support/constants";
import { norm, pathOf } from "./support/helpers";
import { renderHtml, type RenderedHtml } from "./support/html";
import { countOf, leadText, linksBeforeFirstH2, sectionText } from "./support/legal";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
// 처리방침 화면이 클라이언트 컴포넌트를 서버 렌더로 그리므로 라우터 훅만 바꾼다.
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/legal/privacy",
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  vi.useRealTimers();
});

/** 새 판 시행일, 이전 판 시행일, 이전 판 화면 경로다(테스트 안 독립 상수). */
const CUR = "2026-11-25";
const PREV = "2026-11-06";
const PREV_PATH = `${pathOf(legalHref("ko", PRIVACY_SLUG))}/editions/${PREV}`;
const DRAW_MARKS = ["뽑기 토큰", "omikuji_token"];
const COLLECT_HEADING = "처리하는 개인정보 항목";
const COLLECT_RE = new RegExp(COLLECT_HEADING);
const KEEP_RE = /(보유|보관).*기간/;

/** 8714abcb 가 처리방침 이전 판에서 지운 줄이다. 소제목 하나와 문장 둘이다. */
const MINOR_SENTENCES = [
  "만 14세 미만 아동",
  "만 14세 미만의 생년월일로는 결과를 만들지 않고 저장하지도 않습니다.",
  "만 14세 미만 아동의 법정대리인도 같은 권리를 행사할 수 있습니다.",
] as const;

/** 시계를 새 판 시행일 뒤(T0)로 옮겨 `run` 을 돌리고 되돌린다. */
async function afterEffectiveDate<T>(run: () => Promise<T> | T): Promise<T> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0));
  try {
    return await run();
  } finally {
    vi.useRealTimers();
  }
}

function koreanDateOf(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

/** 지금 판 처리방침 데이터다. `pickLegalEdition` 이 고른 한국 판에서 부른 시각의 본문을 읽는다. */
function currentDoc() {
  expect(pickLegalEdition({ locale: "ko", country: null }), "지금 판 이름").toBe("KR.ko");
  const doc = legalDocs("ko", null).find((each) => each.slug === PRIVACY_SLUG);
  return doc === undefined ? undefined : legalDocAt(doc, new Date(), "ko").doc;
}

function renderCurrent(): Promise<RenderedHtml> {
  return afterEffectiveDate(async () => renderHtml(await LegalPage({ params: Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG }) })));
}

async function renderPrevious(): Promise<RenderedHtml> {
  return renderHtml(await LegalEditionPage({ params: Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG, date: PREV }) }));
}

/** 머리: 이전 판 주소 만들기가 처리방침 주소 뒤에 `/editions/시행일` 을 붙인다. */
function expectHead015(): void {
  expect(pathOf(legalEditionHref("ko", PRIVACY_SLUG, PREV)), "머리: legalEditionHref 의 경로").toBe(PREV_PATH);
}

/** 머리: 지운 문장 상수가 비지 않고 모두 만 14세를 담는다. */
function expectHead016(): void {
  expect(MINOR_SENTENCES.length, "머리: 지운 문장 수").toBeGreaterThan(0);
  expect(
    MINOR_SENTENCES.filter((sentence) => !sentence.includes("만 14세")),
    "머리: 만 14세를 담지 않은 지운 문장",
  ).toEqual([]);
}

/** 지금 판 화면을 그리고 시행일이 새 판 시행일로 보이는지 먼저 본다. */
async function renderCurrentWithDate(): Promise<RenderedHtml> {
  expect((await afterEffectiveDate(() => currentDoc()))?.updatedAt, "지금 판 시행일").toBe(CUR);
  const rendered = await renderCurrent();
  expect([CUR, koreanDateOf(CUR)].some((text) => rendered.bodyText().includes(text)), "화면에 지금 판 시행일이 보인다").toBe(true);
  return rendered;
}

describe("TC-omikuji-draw-i3-015 처리방침 지금 판과 이전 판", () => {
  it("TC-omikuji-draw-i3-015 지금 판 화면은 시행일 2026-11-25 이고 첫머리에 뽑기와 130일을 말하는 바뀐 점 요약이 있다", async () => {
    expectHead015();
    const rendered = await renderCurrentWithDate();

    const lead = leadText(rendered.doc);

    expect(lead, "첫 h2 앞 글").not.toBeNull();
    expect(lead ?? "", "첫머리 글").toContain("뽑기");
    expect(lead ?? "", "첫머리 글").toContain("130일");
  });

  it("TC-omikuji-draw-i3-015 지금 판 첫머리에 이전 판 2026-11-06 으로 가는 링크가 하나 있다", async () => {
    expectHead015();
    const rendered = await renderCurrentWithDate();

    const previous = linksBeforeFirstH2(rendered.doc).filter((href) => pathOf(href) === PREV_PATH);

    expect(previous, "첫머리의 이전 판 링크").toHaveLength(1);
  });

  it("TC-omikuji-draw-i3-015 지금 판 처리하는 개인정보 항목 절에 뽑기 토큰이나 omikuji_token 이 있다", async () => {
    expectHead015();
    const rendered = await renderCurrentWithDate();

    const collect = sectionText(rendered.doc, COLLECT_RE);

    expect(collect, "처리하는 개인정보 항목 절").not.toBeNull();
    expect(DRAW_MARKS.some((mark) => (collect ?? "").includes(mark)), "수집 항목 절의 뽑기 표지").toBe(true);
  });

  it("TC-omikuji-draw-i3-015 지금 판 보유 기간 절에 뽑기와 130일이 함께 있다", async () => {
    expectHead015();
    const rendered = await renderCurrentWithDate();

    const keep = sectionText(rendered.doc, KEEP_RE);

    expect(keep, "보유 기간 절").not.toBeNull();
    expect(keep ?? "", "보유 기간 절").toContain("뽑기");
    expect(keep ?? "", "보유 기간 절").toContain("130일");
  });

  it("TC-omikuji-draw-i3-015 이전 판 화면은 2026년 11월 6일 판이고 뽑기 토큰 표지가 한 번도 나오지 않는다", async () => {
    expectHead015();

    const rendered = await renderPrevious();

    expect([koreanDateOf(PREV), PREV].some((text) => rendered.bodyText().includes(text)), "화면에 이전 판 시행일").toBe(true);
    for (const mark of DRAW_MARKS) expect(countOf(rendered.bodyText(), mark), `이전 판 화면의 「${mark}」`).toBe(0);
  });

  it("TC-omikuji-draw-i3-015 findPastEdition 은 2026-11-06 판 글을 내고 그 글에 뽑기 토큰 표지가 없다", () => {
    expectHead015();

    const past = findPastEdition({ locale: "ko", country: "KR", slug: PRIVACY_SLUG, effectiveDate: PREV });

    expect(past, "findPastEdition 결과").not.toBeNull();
    expect(past?.effectiveDate, "시행일").toBe(PREV);
    for (const mark of DRAW_MARKS) expect(countOf(JSON.stringify(past?.body ?? null), mark), `지난 판 글의 「${mark}」`).toBe(0);
  });
});

describe("TC-omikuji-draw-i3-016 처리방침에서 지운 만 14세 미만 문장", () => {
  it("TC-omikuji-draw-i3-016 지금 판 화면에는 지운 만 14세 미만 문장이 없고 시행일은 그대로 2026-11-25 이다", async () => {
    expectHead016();

    const rendered = await renderCurrentWithDate();

    const text = rendered.bodyText();
    for (const sentence of MINOR_SENTENCES) expect(countOf(text, norm(sentence)), `지금 판 화면의 「${sentence}」`).toBe(0);
  });

  it("TC-omikuji-draw-i3-016 이전 판 화면에는 지운 만 14세 미만 문장이 없다", async () => {
    expectHead016();

    const rendered = await renderPrevious();

    const text = rendered.bodyText();
    expect(text, "이전 판 화면 글").toContain(koreanDateOf(PREV));
    for (const sentence of MINOR_SENTENCES) expect(countOf(text, norm(sentence)), `이전 판 화면의 「${sentence}」`).toBe(0);
  });

  it("TC-omikuji-draw-i3-016 지금 판 본문과 이전 판 본문을 글로 바꾼 값에도 지운 문장이 없다", async () => {
    expectHead016();
    const current = await afterEffectiveDate(() => currentDoc());
    const past = findPastEdition({ locale: "ko", country: "KR", slug: PRIVACY_SLUG, effectiveDate: PREV });
    expect(current, "지금 판 데이터").not.toBeUndefined();
    expect(past, "이전 판 데이터").not.toBeNull();

    const texts = [JSON.stringify(current ?? null), JSON.stringify(past?.body ?? null)];

    // 양성 대조: 같은 직렬 글에 지금 판에 실제로 있는 수집 항목 절 제목이 든다. 글이 비거나 통째로 달라졌다면 0번 검사는 아무것도 못 막는다.
    for (const text of texts) expect(countOf(text, COLLECT_HEADING), "양성 대조: 직렬 글의 수집 항목 절 제목").toBeGreaterThanOrEqual(1);
    for (const text of texts) for (const sentence of MINOR_SENTENCES) expect(countOf(text, sentence), `직렬 글의 「${sentence}」`).toBe(0);
  });
});

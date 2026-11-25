/**
 * 되돌리기 전 커밋(47c24a63)에서도 도는 기준 화면 렌더다. 골든 추출과 TC-006 이 같은 길로 세 화면의 HTML 을 얻는다.
 *
 * 이 커밋에 있는 심볼만 쓴다. `resultPageElement`·`TypePage`·`withI18nProvider`·`lockedMatchPageElement` 와 앞 에픽 지원 코드가 전부다.
 * 시험 파일이 머리에 모듈 대체(`server-only`·`@/lib/db` 등)를 먼저 걸어야 한다. 정적 import 는 지원 코드만 하고 앱 모듈은 함수 안에서 불러온다.
 */

import { JSDOM } from "jsdom";

import { createLockedMatch } from "../../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { useOtherBrowser } from "../../../../integration_test/acceptance/epic-20261104/support/context";
import { loadAxes } from "../../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { NAME_01, TITLE_02 } from "./screen-reading";

export interface BaselineScreens {
  resultId: string;
  matchId: string;
  kP1: string;
  result: string;
  typePage: string;
  match: string;
}

/** 요소를 서버 렌더 HTML 로 그린다. 스트림이 다 찰 때까지 기다린다. */
export async function renderHtml(element: unknown): Promise<string> {
  const stream = await ReactDOMServer.renderToReadableStream(element as Parameters<typeof ReactDOMServer.renderToReadableStream>[0]);
  await stream.allReady;
  return new Response(stream).text();
}

/** 유형 키의 한국어 유형 해설 페이지 HTML 이다. 앞 에픽 시험이 쓰는 길대로 `withI18nProvider` 로 감싸 그린다. */
export async function typePageHtml(typeKey: string): Promise<string> {
  const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { typePageSlug } = await import("@/server/type-pages/type-page-content");
  const page = await TypePage({
    params: Promise.resolve({ locale: "ko", slug: typePageSlug(typeKey as Parameters<typeof typePageSlug>[0]) }),
    searchParams: Promise.resolve({}),
  });
  return renderHtml(withI18nProvider("ko", page));
}

/** 그 Key 요소의 글을 공백을 접어 낸다. 요소가 정확히 하나가 아니면 던진다. */
function textOfKey(html: string, key: string, what: string): string {
  const elements = new JSDOM(html).window.document.querySelectorAll(`[data-ux-key="${key}"]`);
  if (elements.length !== 1) throw new Error(`${what}: ${key} 요소가 ${elements.length}개다(1개여야 한다)`);
  return (elements[0]?.textContent ?? "").replace(/\s+/g, " ").trim();
}

let titleTable: Promise<Map<string, string>> | null = null;

/** 유형 키 32개의 유형 해설 제목 글표다. 프로세스 안에서 한 번만 만든다. */
function typeTitleTable(): Promise<Map<string, string>> {
  if (titleTable === null) {
    const build = async (): Promise<Map<string, string>> => {
      const { TYPE_KEYS } = await loadAxes();
      const table = new Map<string, string>();
      for (const typeKey of TYPE_KEYS) table.set(typeKey, textOfKey(await typePageHtml(typeKey), TITLE_02, `유형 해설 ${typeKey}`));
      return table;
    };
    titleTable = build().catch((error: unknown) => {
      titleTable = null;
      throw error;
    });
  }
  return titleTable;
}

async function typeKeyOfResultHtml(resultHtml: string): Promise<string> {
  const name = textOfKey(resultHtml, NAME_01, "결과 화면");
  // 결과 화면의 유형 이름은 세부형 수식어가 앞에 붙은 꼴("그때그때 다른 구름을 딛는 매")이라 유형 제목이 낱말 단위로 끝에 오는지 본다.
  const matched = [...(await typeTitleTable())].filter(([, title]) => name === title || name.endsWith(` ${title}`)).map(([typeKey]) => typeKey);
  if (matched.length !== 1) throw new Error(`결과 화면 유형 이름 ${JSON.stringify(name)} 에 맞는 유형 제목이 ${matched.length}개다(1개여야 한다)`);
  return matched[0] as string;
}

/** 결과 화면(다른 브라우저 문맥)의 유형 이름과 제목이 같은 유형 키를 낸다. 정확히 하나가 아니면 던진다. */
export async function typeKeyOfResult(resultId: string): Promise<string> {
  useOtherBrowser(resultId, "none");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return typeKeyOfResultHtml(await renderHtml(await resultPageElement("ko", resultId)));
}

/** P1 결과 화면, P1 유형 해설 페이지, P1·P2 잠긴 궁합 화면의 HTML 을 차례로 그려 낸다. 시험이 `resetFixtureWorld()` 를 먼저 부른다. */
export async function renderBaselineScreens(): Promise<BaselineScreens> {
  const { resultId, matchId } = await createLockedMatch();
  useOtherBrowser(resultId, "none");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const result = await renderHtml(await resultPageElement("ko", resultId));
  const kP1 = await typeKeyOfResultHtml(result);
  const typePage = await typePageHtml(kP1);
  const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");
  const match = await renderHtml(await lockedMatchPageElement("ko", matchId));
  return { resultId, matchId, kP1, result, typePage, match };
}

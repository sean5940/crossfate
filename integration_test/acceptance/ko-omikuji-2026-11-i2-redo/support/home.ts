/**
 * 한국어 첫 화면(`/`)을 시험 안에서 렌더해 HTML 문서 한 장으로 낸다.
 * 본문은 페이지 기본 export 를 렌더한 것이고 머리는 레이아웃·페이지 metadata 를 옮긴 것이다(`response-view.ts`).
 * 렌더하는 시험 파일은 `seo-geo-aeo/support/page-call.ts` 머리 주석의 대체 줄과 `next/server` 의 `connection` 대체를 건다.
 */

import { renderUrl } from "../../seo-geo-aeo/support/page-call";

import { ORIGIN } from "./constants";
import { documentHtml, headHtml, pageMetadata } from "./response-view";

export const HOME_URL = `${ORIGIN}/`;

export async function renderHomeDocument(): Promise<string> {
  const rendered = await renderUrl(HOME_URL);
  const { meta } = await pageMetadata(HOME_URL);
  return documentHtml(await headHtml(meta, "/"), rendered.html ?? "");
}

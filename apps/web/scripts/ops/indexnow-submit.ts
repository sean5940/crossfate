/**
 * 사이트맵의 주소를 IndexNow 로 알린다. Bing·네이버 같은 참여 검색 엔진이 바뀐 주소를 빨리 읽게 한다. 구글은 참여하지 않는다.
 * 공개 주소만 보낸다. 키는 소유 확인용 공개 값이고 같은 글이 `public/<키>.txt` 로 나간다.
 *
 * 운영자가 배포 뒤 `node apps/web/scripts/ops/indexnow-submit.ts --origin https://crossfate.app` 으로 직접 돌린다.
 */
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export const INDEXNOW_KEY = "3314d22b1e2a0c26169b85b903e18452";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const USAGE = "사용: node apps/web/scripts/ops/indexnow-submit.ts --origin <주소> [--dry-run]";

/** 사이트맵 글에서 그 사이트의 페이지 주소만 겹치지 않게 꺼낸다. */
export function sitemapUrls(xml: string, origin: string): string[] {
  const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => (match[1] ?? "").trim().replaceAll("&amp;", "&"));
  return [...new Set(found.filter((url) => url === origin || url.startsWith(`${origin}/`)))];
}

export async function submitIndexNow(
  originRaw: string,
  dryRun: boolean,
  fetcher: typeof fetch = fetch,
): Promise<OpsResult> {
  const origin = originRaw.replace(/\/$/, "");
  const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
  const key = await fetcher(keyLocation);
  if (key.status !== 200 || (await key.text()).trim() !== INDEXNOW_KEY) {
    return { exitCode: 1, lines: [`키 파일을 읽지 못했다: ${keyLocation} (${key.status})`] };
  }
  const map = await fetcher(`${origin}/sitemap.xml`);
  const urlList = map.status === 200 ? sitemapUrls(await map.text(), origin) : [];
  if (urlList.length === 0) return { exitCode: 1, lines: [`사이트맵에 보낼 주소가 없다 (${map.status})`] };
  if (dryRun) return { exitCode: 0, lines: [`보낼 주소 ${urlList.length}개`, ...urlList] };
  const sent = await fetcher(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation, urlList }),
  });
  // 200 은 받음, 202 는 받았고 키 확인을 기다리는 중이다.
  const ok = sent.status === 200 || sent.status === 202;
  return { exitCode: ok ? 0 : 1, lines: [`IndexNow 응답 ${sent.status}, 주소 ${urlList.length}개`] };
}

export async function main(argv: string[]): Promise<OpsResult> {
  try {
    const { values } = parseArgs({
      args: argv,
      options: { origin: { type: "string" }, "dry-run": { type: "boolean" }, help: { type: "boolean" } },
      strict: true,
    });
    if (values.help) return { exitCode: 0, lines: [USAGE] };
    if (values.origin === undefined) return { exitCode: 1, lines: ["--origin 이 필요하다.", USAGE] };
    return await submitIndexNow(values.origin, values["dry-run"] === true);
  } catch (error) {
    return { exitCode: 1, lines: [error instanceof Error ? error.message : String(error), USAGE] };
  }
}

runAsEntry(import.meta.url, main);

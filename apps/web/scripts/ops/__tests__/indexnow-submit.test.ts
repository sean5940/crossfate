// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { INDEXNOW_ENDPOINT, INDEXNOW_KEY, sitemapUrls, submitIndexNow } from "../indexnow-submit";

const ORIGIN = "https://crossfate.app";
const XML = `<urlset><url><loc>${ORIGIN}</loc></url><url><loc>${ORIGIN}/newyear</loc></url><url><loc>${ORIGIN}/newyear</loc></url><url><loc>https://other.example/x</loc></url></urlset>`;

function fakeFetch(keyBody: string, sent: { url: string; body: unknown }[]): typeof fetch {
  return (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url.endsWith(".txt")) return new Response(keyBody);
    if (url.endsWith("/sitemap.xml")) return new Response(XML);
    sent.push({ url, body: JSON.parse(String(init?.body)) });
    return new Response(null, { status: 202 });
  }) as typeof fetch;
}

describe("IndexNow 알리기", () => {
  it("공개 폴더의 키 파일이 스크립트의 키와 같다", () => {
    expect(readFileSync(new URL(`../../../public/${INDEXNOW_KEY}.txt`, import.meta.url), "utf8")).toBe(INDEXNOW_KEY);
  });

  it("우리 사이트 주소만 겹치지 않게 보낸다", async () => {
    expect(sitemapUrls(XML, ORIGIN)).toEqual([ORIGIN, `${ORIGIN}/newyear`]);
    const sent: { url: string; body: unknown }[] = [];
    expect((await submitIndexNow(`${ORIGIN}/`, false, fakeFetch(INDEXNOW_KEY, sent))).exitCode).toBe(0);
    expect(sent).toEqual([
      {
        url: INDEXNOW_ENDPOINT,
        body: { host: "crossfate.app", key: INDEXNOW_KEY, keyLocation: `${ORIGIN}/${INDEXNOW_KEY}.txt`, urlList: [ORIGIN, `${ORIGIN}/newyear`] },
      },
    ]);
  });

  it("키 파일이 없거나 시험 삼아 돌리면 보내지 않는다", async () => {
    const sent: { url: string; body: unknown }[] = [];
    expect((await submitIndexNow(ORIGIN, false, fakeFetch("없음", sent))).exitCode).toBe(1);
    expect((await submitIndexNow(ORIGIN, true, fakeFetch(INDEXNOW_KEY, sent))).exitCode).toBe(0);
    expect(sent).toEqual([]);
  });
});

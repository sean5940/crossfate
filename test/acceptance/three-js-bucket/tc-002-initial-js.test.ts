// @vitest-environment node
/**
 * 첫 화면과 오미쿠지 화면이 처음 받는 자바스크립트에 three 가 없는지 운영과 같은 빌드로 보는 인수 시험이다.
 * TC-three-js-bucket-002 를 다룬다(oracle: integration, AC-three-js-bucket-002).
 *
 * 처음 받는 스크립트 집합 `I(p)` 는 `initialScriptUrls` 에 HTML 의 `link[rel=modulepreload]`·`link[rel=preload][as=script]` 의 `href` 를 더한 것이다.
 * 빌드 결과 `apps/web/.next/static/chunks/` 아래 `.js` 파일 가운데 three 표지가 있는 파일 집합이 `T` 다.
 * (3) 은 three 가 빌드에 실제로 들어갔는지를 본다. 장면 모듈을 부르는 곳이 생기기 전에는 `T` 가 비어 실패한다.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import { THREE_MARKERS, initialScriptUrls, startProductionWeb, threeMarkersIn } from "./web-server";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHUNKS = join(REPO_ROOT, "apps", "web", ".next", "static", "chunks");
const P = ["/ko", "/ko/omikuji"];

let stop: (() => Promise<void>) | null = null;

afterAll(async () => {
  await stop?.();
});

/** HTML 의 modulepreload·script preload 링크 `href` 다. */
function preloadScriptUrls(html: string, baseUrl: string): string[] {
  const urls: string[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = /\srel=["']?([^"'\s>]+)/i.exec(tag)?.[1]?.toLowerCase() ?? "";
    const as = /\sas=["']?([^"'\s>]+)/i.exec(tag)?.[1]?.toLowerCase() ?? "";
    const href = /\shref=(?:"([^"]+)"|'([^']+)')/i.exec(tag);
    const value = href?.[1] ?? href?.[2];
    if (value === undefined) continue;
    if (rel === "modulepreload" || (rel === "preload" && as === "script")) urls.push(new URL(value.replace(/&amp;/g, "&"), baseUrl).href);
  }
  return urls;
}

function jsFiles(dir: string): string[] {
  const out: string[] = [];
  let names: string[] = [];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...jsFiles(full));
    else if (name.endsWith(".js")) out.push(full);
  }
  return out;
}

describe("TC-three-js-bucket-002 처음 받는 자바스크립트에 three 가 없다", () => {
  it(
    "TC-three-js-bucket-002 운영과 같은 빌드에서 첫 화면과 오미쿠지 화면이 처음 받는 자바스크립트에 three 코드가 0개이고 three 코드는 따로 나뉜 덩어리에만 있다",
    async () => {
      // 머리
      expect(THREE_MARKERS.length, "머리: THREE_MARKERS 가 비어 있지 않다").toBeGreaterThan(0);
      expect(threeMarkersIn("x THREE.WebGLRenderer y"), "머리: 표지 하나를 잡는다").toContain("THREE.WebGLRenderer");
      expect(threeMarkersIn("const a = 1"), "머리: 표지 없는 글은 빈 배열").toEqual([]);

      const web = await startProductionWeb();
      stop = web.stop;

      // (가)(나)
      const initial = new Map<string, string[]>();
      const markersByUrl = new Map<string, string[]>();
      for (const p of P) {
        const response = await fetch(web.baseUrl + p);
        expect(response.status, `(1) ${p} 응답`).toBe(200);
        const html = await response.text();
        const urls = [...new Set([...initialScriptUrls(html, web.baseUrl), ...preloadScriptUrls(html, web.baseUrl)])];
        initial.set(p, urls);
        for (const url of urls) {
          if (markersByUrl.has(url)) continue;
          const scriptResponse = await fetch(url);
          // 404·500 쪽글을 읽으면 표지가 없다고 잘못 읽으므로 응답부터 본다.
          expect(scriptResponse.status, `(1) ${url} 응답`).toBe(200);
          const js = await scriptResponse.text();
          markersByUrl.set(url, threeMarkersIn(js));
        }
      }

      // (다)
      const T = jsFiles(CHUNKS).filter((file) => threeMarkersIn(readFileSync(file, "utf8")).length > 0);

      for (const p of P) {
        const urls = initial.get(p) ?? [];
        expect(urls.length, `(1) ${p} I(p) 가 비어 있지 않다`).toBeGreaterThan(0);
        const withThree = urls.filter((url) => (markersByUrl.get(url) ?? []).length > 0);
        expect(withThree, `(2) ${p} 처음 받는 스크립트 가운데 three 표지가 있는 것`).toEqual([]);
      }
      expect(T.length, `(3) three 표지가 있는 빌드 덩어리 수(${CHUNKS})`).toBeGreaterThan(0);
      const initialEnds = new Set([...initial.values()].flat().map((url) => new URL(url).pathname.split("/").pop() ?? ""));
      const overlap = T.map((file) => file.split("/").pop() ?? "").filter((name) => initialEnds.has(name));
      expect(overlap, "(4) three 덩어리 가운데 처음 받는 스크립트와 이름이 같은 것").toEqual([]);
    },
    600_000,
  );
});

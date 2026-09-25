/**
 * 접속을 막는 나라.
 *
 * 법 조사(docs/research/legal)에서 점술 콘텐츠 자체가 처벌이나 금지 대상으로 나온
 * 곳이다. 사우디아라비아와 카타르는 점술과 그 홍보를 형사 처벌한다. 중국 본토는
 * '봉건 미신' 선전을 금지하고 외국 사업자가 ICP 허가를 받을 수 없다.
 *
 * 접속한 곳만 본다. 이 나라를 출생지로 고르는 것은 막지 않는다.
 *
 * Worker 진입점(worker.ts)이 쓰므로 `@/` 별칭 없이 상대 경로로만 가져온다.
 */

import BLOCKED from "../../i18n/blocked.json";

export const BLOCKED_COUNTRIES: ReadonlySet<string> = new Set(["SA", "QA", "CN"]);

export function isBlockedCountry(country: string | null | undefined): boolean {
  return Boolean(country && BLOCKED_COUNTRIES.has(country.toUpperCase()));
}

type Line = { lang: string; dir?: string; text: string };

/**
 * 막힌 나라에 돌려주는 안내 화면.
 *
 * Next 를 거치지 않고 Worker 가 바로 돌려준다. 451 은 법적인 이유로 볼 수 없다는
 * 상태 코드다. 검색엔진이 담지 않게 하고 캐시하지 않는다.
 */
export function blockedResponse(): Response {
  const lines = (BLOCKED.lines as Line[])
    .map((l) => `<p lang="${l.lang}"${l.dir ? ` dir="${l.dir}"` : ""}>${l.text}</p>`)
    .join("");
  const html =
    `<!doctype html><html><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex"><title>${BLOCKED.title}</title>` +
    `<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;` +
    `background:#0d0f16;color:#e8e6e1;font-family:system-ui,sans-serif;text-align:center}` +
    `h1{color:#d8b26a;letter-spacing:.35em;font-size:14px}p{margin:.6em 1.5em;font-size:15px}</style>` +
    `</head><body><main><h1>${BLOCKED.title}</h1>${lines}</main></body></html>`;

  return new Response(html, {
    status: 451,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/**
 * HTML 에 든 JSON-LD 를 모은다. 원문 문자열과 파싱한 값을 함께 낸다.
 */

import { JSDOM } from "jsdom";

export interface JsonLdBlock {
  raw: string;
  value: unknown;
}

/** `script[type="application/ld+json"]` 마다 본문 원문과 파싱 값을 문서 순서대로 낸다. 파싱에 실패하면 던진다. */
export function collectJsonLd(html: string): JsonLdBlock[] {
  const dom = new JSDOM(html);
  const blocks = [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')].map((node) => {
    const raw = node.textContent ?? "";
    return { raw, value: JSON.parse(raw) as unknown };
  });
  dom.window.close();
  return blocks;
}

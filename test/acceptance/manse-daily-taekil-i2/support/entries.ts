/** 첫 화면과 개인 결과에 놓인 입구를 찾고 누르는 도우미다. */
import type { Locator, Page } from "playwright";

import { tap } from "../../epic-20261220/support/kit";
import { TOOLS, type Tool } from "./screen";

export interface EntryView {
  tool: string;
  tag: string;
  path: string;
  /** 주소의 질의와 조각이다. */
  extra: string;
  target: string | null;
}

/** `prefix` 는 언어 접두어다. 한국어는 빈 글이다. */
export function expectedEntries(prefix: "" | "/en"): readonly EntryView[] {
  return TOOLS.map((tool) => ({ tool, tag: "A", path: `${prefix}/${tool}`, extra: "", target: null }));
}

export const EXPECTED_ENTRIES: readonly EntryView[] = expectedEntries("");

export function entryOf(page: Page, tool: Tool): Locator {
  return page.locator(`[data-date-tool-entry="${tool}"]`);
}

/** 보이는 입구를 문서 차례로 읽는다. */
export async function visibleEntries(page: Page): Promise<EntryView[]> {
  return page
    .locator("[data-date-tool-entry]")
    .evaluateAll((nodes) =>
      nodes
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => {
          const url = new URL(node.getAttribute("href") ?? "", location.href);
          return {
            tool: node.getAttribute("data-date-tool-entry") ?? "",
            tag: node.tagName,
            path: url.pathname,
            extra: `${url.search}${url.hash}`,
            target: node.getAttribute("target"),
          };
        }),
    )
    .catch((): EntryView[] => []);
}

/** 입구를 누르고 그 화면의 주소가 될 때까지 기다린 뒤 지금 경로와 질의를 낸다. */
export async function enter(page: Page, tool: Tool): Promise<string> {
  await tap(entryOf(page, tool), 5000);
  await page.waitForURL((url) => url.pathname === `/${tool}`, { timeout: 15_000 }).catch(() => undefined);
  const url = new URL(page.url());
  return `${url.pathname}${url.search}${url.hash}`;
}

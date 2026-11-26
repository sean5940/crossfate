/**
 * 결과 화면을 사이트 바닥까지 붙여 그리는 도우미다. TC-epic-20261119-i3-003 이 쓴다. jsdom 시험에서만 부른다.
 * 앞 증분 `renderResult` 는 결과 화면 요소만 그린다. 이 도우미는 같은 진입점(`resolveOmikujiResultPage`)이
 * `found` 를 낸 뒤 그 요소를 `renderSiteChrome` 으로 감싸 그린다. 사이트 틀에는 머리가 없고 바닥만 붙는다.
 * 진입점이 던지거나 `found` 가 아니면 요소를 쓰기 전에 단언 실패로 멈춘다.
 */

import { expect } from "vitest";
import type { RenderResult } from "@testing-library/react";

import { renderSiteChrome } from "@/test-support/omikuji";

import { expectOk, outcomeOf, pd } from "../../omikuji-draw-i5/support/helpers";
import type { OmikujiTestWorld } from "../../omikuji-draw-i5/support/world";

export interface ResultTarget {
  day: string;
  n: number;
}

/** 결과 화면 진입점을 부르고 `found` 요소에 사이트 바닥을 붙여 그린다. */
export async function renderResultWithChrome(world: OmikujiTestWorld, token: string | null, target: ResultTarget): Promise<RenderResult> {
  const { render } = await import("@testing-library/react");
  const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
  const outcome = await outcomeOf(() => page.resolveOmikujiResultPage({ day: target.day, n: String(target.n) }, pd(world, token)));
  expect(outcome.kind, `결과 화면 진입점(${target.day} ${target.n}) 호출 결과`).toBe("value");
  const resolved = outcome.kind === "value" ? outcome.value : null;
  expect(resolved?.kind, `결과 화면(${target.day} ${target.n}) 판정 종류`).toBe("found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `결과 화면(${target.day} ${target.n}) 요소`);
  const chrome = await expectOk(() => renderSiteChrome(element), `결과 화면(${target.day} ${target.n}) 사이트 바닥 붙이기`);
  return render(chrome);
}

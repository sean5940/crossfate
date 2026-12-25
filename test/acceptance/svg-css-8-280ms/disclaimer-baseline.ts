/**
 * 오락 목적 안내·동의 띠 기준 파일 도움 모듈이다(ADR-0056 2.6·6절 `disclaimer-baseline.ts`). 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 *
 * `dumpOmikujiDisclaimerBaseline()` 은 jsdom 에서 뽑기 화면을 그리고 꾹 눌러 한 번 뽑아 결과 화면을 그린다.
 * 두 렌더는 루트 레이아웃처럼 동의 제공자(동의를 고르지 않은 새 브라우저)로 감싸고 그 안에 사이트 바닥(`renderSiteChrome`)을 둔다.
 * 각 렌더에서 바닥의 오락 목적 안내 글과 동의 띠 선택지 글자를 뽑는다.
 * 반환은 `{ drawScreen, resultScreen }` 이다. ADR-0056 6절은 반환 타입을 `drawScreen` 꼴 하나로 적었지만 결과 화면 값을 담을 자리가 없어서
 * 테스트 계획 N절 상류 확인의 권고 (a)대로 `Omit<OmikujiDisclaimerBaseline, 'sourceCommit'>` 로 둔다.
 *
 * 부르는 시험 파일이 머리에서 `server-only`·`@/lib/__tests__/sqliteD1`·`next/font/local`·`next/headers`·`next/navigation` 을 대체해야 한다
 * (앞 증분 jsdom 인수 시험과 같은 대체). 이 함수는 가짜 시계·가짜 서버·센서 문맥을 놓고 걷지 않는다. 걷기는 부르는 쪽의 `resetWidgetWorld()` 다.
 * 안내 글은 공백을 하나로 접고 앞뒤를 자른 값이다. 선택지는 동의 띠 안 단추 글자를 문서 순서대로 담는다.
 *
 * `readOmikujiDisclaimerBaseline()` 은 같은 디렉터리의 `disclaimer-baseline.json` 이다. 그 파일은 이 증분 변경 직전 Source 기본 가지 커밋(B)
 * 위 TASK-0a 머지본에서 한 번 뽑아 커밋했고 다시 뽑지 않는다. TASK-0a 는 바닥 안내·동의 띠를 바꾸지 않아 B 와 같은 값이다.
 * 2026-12-25 에 모든 화면의 바닥글 둘째 줄을 사실에 맞게 고치면서 그 문장만 함께 바꿨다. 첫 줄(재미로 보는 운세)과 동의 띠 값은 그대로다.
 */

import { cleanup } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect } from "vitest";

import { renderSiteChrome } from "@/test-support/omikuji";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { renderWithConsent } from "../epic-20261102/support/consent-render";
import { advanceMs, expectOk, flush, flushMount, pd, replaceSpy } from "../epic-20261119/support/kit";
import { outcomeOf as outcomeOfPage } from "../omikuji-draw-i4/support/helpers";
import { confirmHold, openDrawWorld, routeOnce, SETTLE } from "./support/kit";
import baselineJson from "./disclaimer-baseline.json";

export interface OmikujiDisclaimerScreen {
  disclaimer: string;
  consentChoices: readonly string[];
}

export interface OmikujiDisclaimerBaseline {
  sourceCommit: string;
  drawScreen: OmikujiDisclaimerScreen;
  resultScreen: OmikujiDisclaimerScreen;
}

/** 동의 띠 영역 이름이다(동의 띠 문구 「분석 쿠키 동의」). 영역을 찾는 데만 쓴다. */
const CONSENT_REGION_LABEL = "분석 쿠키 동의";

function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** 지금 문서에서 바닥 첫 문단(오락 목적 안내)과 동의 띠 단추 글자를 뽑는다. */
function readScreen(root: ParentNode): OmikujiDisclaimerScreen {
  const footer = root.querySelector("footer");
  const disclaimer = fold(footer?.querySelector("p")?.textContent);
  const region = root.querySelector(`[aria-label="${CONSENT_REGION_LABEL}"]`);
  const consentChoices = region === null ? [] : Array.from(region.querySelectorAll("button")).map((button) => fold(button.textContent));
  return { disclaimer, consentChoices };
}

/** 페이지 요소를 사이트 바닥과 함께 동의를 고르지 않은 동의 제공자로 감싸 그리고 값을 뽑는다. */
async function renderAndRead(element: ReactElement): Promise<OmikujiDisclaimerScreen> {
  const chrome = await renderSiteChrome(element, { locale: "ko" });
  const rendered = renderWithConsent(chrome, { locale: "ko", initialConsent: null });
  await flush();
  const screen = readScreen(rendered.container.ownerDocument);
  cleanup();
  return screen;
}

/** 뽑기 화면과 결과 화면의 바닥 안내 글·동의 띠 선택지다. */
export async function dumpOmikujiDisclaimerBaseline(): Promise<Omit<OmikujiDisclaimerBaseline, "sourceCommit">> {
  const { world, server, clock } = openDrawWorld("unavailable");
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { OMIKUJI_DRAW_COPY_KO } = await import("@/components/omikuji/copy");
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  const panel = React.createElement(OmikujiDrawPanel, { remaining: 3, lastResultPath: null, copy: OMIKUJI_DRAW_COPY_KO, endpoint: OMIKUJI_DRAWS_ENDPOINT });

  const drawScreen = await renderAndRead(panel);

  // 꾹 눌러 한 번 뽑아 결과 경로를 받는다. 동의 제공자 없이 그린 패널이라 동의를 고르지 않는다.
  const { render } = await import("@testing-library/react");
  const drawn = render(panel);
  await flushMount();
  await confirmHold(drawn.container, clock);
  for (let waited = 0; waited < SETTLE && replaceSpy.mock.calls.length === 0; waited += 250) await advanceMs(250);
  const route = routeOnce("기준 덤프 뽑기");
  cleanup();

  const page = await import("@/app/[locale]/santong/result/[day]/[n]/page");
  const resolved = await outcomeOfPage(() => page.resolveOmikujiResultPage({ day: route.day, n: String(route.n) }, pd(world, server.token())));
  expect(resolved.kind, "기준 덤프 결과 화면 진입점 호출").toBe("value");
  const value = resolved.kind === "value" ? resolved.value : null;
  expect(value?.kind, "기준 덤프 결과 화면 판정").toBe("found");
  const element = await expectOk(() => (value as NonNullable<typeof value>).element, "기준 덤프 결과 화면 요소");
  const resultScreen = await renderAndRead(element as ReactElement);

  return { drawScreen, resultScreen };
}

/** 커밋한 기준 파일이다. */
export function readOmikujiDisclaimerBaseline(): OmikujiDisclaimerBaseline {
  return baselineJson as OmikujiDisclaimerBaseline;
}

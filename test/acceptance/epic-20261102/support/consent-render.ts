/**
 * 분석 동의 TC 가 루트 레이아웃과 같은 꼴로 감싸 그리는 도우미다 (테스트 계획 1절 「동의 문맥」).
 *
 * 감쌈은 `ConsentProvider` 안에 `main tabIndex={-1}` 로 감싼 페이지 요소를 두고 그 뒤에 `CookieSettingsButton` 을 놓는 꼴이다.
 * 실제 `app/[locale]/layout.tsx` 의 순서와 다르면 TASK-0a 의 결정(ADR-0024)이 이긴다.
 * JSX 를 쓰지 않으므로 이 파일은 `.ts` 다. TASK-0a 스텁 단계에서는 감싼 컴포넌트가 빈 화면을 낸다.
 */

import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";

import { getConsentMessages } from "@/components/analytics/messages";
import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import type { AppLocale } from "@/i18n/config";
import type { AnalyticsConsent } from "@/lib/analytics/consent";

import { MEASUREMENT_ID, SITE_ORIGIN } from "../../../../integration_test/acceptance/epic-20261102/support/fixtures";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

export interface ConsentRenderOptions {
  locale: AppLocale;
  initialConsent?: AnalyticsConsent;
}

/** 페이지 요소를 동의 제공자와 쿠키 설정 단추로 감싸 `@testing-library/react` 로 그린다. */
export function renderWithConsent(element: ReactElement, { locale, initialConsent = null }: ConsentRenderOptions): RenderResult {
  const tree = React.createElement(
    ConsentProvider,
    {
      initialConsent,
      measurementId: MEASUREMENT_ID,
      siteOrigin: SITE_ORIGIN,
      locale,
      children: React.createElement(
        React.Fragment,
        null,
        React.createElement("main", { tabIndex: -1 }, element),
        React.createElement(CookieSettingsButton, { label: getConsentMessages(locale).cookieSettings }),
      ),
    },
  );
  return render(tree);
}

export interface ResizeObserverStub {
  /** `observe` 로 받은 요소를 받은 차례로 쌓는다. */
  observed: Element[];
  restore(): void;
}

const activeResizeObserverStubs: ResizeObserverStub[] = [];

/**
 * jsdom 에 없는 `ResizeObserver` 대역을 놓는다. 관찰을 시작한 요소마다 높이 `height` 를 알리는 콜백을 바로 부른다.
 * 되돌리는 것은 반환값의 `restore` 다.
 */
export function installResizeObserverStub(height = 180): ResizeObserverStub {
  const host = globalThis as unknown as { ResizeObserver?: unknown };
  const had = Object.prototype.hasOwnProperty.call(host, "ResizeObserver");
  const previous = host.ResizeObserver;
  const observed: Element[] = [];

  class StubResizeObserver {
    constructor(private readonly callback: (entries: unknown[], observer: unknown) => void) {}
    observe(target: Element) {
      observed.push(target);
      const rect = { height, width: 0 };
      this.callback([{ target, contentRect: rect, borderBoxSize: [{ blockSize: height, inlineSize: 0 }] }], this);
    }
    unobserve() {}
    disconnect() {}
  }

  host.ResizeObserver = StubResizeObserver;
  let restored = false;
  const stub: ResizeObserverStub = {
    observed,
    restore() {
      if (restored) return;
      restored = true;
      if (had) host.ResizeObserver = previous;
      else delete host.ResizeObserver;
      const at = activeResizeObserverStubs.indexOf(stub);
      if (at >= 0) activeResizeObserverStubs.splice(at, 1);
    },
  };
  activeResizeObserverStubs.push(stub);
  return stub;
}

/** 놓인 `ResizeObserver` 대역을 모두 걷는다. TC 가 `afterEach` 에서 부른다. */
export function resetResizeObserverStub(): void {
  for (const stub of activeResizeObserverStubs.slice().reverse()) stub.restore();
  activeResizeObserverStubs.length = 0;
}

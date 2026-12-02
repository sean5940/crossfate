"use client";

/**
 * 분석 동의 제공자. 선택 상태를 들고 있다가 아직 고르지 않았거나 다시 열었을 때 배너를 그린다.
 * 허용한 상태에서만 GA4 를 불러오는 일은 AnalyticsLoader 가 맡는다.
 * 배너는 자식(본문과 바닥글) 뒤에 그려 문서 순서에서 마지막에 온다.
 */
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AppLocale } from "@/i18n/config";
import type { AdRegion } from "@/lib/ad-unlock/privacy";
import type { AdConsent } from "@/lib/analytics/ad-consent";
import type { AnalyticsConsent } from "@/lib/analytics/consent";
import {
  ANALYTICS_CONSENT_OPEN_EVENT,
  disableGaCollection,
  getConsent,
  setConsent,
  subscribeConsent,
} from "@/lib/analytics/consent-client";
import { setActiveMeasurementId } from "@/lib/analytics/measurement-id";
import { AnalyticsLoader } from "./AnalyticsLoader";
import { CONSENT_BANNER_SELECTOR, ConsentBanner } from "./ConsentBanner";
import { getConsentMessages, privacyGa4Href } from "./messages";

export interface ConsentProviderProps {
  initialConsent: AnalyticsConsent;
  measurementId: string | null;
  siteOrigin: string;
  locale: AppLocale;
  children: ReactNode;
  /**
   * 아래 셋은 ADR-0062 6절 자리만 먼저 둔 것이다. 배너 광고 줄과 지역 갈래는 TASK-2 가 이 값으로 채운다.
   * 빼면 광고 동의 쿠키 없음(null), 지역 `other`, 광고 준비 안 됨(false)이다.
   */
  initialAdConsent?: AdConsent;
  adRegion?: AdRegion;
  adReady?: boolean;
}

interface ConsentContextValue {
  consent: AnalyticsConsent;
  bannerOpen: boolean;
  choose(value: "granted" | "denied"): void;
  openBanner(returnFocusTo?: HTMLElement | null): void;
}

const EMPTY_CONTEXT: ConsentContextValue = {
  consent: null,
  bannerOpen: false,
  choose() {},
  openBanner() {},
};

const ConsentContext = createContext<ConsentContextValue>(EMPTY_CONTEXT);

export function useAnalyticsConsent(): ConsentContextValue {
  return useContext(ConsentContext);
}

/**
 * 고른 직후 포커스를 옮길지 정한다. 포커스가 배너 안에 있거나 어디에도 없을 때만 옮긴다.
 * 본문 요소에 이미 포커스가 있으면 그대로 둔다.
 */
function shouldMoveFocus(active: Element | null): boolean {
  if (active === null || active === document.body) return true;
  return active.closest(CONSENT_BANNER_SELECTOR) !== null;
}

/** 처음 뜬 배너가 닫힌 뒤 포커스를 받는 곳. 페이지가 `main` 을 그리므로 문서의 첫 `main` 을 쓴다. */
function firstMain(): HTMLElement | null {
  const main = document.querySelector<HTMLElement>("main");
  if (main !== null && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  return main;
}

export function ConsentProvider({ initialConsent, measurementId, siteOrigin, locale, children }: ConsentProviderProps) {
  const [consent, setConsentState] = useState<AnalyticsConsent>(initialConsent);
  const [reopened, setReopened] = useState(false);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const moveFocusOnClose = useRef(false);
  const wasOpen = useRef(false);
  const pathname = usePathname();
  const lastPathname = useRef(pathname);

  const bannerOpen = consent === null || reopened;

  // 이벤트 전송과 거두기가 환경값 대신 제공자가 받은 측정 ID 를 쓰게 한다. 자식의 passive effect 보다 먼저 돈다
  useLayoutEffect(() => {
    setActiveMeasurementId(measurementId);
    return () => setActiveMeasurementId(null);
  }, [measurementId]);

  // 서버가 넘긴 값보다 브라우저에 남은 값을 따른다. 브라우저에 값이 없으면 서버 값으로 쿠키를 다시 쓴다.
  useLayoutEffect(() => {
    const current = getConsent();
    if (current !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 쿠키는 렌더 중에 읽을 수 없어 마운트 직후 한 번 맞춘다
      if (current !== initialConsent) setConsentState(current);
    } else if (initialConsent !== null) {
      setConsent(initialConsent);
    }
    // 처음 한 번만 맞춘다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openBanner = useCallback((target?: HTMLElement | null) => {
    returnFocusTo.current = target ?? null;
    setReopened(true);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeConsent((value) => setConsentState(value));
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ returnFocusTo?: HTMLElement | null }>).detail;
      openBanner(detail?.returnFocusTo ?? null);
    };
    window.addEventListener(ANALYTICS_CONSENT_OPEN_EVENT, onOpen);
    return () => {
      unsubscribe();
      window.removeEventListener(ANALYTICS_CONSENT_OPEN_EVENT, onOpen);
    };
  }, [openBanner]);

  // 쿠키를 못 쓰는 브라우저의 메모리 동의는 같은 경로에서만 유효하다. 경로가 바뀌면 다시 읽는다.
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    const next = getConsent();
    if (consent === "granted" && next === null) disableGaCollection(measurementId);
    setConsentState(next);
  }, [pathname, consent, measurementId]);

  // 배너가 닫힌 직후에 고르기 전 포커스 판정을 따른다. 배너를 열 때는 포커스를 옮기지 않는다.
  useEffect(() => {
    if (wasOpen.current && !bannerOpen && moveFocusOnClose.current) {
      const target = returnFocusTo.current?.isConnected ? returnFocusTo.current : firstMain();
      target?.focus({ preventScroll: true });
    }
    if (!bannerOpen) {
      moveFocusOnClose.current = false;
      returnFocusTo.current = null;
    }
    wasOpen.current = bannerOpen;
  }, [bannerOpen]);

  const choose = useCallback((value: "granted" | "denied") => {
    moveFocusOnClose.current = shouldMoveFocus(document.activeElement);
    setReopened(false);
    setConsent(value);
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({ consent, bannerOpen, choose, openBanner }),
    [consent, bannerOpen, choose, openBanner],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {bannerOpen && (
        <ConsentBanner
          messages={getConsentMessages(locale)}
          privacyHref={privacyGa4Href(locale)}
          onChoose={choose}
        />
      )}
      <AnalyticsLoader measurementId={measurementId} siteOrigin={siteOrigin} consent={consent} />
    </ConsentContext.Provider>
  );
}

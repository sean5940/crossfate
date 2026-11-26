/**
 * GA4 대역과 동의 문맥 렌더다(앞 증분 계획 1절 「GA4 대역」). jsdom 시험에서만 부른다. 앞 증분 도우미를 다시 내보낸다.
 *
 * 원래 위치:
 * - `installGtagProbe`: `apps/web/lib/analytics/__tests__/gtag-probe.ts`(ADR-0024)
 * - `resetAnalyticsForTest`: `apps/web/lib/analytics/client.ts`
 * - `renderWithConsent`: `test/acceptance/epic-20261102/support/consent-render.ts`
 * - 동의 거부 문맥의 GA4 요청 합(`ga4Total`): `integration_test/acceptance/epic-20261102/support/ga4-count.ts`
 */

export {
  clearAllCookies,
  createEventLog,
  freshDocument,
  ga4Total,
  installGa4,
  installGtagProbe,
  installRequestCounters,
  renderWithConsent,
  resetAnalyticsDoubles,
  resetAnalyticsForTest,
  resetGa4,
  userParams,
  viewEventCount,
  type EventLog,
  type Ga4Double,
  type GtagCall,
} from "../../omikuji-draw-i5/support/ga4";

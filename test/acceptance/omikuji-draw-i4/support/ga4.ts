/**
 * GA4 대역과 동의 문맥 렌더다(앞 증분 계획 1절 「GA4 대역」). 앞 증분 도우미를 다시 내보낸다. jsdom 시험에서만 부른다.
 * 동의 거부 문맥의 GA4 요청은 epic-20261102 테스트 계획 1절 「동의 문맥」 의 (ㄱ)(ㄴ)(ㄷ) 합으로 센다(`ga4Total`).
 */

export {
  createEventLog,
  installGa4,
  installGtagProbe,
  renderWithConsent,
  resetAnalyticsForTest,
  resetGa4,
  userParams,
  type EventLog,
  type Ga4Double,
  type GtagCall,
} from "../../omikuji-draw-i3/support/ga4";

export { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../../integration_test/acceptance/epic-20261102/support/ga4-count";

/**
 * GA4 대역(`installGtagProbe`) 도움이다(테스트 계획 1절 「GA4 대역」). 앞 증분 도움을 그대로 다시 내보낸다.
 *
 * - `installProbe(consent)`·`resetProbe(probe)`·`eventsOf(probe)`·`customParamsOf(call)`·`expectProbeCatchesEvent()` 를 쓴다.
 * - 측정 ID 는 `'G-TEST1234'` 로 고정이고 환경 값(`GA4_MEASUREMENT_ID`)은 바꾸지 않는다.
 * - `expectProbeCatchesEvent()` 는 `trackEvent('result_section_view', { section: 'timing' })` 한 건을 대역이 잡는지 단언한다.
 */

export * from "../../epic-20261116-i3/support/ga4-head";

<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-5
deps: [TASK-0m, TASK-2, TASK-3, TASK-4]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261102-018, REQ-epic-20261102-019, REQ-epic-20261102-020, REQ-epic-20261102-021]
tested-by: [TC-epic-20261102-024, TC-epic-20261102-025, TC-epic-20261102-026, TC-epic-20261102-027]
decided-by: [ADR-0024]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-5-a154445f0ddb
---

# TASK-5: 결제 화면이 그려질 때 checkout_view 를, 동의 칸을 통과해 결제창을 열기 직전에 purchase_button_click 을 보내고 GA4 가 막혀도 결제창 열기를 300ms 안에 이어간다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0024 2.4 「이벤트 자리」 의 `checkout_view`·`purchase_button_click` 과 6절 끝 「붙이는 자리」 의 결제 화면 두 줄(원문 사본 `context/TASK-2.md` 2.4·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석을 허용한 방문자에게 luck-deep·match-deep 결제 화면이 그려질 때 `checkout_view`(`product`)가 한 번, 동의 칸을 채우고 결제 버튼을 눌러 결제 시작이 `ready` 일 때 결제창을 열기 전에 `purchase_button_click`(`product`)이 한 번 나간다. 빈 동의 칸·결제 시작 거절이면 나가지 않는다. GA4 가 없거나 막히거나 throw 해도 결제창은 열린다. 어느 수집 요청에도 생년월일·결과·궁합·주문 아이디가 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 기존 결제 화면 컴포넌트(luck-deep·match-deep 공용, `apps/web/app/[locale]/result/[id]/checkout/page.tsx`·`match/[id]/checkout/page.tsx` 가 그리는 것. TASK-0a 대응표): `<TrackOnMount event="checkout_view" params={{ product }} />`. 결제 화면이 별도 주소라 그 화면이 그려질 때 한 번이다. 접힘을 펼치고 접어도 다시 나지 않는다.
  - `apps/web/components/global-launch/CheckoutPayFlow.tsx`: 결제 시작이 `ready` 를 낸 뒤 `opener.open(checkout)` 을 부르는 자리를 `openCheckoutWithTracking(product, () => opener.open(checkout)…)` 로 감싼다. 결제 시작 전·거절·빈 동의 칸 경로는 이 자리에 오지 않는다. `start`·`opener.open` 을 누름 한 번에 한 번씩 부르는 규칙과 상태 기계(`checkoutPayReducer`)는 그대로다.
  - `checkoutFlowScreenElement` 가 운영과 같은 결제 화면 컴포넌트·`CheckoutPayFlow` 를 그려 위 두 자리가 시험에도 든다(테스트 계획 1절 「결제 흐름」, N절 2).
  - 그룹 결제 화면(`group/[id]/checkout`)은 이 에픽 상품(luck-deep·match-deep)이 아니면 이벤트를 달지 않는다(`ANALYTICS_PARAM_VALUES.product` 밖 값은 `sanitizeEventParams` 가 버린다).
- 명시적 제외 (non-goals): 결제 화면 배치·문구(TASK-4), `trackEvent`·`trackEventThen`·`AnalyticsLoader`(TASK-2), 동의 배너·선택 저장(TASK-6), 결제 대행 요청 값·결제 확인·결제 복귀, 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): global-launch 결제 흐름 시험(결제 시작·결제창 호출 수, 진행·실패·거절 표시), TC-epic-20261102-019·020(baseline green, GA4 대역 없이 결제창 1번), 동의 칸 확인 전에는 결제 시작 요청이 나가지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`openCheckoutWithTracking`·`TrackOnMount`·`AnalyticsLoader` 를 import 한다), TASK-3(TC-epic-20261102-026 이 `submitBirthForm` 의 `start` 이어 붙인 결과 주소를 쓴다), TASK-4(같은 결제 화면 컴포넌트를 고친다)
- 외부 자원·결정: 결제 화면 컴포넌트와 결제창을 여는 코드 자리는 TASK-0a 대응표.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-024(상품마다 `checkout_view` 정확히 1건, 접힘 조작에 늘지 않음, 다른 이벤트 0)와 TC-epic-20261102-025(빈 동의 칸 0건·결제창 0, 채우면 1건이고 `opener.open` 보다 앞, 결제 시작 오류면 0건·결제창 0)의 테스트가 모두 통과한다.
- [ ] V2 [widget]: 같은 실행에서 TC-epic-20261102-026(허용 셋 밖 사용자 정의 매개변수 0, 수집 문자열 S 에 생년월일·출생지·RID·MID·OID 0번, config 의 `send_page_view` false·`page_location` `https://crossfate.app/result/_`, `sanitizePageUrl` 표)과 TC-epic-20261102-027(측정 ID 없음·차단·throw 세 경우 모두 카드 이동 1번·결제창 1번, 차단은 300ms 뒤 1번, 잡히지 않은 오류 0)의 테스트가 모두 통과한다.
- [ ] V3 [golden]: 같은 실행에서 TC-epic-20261102-019·020 의 테스트가 여전히 통과한다(이벤트 감쌈이 결제 요청 인자와 실패·다시 시도를 바꾸지 않았다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(global-launch 결제 흐름 시험 포함).

## N. Notes

- risk high: 결제창을 여는 경로를 감싼다. `openCheckoutWithTracking` 의 `next` 가 정확히 한 번 불리는 것(TC-027 의 「더 옮겨도 1번」)이 두 번 결제창을 여는 일을 막는다.
- TC-epic-20261102-026 은 TC-022~025 흐름 전체를 돌아 메인(TASK-1·2)·생년월일 제출(TASK-3)·결제 화면(TASK-4·5)이 모두 있어야 서는 흐름 TC 라 이 task 에 둔다.

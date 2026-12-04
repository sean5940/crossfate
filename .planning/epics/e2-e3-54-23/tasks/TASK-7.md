<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-7
deps: [TASK-0m, TASK-24]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-015, REQ-e2-e3-54-23-016, REQ-e2-e3-54-23-017, REQ-e2-e3-54-23-018, REQ-e2-e3-54-23-019, REQ-e2-e3-54-23-020, REQ-e2-e3-54-23-021, REQ-e2-e3-54-23-022, UX-e2-e3-54-23-02]
tested-by: [TC-e2-e3-54-23-018, TC-e2-e3-54-23-022, TC-e2-e3-54-23-023, TC-e2-e3-54-23-025, TC-e2-e3-54-23-026, TC-e2-e3-54-23-027, TC-e2-e3-54-23-028, TC-e2-e3-54-23-029, TC-e2-e3-54-23-030, TC-e2-e3-54-23-031, TC-e2-e3-54-23-032]
decided-by: [ADR-0027]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-7.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-7-3c99d3971845
---

# TASK-7: GA4 이벤트 셋(result_view·result_section_view·trait_feedback)을 trackEvent 한 길에 이름과 허용 매개변수만 더해 보내고 type_changed 를 브라우저 안 견주기로 정하며 반응 저장 성공 뒤에만 trait_feedback 을 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 2.5(이벤트)·2.6(GA4 속성 설정은 운영자 몫)과 6절의 `apps/web/lib/analytics/{events,type-change}.ts`·`ResultViewTracker.tsx`·`TrackOnFirstView.tsx`·`ReactionList.tsx`(저장 성공 콜백), 화면 명세 UX-e2-e3-54-23-01 default 의 보이지 않는 이벤트 줄과 UX-e2-e3-54-23-02 default·error·offline 의 `trait_feedback` 줄(원문 사본 `context/TASK-7.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석을 허용한 방문자의 결과 화면 마운트마다 `result_view`(`type_key`·`type_changed`)가 한 번, 시기 특징 문장이 처음 절반 이상 보일 때 `result_section_view`(`section`=`timing`)가 페이지 보기마다 한 번, 반응 저장·값 바꾸기 성공 뒤 `trait_feedback`(`axis`·`value`)이 한 번 나간다. 지우기·실패·거부·GA4 장애에는 나가지 않고 화면 동작은 같다. 매개변수에 출생 입력과 결과 아이디가 없고 태그는 하나다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics/events.ts`: `AnalyticsEventParamMap` 에 새 셋, `ANALYTICS_EVENT_PARAMS`(새 셋 `['type_key', 'type_changed']`·`['section']`·`['axis', 'value']`, 기존 넷의 허용 키 그대로), `ANALYTICS_PARAM_VALUES`(`type_key` = `TYPE_KEYS`, `type_changed` = `true`·`false`, `section` = `timing`, `axis` = `TRAIT_AXES`, `value` = `yes`·`no`).
  - `apps/web/lib/analytics/type-change.ts`: `resultPathKey`·`typeChangeFlag`(기록 연도 < `kstYear(now)` 이고 유형 키가 다를 때만 `'true'`, 견준 뒤 덮기, 200개 넘으면 오래된 것부터 지우기, 저장소 실패에 throw 하지 않음)·`localStorageTypeSeenStore`.
  - `apps/web/components/analytics/ResultViewTracker.tsx`: 마운트마다 한 번, 동의가 `granted` 가 된 뒤에만 저장소를 읽고 쓰며 `trackEvent('result_view', …)`. `denied`·미선택이면 저장소를 건드리지 않는다.
  - `apps/web/components/analytics/TrackOnFirstView.tsx`: `IntersectionObserver` `threshold` 0.5 로 처음 보일 때 한 번, 인스턴스마다 한 번, 관찰자가 없으면 보내지 않음.
  - `apps/web/components/reactions/ReactionList.tsx`: 응답 `status: 'saved'` 를 받아 표시를 먼저 바꾼 뒤 `trackEvent('trait_feedback', { axis: item.axis, value })` 한 번. `cleared`·서버 오류·오프라인에는 보내지 않는다. 성격 특징 항목의 `axis` 는 `traitAxisOfSource`(TASK-17).
  - gtag 스크립트를 더하지 않는다(루트 레이아웃 `AnalyticsLoader` 하나).
- 명시적 제외 (non-goals): 동의 배너·`ConsentProvider`·`AnalyticsLoader`·`trackEvent` 의 동의·실패 삼키기 동작(epic-20261102 그대로), `checkout_view`·`purchase_button_click` 의 자리와 매개변수(바꾸지 않는다), 결과 아이디나 그 해시를 매개변수로 보내기(ADR-0027 4절 D 거절안), 처리방침 글(상류 확인 요청, INDEX N절), GA4 속성 설정(운영자, TASK-8 체크리스트), 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): epic-20261102 이벤트 넷의 이름·매개변수·세는 시점과 그 인수 시험, 측정 ID 가 없는 빌드에서 GA4 요청·전역 값 0, 반응 저장 표시가 GA4 와 상관없이 바뀌는 것.

## 3. 의존성

- 선행 task: TASK-0m, TASK-24(dropped 된 TASK-6·21 을 대신한다. TC-018·028·029 가 `followLuckDeepEntryForTest` 와 진입을, TC-026·028·029·030 이 TASK-17(dropped 된 TASK-5 를 대신한다)의 시기 항목과 `traitAxisOfSource` 를 쓴다. `ReactionList.tsx` 를 TASK-17·24 가 먼저 고친다). TC-018·030 을 새 판으로 쓴 TASK-20 은 done 이고, TC-028·029 의 진입 따라가기 문맥을 새 판으로 맞추는 TASK-23 은 TASK-24 의 선행이다.
- 외부 자원·결정: 처리방침 GA4 처리 항목 글이 새 이벤트를 담지 않는 문제는 ADR-0027 N절 상류 확인 요청 첫째의 답을 기다린다. 이 task 는 코드만 바꾸고 처리방침을 고치지 않는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-022(마운트마다 `result_view` 1건, 다시 렌더 그대로, 새 마운트 2건, 경로 없음)·023(`typeChangeFlag` 일곱 경우, 200개 상한, `resultPathKey` 셋, 동의 `denied` 0건·저장소 0번, 고르기 전 → 허용 뒤 1건)·025(문턱 0.5, 0.3 에서 0건·0.6 에서 1건·다시 들어와도 1건, 새 마운트 2건, 관찰자 없으면 0건)의 테스트가 모두 통과한다.
- [ ] V2 [widget]: 같은 실행에서 TC-e2-e3-54-23-026(저장 `{ axis: 'E2', value: 'yes' }`, 다른 소축 `no`, 값 바꾸기, 지우기·저장소 오류·오프라인 0건, `aria-pressed="true"` 가 이벤트보다 앞)·018(국내 판매·국내 밖 판매 두 갈래에서 진입 `href` 가 판매 자리 앵커 주소와 같고, 결제 구획으로 가는 결과마다 따라간 뒤 `checkout_view` 정확히 1건 `{ product: 'luck-deep' }`, 그 밖 새 이벤트 이름 0)·028(이벤트 다섯 모두 있고 매개변수에 출생 입력·결과 아이디 0)·029(GA4 를 막아도 결과·저장됨·진입 동작, 오류 0)의 테스트가 모두 통과한다. TC-018 이 출력하는 「따라가지 않은 렌더의 `checkout_view` 수」 를 PR 본문에 옮긴다(0 이 아니면 ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거, INDEX N절).
- [ ] V3 [widget]: 같은 실행에서 `baseline: green` TC-e2-e3-54-23-027·030·031·032(구매 버튼 `purchase_button_click` 1건, GA4 스크립트 불러오기 실패에도 결과 화면 요소 동작·오류 0, 태그 1개, 두 이벤트 각 1건이 epic-20261102 정의와 같음)의 테스트가 여전히 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "googletagmanager|gtag\(" apps/web --glob '!**/__tests__/**' --glob '!**/test-support/**'` 의 결과가 `apps/web/components/analytics/AnalyticsLoader.tsx` 와 `apps/web/lib/analytics/client.ts` 밖에서 0줄이다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않고, `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- `type_changed` 는 같은 브라우저가 해 경계 앞뒤에 연 링크만 잡는다. 다른 브라우저의 같은 링크는 배포 전제 시험(TC-033)과 TASK-8 체크리스트의 해 경계 확인이 덮는다(ADR-0027 3절 Negative).
- 2026-11-07 S4a 재계획에서 2·3절의 TASK-5 언급을 그것을 대신하는 TASK-17 로 바꿨다. deps·V 는 바꾸지 않았다.
- 2026-11-10 S4a 재계획에서 고쳤다. 선행 TASK-6 을 그것을 대신하는 TASK-21 로 바꿨다(dropped task 는 선행 완료로 세지 않는다). 테스트 계획 새 판(Q-e2-e3-54-23-04·05·06·07 답)에서 TC-018·028·029 가 판매 자리 기준 관측으로 바뀌고 TC-030 이 device_manual 에서 `baseline: green` widget TC 로 바뀌어 V2 의 TC-018 설명, V3 의 TC-030, V5(서명 준비를 지우고 회귀 확인만 남김)를 고쳤다. 원문은 `context/TASK-7.md` 3절 새 판과 `context/TASK-20.md` 이다. `tested-by` 와 2절 범위는 그대로다.
- 2026-11-10 S4a 다섯 번째 재계획에서 고쳤다. 선행 TASK-21 을 그것을 대신하는 TASK-24 로 바꿨다(TASK-21 은 Q-e2-e3-54-23-08·09 로 막혀 dropped 다). 테스트 계획 새 판에서 TC-028·029 는 `followLuckDeepEntryForTest` 를 결과를 만든 브라우저 문맥에서 부른다는 줄만 더해졌고 관측 결과는 그대로다(원문은 `context/TASK-7.md` 3절 새 판, 시험은 TASK-23 이 맞춘다). TC-018 은 글자가 그대로다. `tested-by`·2절 범위·V 는 바꾸지 않았다.
- `ANALYTICS_EVENT_PARAMS` 의 값 타입을 넓힌 뒤에도 기존 넷의 허용 키 단언(epic-20261102 인수 시험)이 그대로 서야 한다(테스트 계획 5절).

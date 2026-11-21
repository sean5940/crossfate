<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261116-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261116-i3-002, REQ-epic-20261116-i3-005, REQ-epic-20261116-i3-006, UX-epic-20261116-i3-02, UX-epic-20261116-i3-03]
tested-by: [TC-epic-20261116-i3-004, TC-epic-20261116-i3-007, TC-epic-20261116-i3-008]
decided-by: [ADR-0049, UXDR-0041]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: `calc_start` 를 입력 화면에서 보내고, 반응 저장의 항목 키를 `reactionKeysOfResult` 한 곳에서 내며, 유형 페이지 화면 Key 를 `typePageUxKey` 한 함수가 내게 한다

## 1. 목적

세 가지 작고 서로 기대지 않는 일을 한 task 로 묶는다(ADR-0049 2.2·2.3·2.4). (가) 출생 정보 입력 화면이 열리면 동의한 방문자에게만 `calc_start` 를 한 번 보낸다. (나) 반응 저장 API 와 결과 화면이 항목 키를 언어와 상관없는 한 곳에서 낸다. (다) 유형 페이지 화면 Key 를 한 함수가 내게 한다. 화면 모양·문구·입력란은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i3-006(AC-006)·REQ-epic-20261116-i3-005(AC-005)·REQ-epic-20261116-i3-002 의 Key 한 함수 부분(AC-002). UX-epic-20261116-i3-03(입력 화면 표지 `calc_start_mark`)·UX-epic-20261116-i3-02(결과 화면 반응 항목).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석 쿠키에 동의한 방문자가 출생 정보 입력 화면을 열면 GA4 `calc_start` 가 한 번 나가고 그 밖에는 나가지 않는다. 결과 화면이 고른 반응 항목 키는 언어와 상관없이 저장된다. 보이는 모양은 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름과 시그니처는 `context/TASK-1.md` 2절이다.
  - (가) `apps/web/lib/analytics/events.ts`(TASK-0a 가 칸을 이미 더했다. 보내는 쪽만), 새 클라이언트 컴포넌트 `CalcStartTracker`(`apps/web/components/analytics/` 아래, `TrackOnMount.tsx` 옆. 위치는 TASK-0a 확인 3 의 답을 따른다), 출생 정보 입력 화면 본문(`apps/web/app/[locale]/birth/page.tsx` 와 그것이 그리는 `apps/web/components/BirthForm.tsx` 주변)에 `<CalcStartTracker />` 하나. 입력란·배치·문구·오류 표시는 바꾸지 않는다.
  - (나) `apps/web/server/result-view/reaction-keys.ts`(TASK-0a 스텁을 실제로), `apps/web/server/reactions/handle-reaction.ts`(항목 확인), `apps/web/server/result-view/timing-item.ts`·`assemble.ts`(호출처 교체, 확인 2 의 호출처 전부).
  - (다) `apps/web/server/type-pages/ux-key.ts`(`typePageUxKey` 실제), 유형 페이지(`apps/web/app/[locale]/type/`·`apps/web/components/type-pages/`)의 `data-ux-key` 가 이 함수 출력만 쓰게 교체(문자열 리터럴 Key 를 `ux-key.ts` 밖에 두지 않는다).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `reaction keys are language independent`(604명 표본 전수, ko·en·켜지지 않은 언어 코드 읽기에서 `reactionItemsForLocale` 키 집합이 `reactionKeysOfResult` 의 시기 항목 키를 뺀 집합과 같음. 함수 인자 수 2 이하), `calc_start params are empty`(TASK-0a 가 이미 두었으면 유지), `type page ux keys match registry`(`TYPE_PAGE_UX_ELEMENTS` 마다 `typePageUxKey` 출력이 앞 에픽 두 레지스트리 파일의 UXKEY 값 안에 있고 레지스트리 값이 목록에 모두 있음), `CalcStartTracker` 컴포넌트 단위 시험(동의·거부·고르기 전→허용·StrictMode).
- 명시적 제외 (non-goals): `selectReactionItemsFor` 의 규칙(바꾸지 않는다), 유형 페이지 문장·`TYPE_PAGE_FIXES`(TASK-2·3), 반응 API 요청·응답 꼴과 저장소, 동의 장치(`consent-client.ts`)와 `trackEvent` 의 줄 세우기, 유형 페이지에서 `calc_start` 를 직접 보내는 일, 입력란 첫 상호작용 시점 전송, 인수 테스트와 앞 에픽 인수 시험, `apps/web/test-support/`(TASK-0a).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 출생 정보 입력 화면의 DOM·문구·Key·제출 흐름(epic-20261104 계열 시험), 결과 화면 반응 항목 개수(3~4)·모양, 반응 저장 응답 코드, `type_page_view`·`result_view`·`trait_feedback` 이벤트, `ANALYTICS_EVENT_PARAMS` 기존 칸, 유형 페이지 `data-ux-key` 값(앞 에픽 레지스트리와 같아야 한다).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 스텁·시험 도움·새 기준 파일과 TASK-0d 의 인수 테스트가 epic root 에 있다).
- 외부 자원·결정: ADR-0049 2.2·2.3·2.4·6절, UXDR-0041, 화면 명세 UX-epic-20261116-i3-03(사본 `context/TASK-1.md`). 새 외부 도구가 없다. 측정 ID 는 환경 값 `GA4_MEASUREMENT_ID` 이고 코드에 적지 않는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 빼는 명령이다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: TC-epic-20261116-i3-008 이 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx`). 동의한 상태에서 입력 화면을 열 때마다 `calc_start` 가 1건(StrictMode 에서도 1건, 입력·오류 뒤 늘지 않음), `denied`·`unset` 에서 0건이고 허용을 나중에 골라도 0건이며 사용자 정의 매개변수가 0개다. `calc_start_mark` 요소가 정확히 1개이고 `hidden` 이며 글자가 없다.
- [ ] V3: TC-epic-20261116-i3-007 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`). 604명 표본 전수에서 세 언어 문맥의 화면 항목 키 집합이 같고 `reactionKeysOfResult` 와 같으며, 화면이 고른 키로 보낸 저장이 세 문맥에서 모두 성공하고 고르지 않은 키는 모두 400 `unknown_item` 이며 저장 행이 늘지 않는다.
- [ ] V4: TC-epic-20261116-i3-004 가 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`). 유형 페이지 64장의 `data-ux-key` 값이 `typePageUxKey` 출력 집합의 부분집합이고 `ux-key.ts` 밖에 유형 페이지 Key 문자열 리터럴이 0개다(`git grep -n "ux.type_intro_pages_32.01\|ux.epic_20261116_i2.02" -- apps/web/app apps/web/components/type-pages apps/web/server/type-pages` 결과가 `apps/web/server/type-pages/ux-key.ts` 안과 `__tests__` 뿐).
- [ ] V5: 바뀌지 않았다. 필수 게이트(비인수) 시험 `reaction keys are language independent`·`calc_start params are empty`·`type page ux keys match registry` 가 `corepack pnpm test apps/web/server/result-view apps/web/lib/analytics apps/web/server/type-pages` 에서 통과한다. `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. 이 에픽 변경 범위 밖(`packages/engines`·`packages/match`·결제 코드)은 `git diff --stat epic/epic-20261116-i3 -- packages/engines packages/match` 출력이 비어 있다. 영향 경로 밖 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'`)의 실패 수가 시작 때(TASK-0a 확인 6 의 red 목록)보다 늘지 않는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`(입력 화면은 모양을 바꾸지 않는다. 표지 요소는 글자·모양이 없다)
- 동의 처리: `getConsent() === 'granted'` 일 때만 `trackEvent('calc_start', {})` 를 마운트 때 한 번 부른다. `TrackOnMount` 와 `trackEvent` 의 줄 세우기를 쓰지 않는다(UXDR-0041·ADR-0049 2.2). ADR-0049 N절 상류 확인 요청 「calc_start 와 나중에 한 동의」 가 열려 있고 (b) 로 답이 바뀌면 이 task 를 다시 계획한다.
- `selectReactionItemsFor` 가 B 에서 스텁이면(확인 2) 규칙을 넣지 않는다. 두 함수 모두 같은 함수를 부르므로 AC-005 는 선다.
- 남은 위험: 입력 화면 서버 컴포넌트 경계가 예상과 다르면 `CalcStartTracker` 를 넣을 자리가 `BirthForm.tsx` 안일 수 있다. DOM 한 겹(보이지 않는 `span`)만 더하고 기존 Key·문구는 바꾸지 않는다. 시험 대역이 늘 0건을 내 거짓 통과하지 않게 TC-008 머리 단언이 GA4 대역 1건을 먼저 본다(작성 task 몫).

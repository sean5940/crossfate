<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: draft
epic-key: epic-20261104-i2-redo
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 작성(TC-001~010)과 시험 실행 환경

## 판정 요약

- 만든 것: widget TC 여섯(001·002·003·004·006·009)을 `test/acceptance/epic-20261104-i2-redo/` 에, integration TC 넷(005·007·008·010)을 `integration_test/acceptance/epic-20261104-i2-redo/` 에 두었다. 두 디렉터리에 `env:` 시험을 셋씩 두었다. 구현 코드(`apps/web/**`)는 고치지 않았다.
- red-first 결과: 16건 가운데 실패 8건(001~006·009·010)은 모두 AssertionError 다. 통과는 `env:` 6건과 baseline green 인 007·008 이다. skip·import 오류는 0이다.
- 테스트 계획과 다르게 간 곳: TC-009 의 저장소 오류 상태 값. 계획은 `submitInviteFormForTest(... store: 'fail')` 가 돌려준 `state` 를 쓰라고 한다. 그 관측 꼴(`FormSubmitObservation`)에는 `state` 칸이 없다. 그래서 그 호출로 저장소 실패(`kind: 'store'`)를 먼저 단언했다. 그다음 같은 저장소 대역(`@/lib/store` 의 `saveMatch` 거부)을 건 채 운영 `createMatch(formData)` 를 불러 받은 `state` 를 쓴다. 지금 `createMatch` 는 저장소 오류를 던지므로 이 갈래는 TASK-1 이 `{ ok: false, state }` 를 돌려줘야 지나간다. 첫 실패 단언은 (나) 거부 판의 알림 수로 두어 이 갈래와 섞이지 않게 했다.
- TC-010 위험: 자식 실행이 `numFailedTests` 0 도 요구한다. cut base 에서 TC-epic-20261104-034 도 red 라 TASK-2 가 골든을 다시 만들어도 그 TC 가 남으면 TC-010 이 red 로 남는다. 자식 실행 시간은 이번 실행에서 10분 안에 끝났다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-009 저장소 오류 상태를 운영 `createMatch` 에서 받는 갈래 | TASK-1 리뷰어 | 계획의 「도움 함수가 돌려준 state」 대신 이 갈래를 받아들일지 본다. 받아들이지 않으면 `FormSubmitObservation` 에 `state` 를 더하는 변경이 필요하다 |
| TC-epic-20261104-034 가 cut base 에서 red | TASK-2 | TC-010 의 `numFailedTests` 0 단언을 막는다. 원인이 이 에픽 밖이면 사람에게 넘긴다 |

## 앞 에픽 기준선

cut base `f1de4ec1`(TASK-0a 머지 PR #967)에서 앞 에픽 인수 시험 경로(TC-010 의 `PRIOR_PATHS` 와 같음)를 한 번 돌렸다.

- 376건 가운데 374건 통과, 2건 실패.
- 실패 1: TC-epic-20261104-034(prior-acceptance). 안의 자식 실행이 3건 실패했다. vitest JSON 메시지가 잘려 세부 시험 이름은 읽지 못했다. 이 TC 혼자 245초쯤 걸렸다.
- 실패 2: TC-seo-geo-aeo-010(초대 화면 HTML 골든 스냅숏 불일치). 테스트 계획 5절이 「PR #473 뒤 red」 로 적은 것과 같다.
- `REQUIRED_TCS` 아홉 가운데 base 에서 red 인 것은 TC-seo-geo-aeo-010 하나다. 나머지 여덟은 통과했다.
- 그래서 지금 TC-010 의 첫 실패 단언은 `{ 'TC-seo-geo-aeo-010': 'failed' }` 다.

## 6. 자가검증 기록

명령: `corepack pnpm exec vitest run test/acceptance/epic-20261104-i2-redo/ integration_test/acceptance/epic-20261104-i2-redo/ --reporter=json`

| TC | 테스트 파일 | 결과 | 결함 종류와 첫 실패 단언 |
|---|---|---|---|
| 001 | `test/acceptance/epic-20261104-i2-redo/tc-001-kakao-button-three-boxes.test.tsx` | red | 기능 없음: 결과 화면의 카카오 Key(`KAKAO_RESULT`) 수가 0(기대 1). 잠긴·연 궁합은 지금 버튼이 있어 지나간다 |
| 002 | `test/acceptance/epic-20261104-i2-redo/tc-002-locked-match-kakao-payload.test.tsx` | red | 기능 없음: `kakaoShareArgs` 견본이 빈 값(스텁) |
| 003 | `test/acceptance/epic-20261104-i2-redo/tc-003-opened-and-result-kakao.test.tsx` | red | 기능 없음: 연 궁합 카카오 누름의 `kakaoCalls` 가 0건(지금 버튼은 `sendScrap` 을 부른다) |
| 004 | `test/acceptance/epic-20261104-i2-redo/tc-004-kakao-unavailable-fallback.test.tsx` | red | 기능 없음: (가) 키 없음 문맥에서 상자 안 `KAKAO_MATCH` 가 1개(기대 0) |
| 005 | `integration_test/acceptance/epic-20261104-i2-redo/tc-005-same-input-dedupe.test.ts` | red | 기능 없음: (1) 차례로 두 번 낸 같은 입력이 created 2, 행 2, 주소 다름 |
| 006 | `test/acceptance/epic-20261104-i2-redo/tc-006-second-submit-no-event.test.tsx` | red | 기능 없음: (나) `created: false` 판에서 `invite_submit` 1건(기대 0) |
| 007 | `integration_test/acceptance/epic-20261104-i2-redo/tc-007-different-input-new-match.test.ts` | green | 회귀 보존: 없음 |
| 008 | `integration_test/acceptance/epic-20261104-i2-redo/tc-008-store-fail-then-retry.test.ts` | green | 회귀 보존: 없음 |
| 009 | `test/acceptance/epic-20261104-i2-redo/tc-009-store-fail-alert-retry.test.tsx` | red | 기능 없음: (나) 거부 판 첫 제출 뒤 `SUBMIT_ERROR` 수 0(기대 1) |
| 010 | `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` | red | 앞 에픽 골든: `REQUIRED_TCS` 가운데 passed 아닌 것 `{ 'TC-seo-geo-aeo-010': 'failed' }` |
| env | `test/acceptance/epic-20261104-i2-redo/env.test.tsx`, `integration_test/acceptance/epic-20261104-i2-redo/env.test.ts` | green | 실행 환경: 없음(각 3건) |

- V1: 위 표대로다. `env:` 6건 통과, skip 0.
- V2: 첫 실패 단언이 TC 마다 다르다.
- V3: diff 는 위 두 디렉터리와 이 문서뿐이다.
- V4: 위 「앞 에픽 기준선」 절.
- V5: 게이트 결과는 PR 본문 확인 기록에 적는다.

## N. Notes

- 모듈 대체 목록은 앞 에픽 `task5-match-share.test.tsx` 와 같다. jsdom 파일은 `@/lib/__tests__/sqliteD1` 도 `jsdom-sqlite` 로 바꾼다.
- 루트 시험 경로에서는 `react-dom/server` 가 풀리지 않는다. 서버 문자열은 `open-to-unlock/support/web-modules` 의 `ReactDOMServer` 로 만든다.
- 「있다」 는 `waitFor` 안 `expect` 로 기다린다. `findBy…` 는 AssertionError 가 아닌 오류를 던져 red-first 판정을 흐린다.
- TC-004 (라) 는 가짜 시계(`shouldAdvanceTime`)로 `KAKAO_SDK_TIMEOUT_MS + 1` 을 넘긴다. 궁합과 결과를 한 문서에 그린 뒤 SDK 스크립트 요소를 센다.
- TC-006 (가) 는 첫 이동을 실제 시계로 기다린 뒤 가짜 시계를 켜 10초를 넘긴다. 서버 처리(시험 D1)가 가짜 시계에 묶이지 않게 하려는 것이다.
- TC-005 의 동시 제출 판은 `Promise.all` 로 같은 Node 프로세스 안에서 두 호출을 겹친다. 실제 Worker 두 개의 경합과는 다르다.
- TC-005 동시 판은 `created` 합을 보지 않는다. 도움 함수가 `created` 를 제출 전후 표 행 수 차이로 세서 두 호출이 겹치면 서버가 맞게 걸러도 합이 2 가 될 수 있다. 그 초대의 행 수 1 과 두 주소가 같은지로 판정한다(계획 「같은 결과」 중 `created` 합만 뺀 것).
- TC-004 는 다섯 문맥을 한 시험 안에서 차례로 돈다. 구현이 SDK 적재 결과를 모듈 수준에 영구히 붙들면 앞 문맥의 실패가 (마) 로 번진다. 문맥 사이에 공유 대역 `restore()` 가 `window.Kakao` 와 SDK 스크립트 요소를 되돌리므로 적재 상태는 그 문서 상태를 다시 읽어야 한다. TASK-1 이 이 전제를 따르지 못하면 시험을 나눌지 사람과 정한다.
- TC-004 (라) 의 「스크립트 정확히 1개」 는 훅 하나와 두 상자가 한 문서에서 SDK 를 한 번만 붙이는 것을 요구한다(계획 그대로).
- TC-009 (가) 는 운영 `createMatch` 가 저장소 오류 때 `{ ok: false, state }` 를 돌려줘야 지나간다. 그 `state` 가 저장소 오류 갈래인지는 `FormState` 꼴을 구현 전에 알 수 없어 단언하지 않았다.
- 리뷰 반영: TC-006 (가) 의 가짜 시계를 첫 제출 전으로 옮겼다. 제출 중 걸리는 타이머가 가짜 시계에 걸려야 10초 넘기기가 그 타이머를 돌린다. TC-002 denied 판은 관찰 대상이 없으면 실패하고 대조 대역 한 건을 더 본다. TC-001 은 화면마다 서버 문자열을 먼저 만든다.

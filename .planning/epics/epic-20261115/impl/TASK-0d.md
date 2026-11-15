<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: epic-20261115
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261115/brief.md
  - .planning/epics/epic-20261115/tasks/TASK-0d.md
  - .planning/epics/epic-20261115/context/TASK-0d.md
  - .planning/epics/epic-20261115/context/TASK-0a.md
  - .planning/epics/epic-20261115/context/TASK-1.md
  - .planning/epics/epic-20261115/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 아홉·env 시험·시험 골든 둘 (QA, 수리 세션 결정 판)

## 판정 요약

- 만드는 것: 테스트 계획 TC 아홉을 시험 파일 여섯으로 쓰고 env 시험 둘을 둔다. 시험 골든 `axes-keys.json` 과 픽스처 L(`legacy-judgment-results.json`)을 추출 스크립트로 뽑는다. 앱·패키지 코드는 바꾸지 않는다.
- 고친 판정은 0개다. 대조표 16행이 모두 `unverifiable` 이고 `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`·`FIXED_TRAIT_AXES`·`judgment-golden.json` 이 모두 비었다. 그래서 L 의 `rows` 는 빈 배열이다(수리 세션 결정 2026-11-16 00:25 (1)).
- 지금 판정할 것(모두 수리 세션 결정이 정했다. 미결로 세지 않는다):
  - TC-002·003 은 머리 단언 「`verdict` 가 `match`·`mismatch` 인 해당 영역 행이 하나 이상」 에서 assertion 으로 red 다. 실패 메시지에 「근거 보기에 규칙 출처가 없어 대조할 판정이 0개다. 다음 증분」 을 싣는다(결정 (2)). TC-004 는 「L 이 비어 있지 않다」, TC-007 은 「`FIXED_TRAIT_AXES` 가 비어 있지 않다」 에서 red 다(결정 (3)·(4)). task V2 의 「머리 단언은 통과하고 본문에서 실패」 와 V3 의 「L 이 비어 있지 않음」 은 이번에 요구하지 않는다(결정 (1)·(6)).
  - TC-008·009 의 결과 r 은 L 이 비어 `REGRESSION_FIXTURE_INPUTS` 첫 입력(`r01`)으로 지금 코드가 만든 결과를 시험 안 임시 덤프로 넣는다(결정 (5)).
- 테스트 계획과 다르게 간 곳(가정. PR 본문에 적는다):
  - TC-008·009 결제 화면: 계획은 `checkoutFlowScreenElement` 로 그리라고 적었다. 그 진입점은 open-to-unlock 때 결제 화면이라 route 가 지금 그리는 `ux.epic_20261104.04.product_name` 이 없다(시험으로 확인). epic-20261104 TC-043 선례대로 route 본문과 같은 `checkoutPageElement`(epic-20261104 시험 진입점, `checkoutPageContent`)로 그린다. 결제창 대역은 `getPaymentWindowOpener` 를 바꿔 호출 수를 센다.
  - 결과 화면: 계획의 객체 인자 `resultPageElement({ locale, country, salesOpen, store, id })` 대신 지금 시그니처 `resultPageElement(locale, resultId)`(TASK-0a A12)를 쓴다. 판매 열림·만든 브라우저 문맥은 epic-20261104 `support/context`(`useSalesOpenKo`·`useCreatorBrowser`)로 놓는다.
  - TC-004 의 「반응 항목」: `observeFixedJudgmentScreen` 의 `reactionItems` 는 특징 반응 항목 뒤에 시기 항목(축 E2)을 함께 담는다. 계획이 뜻하는 반응 항목은 특징 문장 앞 3~4개라 E2·E3 축 항목을 빼고 센다.
  - TC-002·003 대조 불가 행: 입력이 회귀 기준 픽스처에 없으면 실패한다(계획 「null 이면 기준 덤프에 그 입력이 없다는 뜻이라 실패」). 입력이 있고 그 판정 문장이 바꾸기 전에도 없던 경우(`unverifiableBaseline` null)는 지금 값도 null 이면 같다고 본다. 소축 문장은 영역 평균과 반대 방향이면 안 나와 null 이 정상이라서다(TASK-0a 남은 위험 넷째).
  - 골든 추출 위치: 계획은 base 커밋 `bf5ee444` 에서 뽑으라고 했다. 픽스처 L 을 고르는 `FIXED_SYSTEMS`·`judgment-golden` 은 TASK-0a 가 더한 것이라 그 커밋에 없다. epic root 에서 뽑되 `golden-write.ts` 가 판정 코드 경로(TASK-0a A8 목록)가 `bf5ee444` 와 같을 때만 쓴다. `source_commit` 에는 `bf5ee444` 전체 sha 를 적는다(context/TASK-0d 2절 S4a 주가 허용한 길).
  - jsdom 파일의 옛 결과 넣기: `apps/web/test-support/legacy-results.ts` 는 모듈 머리에서 `fileURLToPath(new URL("../../..", import.meta.url))` 를 불러 jsdom 에서 던진다(`The URL must be of scheme file`). 엔지니어 소유라 고치지 않고 epic-20261104 `jsdom-sqlite.ts` 선례처럼 jsdom 전용 대체 모듈(`test/acceptance/epic-20261115/support/jsdom-legacy-results.ts`)을 둔다. 경로 상수가 원본과 같은지는 node env 시험이 지킨다.
- 남은 위험:
  - TC-001~004·007 본문은 이번에 한 번도 돌지 않았다(머리에서 멈춘다). 다음 증분에서 대조표·골든이 차면 본문 단언에서 처음 돈다. 본문이 쓰는 도움 함수 시그니처는 지금 판으로 맞췄다.
  - TC-005 의 항목 키 단언은 판정 골든·L 입력이 0개라 이번에는 대상이 없다(계획이 정한 입력 집합 그대로다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 시험 파일 배치는 task 2절·context/TASK-0d 3절 표 그대로다. TC-ID 를 테스트 이름 앞머리에 둔다.
- A2: 파일 머리 공통 단언은 표대로다. TC-002·003·006 은 대조표 상수 일치와 기둥 행 하나, TC-004 는 거기에 `fixedJudgmentUxKey` 셋과 L 꼴, TC-007~009 는 GA4 대역 1건. TC-001·005 는 없다. `beforeEach` 에 두되 TC 머리 단언은 시험 몸체 첫머리에 둔다.
- A3: 워크스페이스 패키지 값은 루트 `node_modules` 에 `@crossfate/*` 가 없어 소스 경로(`packages/*/src/index`)로 읽는다(선례 `e2-e3-54-23/support/axes-access.ts`). `react-dom/server` 도 루트에서 안 풀려 `open-to-unlock/support/web-modules` 로 읽는다.
- A4: 시험 D1 은 `fixtureDb()`(`numberedD1` 로 감싼 `sqliteD1`)다. 결과 페이지가 `@/lib/db` 대체로 같은 DB 를 읽게 하려는 것이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261115/pillars.test.ts` | 신규 | TC-001 |
| `test/acceptance/epic-20261115/judgments.test.ts` | 신규 | TC-002·003 |
| `integration_test/acceptance/epic-20261115/result-screen.test.ts` | 신규 | TC-004 |
| `integration_test/acceptance/epic-20261115/structure.test.ts` | 신규 | TC-005 |
| `test/acceptance/epic-20261115/regression.test.ts` | 신규 | TC-006 |
| `test/acceptance/epic-20261115/events.test.tsx` | 신규 | TC-007·008·009 |
| `integration_test/acceptance/epic-20261115/env.test.ts` | 신규 | env(node) |
| `test/acceptance/epic-20261115/env.test.tsx` | 신규 | env(jsdom) |
| `integration_test/acceptance/epic-20261115/support/heads.ts` | 신규 | 공통 상수·머리 단언·결과 r 넣기 |
| `test/acceptance/epic-20261115/support/jsdom-legacy-results.ts` | 신규 | jsdom 용 옛 결과 넣기 대체 |
| `test/acceptance/epic-20261115/__golden__/golden-write.ts` | 신규 | 골든 쓰기(판정 코드 불변 확인) |
| `test/acceptance/epic-20261115/__golden__/vitest.extract.config.ts` | 신규 | 추출 전용 설정 |
| `test/acceptance/epic-20261115/__golden__/axes-keys.qextract.ts` | 신규 | `axes-keys.json` 추출 |
| `test/acceptance/epic-20261115/__golden__/legacy-judgment-results.qextract.ts` | 신규 | L 추출 |
| `test/acceptance/epic-20261115/__golden__/axes-keys.json` | 신규(생성) | 소축 19·유형 32 |
| `test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json` | 신규(생성) | `rows: []` |

**손대지 말 것**: `apps/**`·`packages/**`(엔지니어 소유), `judgment-regression-base.json`, 앞 에픽 인수 시험.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 인수 시험·골든·env 시험 | 2절 전부 | `corepack pnpm test test/acceptance/epic-20261115 integration_test/acceptance/epic-20261115` 의 JSON 리포트, 게이트 래퍼 전체 |

작은 변경 예외는 아니다(파일 16개). 시험 파일만 쓰는 QA task 라 batch 하나로 이 세션이 직접 썼다.

## 4. 검증 매핑

| Task 검증 | 시나리오 |
|---|---|
| V1 | JSON 리포트: 15건 중 실패 5건(TC-001·002·003·004·007) 모두 `AssertionError`, 통과 10건(TC-005·006·008·009 와 env 6건), skip·todo 0 |
| V2 | TC 별 첫 실패 단언 한 줄을 PR 본문에 적는다(결정 (6)으로 머리 단언 실패 허용) |
| V3 | 행 조건은 L 추출 스크립트와 `assertLegacyHead` 가 건다. `axes-keys.json` 이 19·32 개이고 `source_commit` 이 `bf5ee444` 로 시작한다 |
| V4 | `git diff --stat origin/epic/epic-20261115 -- apps packages` 가 빔 |
| V5 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261115` |

## 5. 리스크·트레이드오프

- jsdom 대체 모듈은 원본 `seedLegacyResults` 의 SQL 을 옮겨 적었다. 원본이 넣는 칸을 바꾸면 jsdom 쪽은 따라가지 않는다. 경로 상수만 env 시험이 지킨다.
- TC-008·009 는 계획과 다른 결제 화면 진입점을 쓴다. 판정 기준(이벤트 이름·매개변수·순서)은 계획 그대로다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족: `corepack pnpm test test/acceptance/epic-20261115 integration_test/acceptance/epic-20261115 --reporter=json` 에서 `numTotalTests 15`·`numFailedTests 5`·`numPassedTests 10`·`numPendingTests 0`·`numTodoTests 0`. 실패 5건의 `failureMessages` 가 모두 `AssertionError` 로 시작(Grep). V3 충족: `axes-keys.json` 의 `SUB_AXIS_IDS` 19·`TYPE_KEYS` 32(추출 스크립트가 단언)·`source_commit` `bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac`. L 은 `rows: []`(결정 (1)). 추출 전 `git diff --stat bf5ee444 HEAD -- <판정 코드 경로>` 출력이 빔. V4 충족: 바꾼 파일은 두 에픽 시험 디렉터리 아래뿐. V5: `GATE_VERIFY_RESULT=green checks=5`(커밋 전 작업트리, 커밋 뒤 다시 돈 값은 PR 본문) | skip: 시험 파일만 더했고 앱·패키지 심볼을 바꾸지 않음 | `axes-keys.json` 의 `A1` 을 `A1x` 로 임시로 바꾸면 TC-005 가 red(`SUB_AXIS_IDS 바뀐 id: 더함 A1 빠짐 A1x`), 되돌리고 추출을 다시 돌려 green. 결제 화면을 `checkoutFlowScreenElement` 로 그렸을 때 TC-008 이 `product_name` 없음으로 red, `@/app/actions` 를 빈 함수로 대체했을 때 TC-009 가 결제창 열기 0회로 red 였고 각각 고쳐 green | 테스트: `test/acceptance/epic-20261115/pillars.test.ts`·`test/acceptance/epic-20261115/judgments.test.ts`·`integration_test/acceptance/epic-20261115/result-screen.test.ts`·`integration_test/acceptance/epic-20261115/structure.test.ts`·`test/acceptance/epic-20261115/regression.test.ts`·`test/acceptance/epic-20261115/events.test.tsx`·`integration_test/acceptance/epic-20261115/env.test.ts`·`test/acceptance/epic-20261115/env.test.tsx` ← V1·V2 — TC 9개(테스트 9개)와 env 6개<br>TC 별 테스트 수: 001·002·003·004·005·006·007·008·009 각 1<br>첫 실패 단언: TC-001 「머리 (가) 입춘 짝과 다른 절 짝이 모두 있는 1950~2010 해 수」(0, 기대 10 이상) / TC-002 「머리: verdict 가 match·mismatch 인 성격 행 수」(0) / TC-003 「머리: verdict 가 match·mismatch 인 재물·사업 행 수」(0) / TC-004 「머리: L 이 비어 있지 않다」(0) / TC-007 「머리: FIXED_TRAIT_AXES 가 비어 있지 않다」(0)<br>주석 문체: 직역·의인화·자리 0건 |

| 리뷰 반영 | 독립 리뷰(차단 0) 권고를 이 PR 에서 고쳤다. (1) TC-005 항목 키 입력에 회귀 픽스처 10개·표본 앞 20명을 더하고 본 키가 0개면 실패(이번 실행 120개). (2) TC-006 전제에 회귀 기준 `baseCommit` 이 `bf5ee444` 로 시작하고 `referenceTime` 이 R0 인지 단언. 문장만 고친 행 비교가 두 스냅숏 구획 키 합집합을 돈다. (3) TC-002·003 대조 불가 행마다 바꾸기 전 값이 있는 입력이 하나 이상이어야 한다(null 끼리 같아 거짓 통과하는 길 막음). `match`·`mismatch` 행 값의 `sentencesForValue` 가 빈 목록이면 실패. (4) TC-004 관측기가 던지면 어긋난 곳으로 모은다. (5) TC-001 은 짝 없는 jie 케이스를 실패로 센다. (6) TC-009 는 동의 칸이 체크 안 됐을 때만 누르고 체크됨을 단언. (7) L 추출 스크립트 머리에 TASK-1·2 뒤 다시 뽑을 때 가드가 던지는 사정과 두 길을 적었다. 재실행: 15건 중 실패 5(모두 `AssertionError`)·통과 10·건너뜀 0 | skip: 시험 파일만 고침 | 해당 없음(단언 추가. 반증은 batch 1 줄) | 테스트: `test/acceptance/epic-20261115/pillars.test.ts`·`test/acceptance/epic-20261115/judgments.test.ts`·`integration_test/acceptance/epic-20261115/result-screen.test.ts`·`integration_test/acceptance/epic-20261115/structure.test.ts`·`test/acceptance/epic-20261115/regression.test.ts`·`test/acceptance/epic-20261115/events.test.tsx` ← V1 — 테스트 수 그대로(단언만 더함) |

리뷰 권고 가운데 고치지 않은 것: env 시험이 디렉터리 존재만 보는 점, jsdom 대체 모듈의 SQL 을 원본과 행 단위로 견주는 시험, TC-007 누출 검사의 부분 문자열 비교. 셋 다 계획 문장 범위 밖의 보강이라 다음 증분 후보로 둔다.

## N. Notes

- 골든 추출 명령: epic root 작업트리 루트에서 `corepack pnpm exec vitest run --config test/acceptance/epic-20261115/__golden__/vitest.extract.config.ts`. 두 파일을 함께 쓴다. 일반 `vitest run` 에는 `*.qextract.ts` 가 잡히지 않는다.
- TC-006 실행 출력: 기둥이 다른 입력 0개, 견준 궁합 짝 4개, 문장만 고친 행 0개.
- TC-008 실행 출력: 결과 r 출처 `regression-first`, 이벤트 이름 `result_view,checkout_view`.

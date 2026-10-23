<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-0d-42e7d1e46337
---

# TASK-0d: 인수 테스트가 함께 쓸 픽스처·모듈 대체·실행 환경 확인을 QA 경로 안에 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경. 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 마다 같은 픽스처·금지 목록·모듈 대체·두 세션·호출 격리를 다시 만들지 않고 가져다 쓴다. jsdom·node 두 환경, `server-only` 대체, `now-source`·`release`·`person-source`·`next/headers` 모듈 대체, 이관 0006 까지 적용된 `sqliteD1()`, 임시 디렉터리 파일 저장소가 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/fortune-calendar/support/` 와 `test/acceptance/fortune-calendar/support/`(파일 이름에 `.test.` 가 없는 지원 모듈):
    - 짝 픽스처 `PAIR_X`(`m-fc-x`·`m-fc-y`·`r-x`)와 `FIXTURE_PAIRS` 열일곱(테스트 계획 1절 식 그대로, 궁합 id `m-fc-p01`~`m-fc-p16`), 그룹 픽스처 결과 넷(`r-a`~`r-d`, 생년월일·일간·축 값 표)과 `WORK_AXES` 를 읽어 `SubAxisValues` 를 만드는 도우미, 그룹 id 네 개(G·G1·G2·G3)와 동료 번호 seed, 그룹 만든 시각 기본값.
    - 구매 seed 만들기(결제 확인 전·결제 확인·열기 전·연 구매·환불됨, 세 상품의 `periodKey`·`viewerResultId`, 그룹 상세 기본값 `2027`·2027-03-01 10:00:00 KST). 같은 상품·대상·기간(·멤버)에 환불 안 된 행을 한 seed 에 둘 넣으려 하면 도우미가 먼저 거절한다(테스트 계획 1절 구매 픽스처, Q-fortune-calendar-55 답).
    - 같은 구매 단언을 메모리 구현, `sqliteD1()`(0006 까지 적용) 위 `createD1PurchaseStore`, `createFilePurchaseStore(임시 디렉터리)` 세 구현으로 돌리는 도우미(TC-fortune-calendar-008·017, 테스트 계획 4절 시험 DB). 기존 `confirmPayment` 가 부르는 결제 대행사 승인 호출을 세는 대역(TASK-0a 대응표가 적은 대체 자리, 테스트 계획 N절 4).
    - 본문 금지 목록 만들기(이번 주·올해·그룹 상세 조각 규칙과 무료 문장 부분 문자열 빼기, 상품마다 조각 하나 이상 확인)와 응답 원문·HTML 텍스트 양쪽 검색.
    - 본문 읽기 감시(`loadPeriodDeepBody`·`loadGroupDeepBody`·`groupDeepMembers`·`getKeptDeepPanels` 를 `vi.spyOn` 으로 감싸 수와 인자를 센다)와 호출 격리 도우미(경우·세션·경로마다 메모리 구매·그룹·열람 기록 저장소를 새로 seed 하고 감시 수를 되돌린다).
    - 모듈 대체 도우미: `now-source`(테스트가 정한 `Date`), `release`(세 단계 열기·닫기), `person-source`(픽스처 `PersonSource`, 지운 결과에 null), `next/headers`(Cookie 헤더와 일반 브라우저 User-Agent), `getPurchaseStore`·`getGroupStore`·`getWeeklyViewStore`·`getResultCreator`·`getPaymentRequester` 를 메모리 구현이나 스텁으로. `getOwnershipReader` 는 대체하지 않는다.
    - 세션 P·세션 O(open-to-unlock 테스트 계획 1절과 같은 출처), 소유 쿠키 헤더는 `apps/web/server/groups/__tests__/fixtures.ts` 의 `ownershipCookieHeader` 를 쓴다.
    - 호출을 세는 `PaymentRequester` 스텁, 환불 취소 포트 대역, 전역 `fetch` 감시(integration 은 막고 센다, widget 은 지연·reject·상태 코드를 만든다), `create`·`remove` 호출을 세고 새 결과 id 와 그 쿠키를 내는 `ResultCreator` 대역.
    - 페이지 렌더 도우미(`{ params: Promise.resolve(...), searchParams: Promise.resolve(...) }` 로 기본 export 를 부르고 `react-dom/server` 로 HTML 을 만든다)와 `[data-ux-key="..."]` 문서 순서 읽기, `deep_area`·`tips_area` 를 제목 문자열로 가르기.
    - 날짜 기대값 표(테스트 계획 1절 표와 그 아래 줄)를 상수로.
  - open-to-unlock 인수 시험 `integration_test/acceptance/open-to-unlock/consent-record.test.ts`(TC-open-to-unlock-058, AC-open-to-unlock-040)의 "이관을 모두 적용한 DB" 를 `sqliteD1UpTo(5)` 로 묶는다(ADR-0008 7절·N절, 테스트 계획 5절). 이관 0006 의 두 칸이 비교에 더해져 red 가 된 것을 되돌리는 고침이고 시험 이름·TC-ID·단언의 뜻(문구 판 칸을 더하지 않음)은 바꾸지 않는다. ADR-0008 7절은 TASK-0a 의 같은 PR 을 적었지만 QA 경로라 이 task 가 맡는다(TASK-0a N절).
  - 환경 확인 테스트 `integration_test/acceptance/fortune-calendar/env.test.ts`(node)와 `test/acceptance/fortune-calendar/env.test.tsx`(jsdom). 테스트 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절), `package.json` 의존성, `apps/web/**`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크가 인수 테스트 경로를 돌리지 않는 것, open-to-unlock 의 `test/acceptance/open-to-unlock/support/`·`integration_test/acceptance/open-to-unlock/support/` 지원 모듈(가져다 쓰되 고치지 않는다).

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 스텁 타입 `FortunePair`·`PersonSource`·`PurchaseRecord`·`GroupStore`·`WeeklyViewStore`·`PaymentRequester`·`ResultCreator` 와 `fixtures.ts`, 이관 0006 을 쓴다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 소스 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담고 있어 nextjs 와 맞지 않을 수 있다(open-to-unlock INDEX N절 6과 같다). 이 task 는 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `vi.mock('server-only', () => ({}))` 뒤 `person-source`·`now-source`·`deep-content`·`ownership`·`result-creator`·`payment-requester` 를 import 할 수 있다, (b) `now-source` 대체 뒤 그 모듈을 import 한 쪽에서 `getNow()` 가 테스트가 정한 시각을 낸다, (c) `release` 대체 뒤 그 모듈을 import 한 쪽에서 `isPhaseReleased('week')`·`('year')`·`('group')` 이 모두 참이다, (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="ux.fortune_calendar.01.x" />` 를 렌더하고 찾는다, (e) 기존 `sqliteD1()` 가 이관 0006 까지 적용한 DB 에서 `pragma table_info(weekly_views)`·`(work_groups)`·`(group_deep_kept_peers)` 가 ADR-0008 6절 칸을 내고 `purchases` 에 `period_key`·`viewer_result_id` 가 있고 `sqlite_master` 에 유일 색인 `purchases_period_uq`(`PURCHASES_PERIOD_UNIQUE_INDEX`)가 있다, (f) 임시 디렉터리를 만들고 끝에서 지운다, (g) 세 구매 저장소 도우미가 같은 seed 로 세 구현을 만들고 같은 기간 환불 안 된 행 둘의 seed 를 거절한다.
- [ ] V2 [integration]: 지원 모듈 확인 테스트(`env:` 접두)가 `FIXTURE_PAIRS` 길이 17·궁합 id 서로 다름·2월 29일생 짝 하나, 그룹 픽스처 B·A 축 점수 손계산(75·45·100·91, 종합 78)이 표와 같은 입력에서 나온다는 것(값을 계산하지 않고 입력 표만 확인한다), 날짜 기대값 표의 2026-10-12 JDN 2461326·월요일, 구매 seed 다섯 상태의 칸 값, 금지 목록 만들기가 빈 사전에서 "조각 0개" 를 알려 거짓 통과를 막는다는 것을 단언하고 통과한다.
- [ ] V3 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V4 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 와 `integration_test/acceptance/open-to-unlock/consent-record.test.ts` 밖의 경로를 담지 않는다. 같은 CIC-0002 명령에서 TC-open-to-unlock-058 이 통과하고 open-to-unlock 인수 테스트 통과 수가 TASK-0a 착수 커밋과 같다. 그 파일의 diff 가 비교 DB 를 고르는 줄뿐이라는 것을 PR 본문에 싣는다.

## N. Notes

- nextjs 스택에서는 테스트 실행 환경 파일(`dart_test.yaml`·`flutter_test_config.dart`)에 해당하는 공유 설정을 두지 않는다. 테스트 계획이 환경을 파일 머리 주석·`vi.mock`·모듈 대체로 정했기 때문이다. 대신 그 환경이 이 저장소에서 실제로 서는지와 공통 픽스처를 이 task 가 맡는다.
- 테스트 계획 1절 짝 픽스처의 생년월일 식(1990-01-01 + 41i 일 등)은 KST 날짜 산술로 만들고 `Date` 의 지역 시간 메서드를 쓰지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 값이어야 한다(테스트 계획 4절 시간대).

### blocked 사유 (2026-10-23)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #124 · head 11c51ab · scope: {"git_only": [], "own": [".planning/epics/fortune-calendar/impl/TASK-0d.md"], "partial": false, "paths": 122, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/fortune-calendar/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/[locale]/group/[id]/join/loading.tsx", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/[l… · 검증: sdlc_task_verify (2026-10-23)

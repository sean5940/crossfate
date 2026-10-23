<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: active
epic-key: fortune-calendar
task-id: TASK-0b
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 83개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다

## 판정 요약

- 만드는 것: 스물다섯 batch 로 나눕니다. (1) 스텁이 던져도 assertion 으로 읽히게 하는 `settle` 도우미와 Key·문구 먼저 대조 도우미. (2~4) 골든 두 TC(025·050)의 골든 파일과 그 sha 를 적는 README 한 줄. (5~6) widget TC 7개(jsdom). (7~25) integration TC 74개(node)를 주제별로 묶은 파일. 83개 TC 모두 `it` 이름 앞머리에 TC-ID 를 답니다. 쓰기 범위는 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 와 이 문서 하나입니다.
- 지금 판정할 것:
  - (a) batch 수. 지시문은 "10개 안팎" 을 어림했습니다. 한 batch 를 신규 파일 5개 이하·코드 200줄 안팎으로 자르면 25개가 됩니다. 무거운 TC(008·017·030·051·059·060·085 와 남은 판 일곱)는 한 TC 에 50~150줄이 듭니다. 8개로 합치면 batch 하나가 파일 10개와 600줄을 넘어 독립 리뷰와 롤백이 안 됩니다. 25개로 갑니다. 200줄을 넘기는 batch 는 워커가 파일 경계에서 `Na`·`Nb` 로 쪼갭니다. TC 하나를 두 커밋에 걸치지 않습니다.
  - (b) 게이트 칸 값. task V2 는 `[integration·widget·golden]` 이지만 게이트 다섯 값에 golden 이 없습니다. 골든 TC 두 개는 jsdom 에서 페이지 HTML 을 글자로 견주는 vitest 이므로 `widget` 으로 적습니다. 파일이 `test/acceptance/` 아래 jsdom 이라는 점이 근거입니다.
  - (c) 스텁이 던지는 곳. TASK-0a 의 그룹 페이지 스텁은 `notFound()` 를 던집니다(impl/TASK-0a 배치 23). 페이지·route handler 스텁의 다른 반응은 구현을 읽지 않아 모릅니다. 던진 채 두면 V2 의 "assertion 실패만" 이 깨집니다. 그래서 페이지 렌더·route 호출·저장소 호출을 모두 `settle()` 로 감싸 던짐을 값(`thrown`)으로 받습니다. 단언은 기대값 쪽에서 실패하게 합니다(batch 1). 테스트 계획의 "스텁이 던지면 감싸서 기대값과 다른 값으로 비교" 를 이렇게 구현합니다.
  - (d) 골든 sha. "골든을 남긴 커밋 sha" 는 그 커밋 안에 적을 수 없습니다. 골든 파일 batch(2·3)를 먼저 커밋하고 그 sha 를 다음 batch(4)의 README 한 줄에 적습니다. 스쿼시 머지를 하면 그 sha 는 브랜치 커밋이 되므로 PR 본문에도 같은 값을 적습니다.
- 남은 위험:
  - 골든 두 TC 는 이 worktree 의 단계를 닫은 렌더를 "이 에픽 전 렌더" 로 믿고 골든을 남깁니다. TASK-0a 가 luck-deep·match-deep 생성의 시계 고정을 끝냈다는 전제입니다. 아니면 025 가 시각마다 다른 HTML 을 내 처음부터 red 가 됩니다. 그때는 테스트 계획 N절 7 대로 엔지니어 트랙에 돌립니다.
  - 008·017·030·085 의 파일 구현 경우는 TASK-3 이 파일 저장소의 기간 행을 채우기 전에는 seed 가 서지 않습니다(impl/TASK-0d 미결 사안). seed 실패도 `settle` 로 받아 assertion 으로 red 가 되게 합니다. TASK-3 머지 뒤 이 경우만 처음 빨갛게 보일 수 있습니다.
  - 기존 로캘 목록(050·051·070)과 `ResultCreator` 실제 구현으로 029 를 한 번 더 도는 일은 TASK-0a 대응표가 정하는 값에 달렸습니다. 아래 미결 사안에 올렸습니다.
  - 구현 코드를 읽지 않고 쓰므로 문구·Key 상수가 UXDR·화면 명세와 다르면 구현 task 에서 처음 드러납니다. V4 의 먼저 대조 단언이 그 차이를 메시지 상수 쪽에서 잡습니다.
  - `verify_gate_mapping.py fortune-calendar TASK-0b` 가 `GATE_MAPPING=skipped` 를 냈습니다(「검증 기준」의 V 줄을 못 읽는 형식 밖 판정이고 통과로 세지 않습니다). task V 줄이 `[static]`·`[integration·widget·golden]` 꼴이라서 생긴 것으로 보입니다. 그래서 V1~V5 다섯이 「4. 검증 매핑」에 모두 있고 게이트 칸이 `static`·`widget`·`integration` 뿐인지는 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 기존 로캘 목록 상수의 자리(050 골든 로캘 수와 051·070 의 "한국어가 아닌 지원 언어마다") | TASK-0a PR 대응표 | 대응표에 값이 있으면 그 상수로 로캘을 돕니다. 없으면 batch 3 착수 전에 엔지니어 트랙에 묻습니다. 로캘 수가 정해져야 골든 파일 수와 batch 3 크기가 정해집니다 |
| 파일 구매 저장소와 파일 그룹 저장소의 기간 행·그룹 행 seed 가 스텁에서 서지 않음 | TASK-3 (구매 저장소 채움)과 그룹 저장소 task | 이 task 는 seed 실패를 assertion 실패로 받는 데까지만 합니다. TASK-3 머지 뒤 008·017·030·085 의 파일 구현 경우가 green 이 되는지는 그 task 의 V 가 봅니다 |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0b.md`(승인된 테스트 계획 1절 공통 규칙·2절 TC·3절 NFR·4절 실행 환경·N절)입니다. 시그니처는 `context/TASK-0a.md` 3절이고 Key 와 문구는 `context/TASK-5.md` 입니다. 구현 코드는 읽지 않았습니다. 읽은 것은 TASK-0a 스텁 파일의 존재 목록과 impl/TASK-0a·impl/TASK-0d 와 TASK-0d 지원 모듈 두 개(`render.ts`, jsdom 용 `shared.ts`)입니다.
- A2: TC 마다 `it` 하나이고 이름 앞머리에 `TC-fortune-calendar-NNN` 을 둡니다. 한 TC 를 `it` 여러 개로 나누지 않습니다. 나누면 일부만 green 인 상태가 생겨 "81개 모두 실패" 라는 V2 를 TC 단위로 읽을 수 없습니다. 같은 TC 안의 여러 경우(예: 008 의 세 저장소)는 `it.each` 가 아니라 한 `it` 안의 반복으로 돕니다. 이름은 TC-ID 와 테스트 계획 제목을 줄여 씁니다.
- A3: 스텁이 던지는 곳은 모두 `settle(fn)` 으로 받습니다. `settle` 은 `{ ok: true, value }` 또는 `{ ok: false, thrown }` 을 돌려주고 다시 던지지 않습니다. 페이지 렌더용 `settleRender(name, args)` 는 던지면 `html` 을 빈 문자열로 둡니다. 단언은 항상 기대값 쪽(`expect(keys).toContain(...)`, `expect(status).toBe(200)`)에 걸어서 스텁이 던지든 기본값을 내든 `AssertionError` 로 떨어지게 합니다. 기대 동작 자체가 던짐인 TC(046 월요일 아닌 주, 054, 070 redirect)는 `thrown` 값을 읽어 단언합니다.
- A4: 스텁이 우연히 통과시킬 수 있는 TC 는 긍정 대조군을 맨 앞에 단언합니다. 한 TC 가 `it` 하나라서 단언 전부가 스텁 위에서 통과해야 green 이 됩니다. 위험한 것은 부정 단언만 남는 TC 입니다. 대조군을 앞세우는 TC 는 004·059(task N절 지정)와 011·024·035·051·062·065·080·085 와 045·083·084(테스트 계획이 대조군을 명시)입니다. 대응표 마지막 열에 그 대조군을 적었습니다.
- A5: Key 와 문구 먼저 대조(V4). Key 를 쓰는 TC 파일은 `fcKey(screen, element)` 결과와 `context/TASK-5.md` 의 `uxkey:` 를 뗀 문자열을 쌍으로 상수에 두고 `expectKeysEqualRegistry(pairs)` 를 `it` 맨 앞에서 부릅니다. 메시지 상수(`periodDeepMessagesKo`·`periodCheckoutMessagesKo`·`WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`GROUP_PAGE_MESSAGES_KO`·`KEPT_PANEL_MESSAGES_KO`)는 UXDR-0005~0008 표와 화면 명세 문구를 파일 안에 한국어 상수로 옮겨 두고 `expectMessagesEqual(actual, canonical)` 로 글자 그대로 같은지 먼저 봅니다. V4 의 `rg -n "uxkey:|UXDR-000[5-8]"` 가 읽히도록 Key 쌍 상수 줄과 파일 머리 주석에 `uxkey:<값>` 과 `UXDR-000N` 이 그대로 나옵니다.
- A6: 파일 머리 환경 줄은 widget·golden 이 `// @vitest-environment jsdom` 이고 integration 이 `// @vitest-environment node` 입니다. `TZ` 를 정하지 않습니다. 시각은 오프셋을 붙인 ISO 문자열이고 날짜 산술은 `support/dates.ts` 의 UTC 정수 연산만 씁니다. 서버 모듈 대체는 TASK-0d `module-mocks.ts` 머리 주석의 복사용 `vi.mock` 줄(`@/node_modules/...` 경로)을 파일 머리에 붙입니다. `vi.mock('server-only', ...)` 꼴은 이 저장소에서 풀리지 않습니다(impl/TASK-0d 판정 요약 a).
- A7: 새 화면 컨테이너는 만들지 않습니다(테스트 파일만). 해당 없음.
- A8: 같은 기간에 환불 안 된 행은 한 seed 에 하나만 둡니다. TASK-0d 의 `purchaseSeed`·`assertNoLiveDuplicate` 가 둘째 행을 먼저 던지므로 어긴 seed 는 작성 중에 바로 드러납니다.
- A9: 결제 대행사 승인 호출을 세는 대체 자리는 TASK-0d 가 `fetchPayment`(`@/lib/payment/portoneClient`) 모듈 대체로 골랐습니다(`support/approval.ts`). TC-017 (나)의 `confirmPayment` 두 번 호출은 `PAYMENT_MODE=dev` 가 아니라 `confirmPortonePayment` 를 거치는 설정에서만 승인 호출이 셉니다. 이 설정을 batch 11 파일 머리에서 정합니다. 설정이 서지 않으면 테스트 계획 N절 4 대로 `precheckPeriodPayment`·`confirmPeriodPayment` 의 반환값과 행 칸으로만 판정하고 그 사실을 PR 본문에 적습니다.
- A10: 골든 TC 두 개는 처음부터 green 이어도 됩니다(`baseline: green`, S3 승인본 칸). 골든 파일은 환경변수 `FORTUNE_CALENDAR_WRITE_GOLDEN=1` 일 때만 쓰고 평소에는 읽어서 글자 그대로 견줍니다. 파일이 없으면 assertion 으로 실패합니다(조용히 새로 쓰지 않습니다). 두 TC 의 렌더 시각은 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 으로 고정합니다. `now-source` 모듈 대체는 쓰지 않습니다(이 에픽 전 코드에는 `now-source` 가 없습니다).
- A11: 골든 HTML 은 생성물이라 batch 크기의 200줄과 파일 5개 상한에서 뺍니다. 코드(`*.test.tsx`)만 셉니다. 050 은 로캘마다 궁합·결과 두 파일이므로 로캘 수가 정해지면 batch 3 이 파일 5개를 넘을 수 있고 이를 생성물 예외로 허용합니다.
- A12: 비한국어 로캘 목록(050·051·070)과 결과 지우기 진입점(036·066·071·076·078·085 가 `onResultDeleted` 와 `PersonSource` 대역으로 덮음)과 세션 P 쿠키 이름·값(open-to-unlock 과 같은 출처로 TASK-0d `sessions.ts` 재사용)과 결제 복귀 `GET` 의 열쇠(055·075 는 `periodReturnPath` 와 복귀 주소 인자 렌더로 봄)는 테스트 계획 N절 4 가 TASK-0a 대응표로 넘긴 값입니다. 대응표가 값을 주면 그 값을 씁니다. 없는 값이 필요하면 엔지니어 트랙에 묻습니다. 이 문서가 추측으로 채우지 않습니다.
- A13: V5 의 diff 경로에는 이 문서(`.planning/epics/fortune-calendar/impl/TASK-0b.md`)도 오릅니다. task 문구는 impl 문서를 말하지 않았습니다. impl/TASK-0d 의 A13 과 같은 판단으로 같이 올립니다.
- A14: PR 본문 자료(TC↔파일 대응표 / vitest 요약과 TC 별 결과·실패 사유 표 / V4 의 `rg` 출력 / 골든 sha 두 개)는 batch 25 뒤에 워커가 만듭니다. 커밋 대상 파일이 아닙니다.

## 2. 영향 파일

디렉터리 `integration_test/acceptance/fortune-calendar/` 와 `test/acceptance/fortune-calendar/` 는 TASK-0d 가 이미 만들었습니다. Glob 으로 `test/acceptance/fortune-calendar/` 에 `env.test.tsx` 와 `support/shared.ts` 둘뿐임을 확인했습니다. `integration_test/acceptance/fortune-calendar/` 에는 `support/` 열두 모듈과 `env.test.ts`·`support-*.test.ts` 여덟 개가 있습니다. 표의 `I/` 는 `integration_test/acceptance/fortune-calendar/` 를 줄인 것이고 `W/` 는 `test/acceptance/fortune-calendar/` 를 줄인 것입니다. 신규 파일 이름은 이 문서가 확정하며 아직 없습니다. 출처는 qmd codebase 인덱스가 worktree 경로를 결과로 내지 않아 Glob·Read 로 찾은 `read` 입니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `I/support/observe.ts` | 신규 | `settle`·`settleRender`: 스텁이 던져도 값으로 받는 도우미(A3) | read |
| `I/support/key-check.ts` | 신규 | `expectKeysEqualRegistry`·`expectMessagesEqual`: V4 먼저 대조 | read |
| `I/support-observe-keys.test.ts` | 신규 | `env:` 도우미 확인(던짐을 값으로 받음 / 쌍이 다르면 던짐) | read |
| `W/support/shared.ts` | 수정 | 두 도우미를 jsdom 에서도 다시 내보내는 한 줄 | read |
| `W/golden-closed-phase.test.tsx` · `W/__golden__/*.html` | 신규 | TC-025 와 그 골든 | read |
| `W/golden-non-korean.test.tsx` · `W/__golden__/*.html` | 신규 | TC-050 과 로캘별 골든 | read |
| `W/__golden__/README.md` | 신규 | 골든을 남긴 커밋 sha 한 줄 | read |
| `W/checkout-screens.test.tsx` · `W/period-open-area.test.tsx` · `W/group-create-area.test.tsx` | 신규 | TC-006·018·028 | read |
| `W/group-action-failure.test.tsx` · `W/group-action-busy.test.tsx` · `W/group-confirm-dialog.test.tsx` · `W/group-confirm-last-member.test.tsx` | 신규 | TC-039·040·073·087 | read |
| `I/week-boundary.test.ts` · `I/week-basis.test.ts` · `I/year-boundary.test.ts` · `I/next-change-notice.test.ts` | 신규 | TC-001·002·020·048·056 | read |
| `I/week-free-line.test.ts` · `I/week-buy-state.test.ts` · `I/week-open-sessions.test.ts` · `I/week-purchase-scope.test.ts` · `I/home-screen-notice.test.ts` | 신규 | TC-003·007·009·011·049 | read |
| `I/lotto-lines.test.ts` · `I/lotto-stable.test.ts` · `I/date-course.test.ts` · `I/week-content-stable.test.ts` · `I/weekly-line-repeat.test.ts` | 신규 | TC-012·013·014·015·082 | read |
| `I/week-leak-guard.test.ts` · `I/week-past-weeks.test.ts` · `I/week-start-purchase.test.ts` | 신규 | TC-004·010·005 | read |
| `I/week-restart-stores.test.ts` · `I/week-pre-open-refund.test.ts` · `I/week-duplicate-start.test.ts` | 신규 | TC-008·016·017 | read |
| `I/year-fortune-line.test.ts` · `I/year-start-purchase.test.ts` · `I/year-past-years.test.ts` · `I/luck-deep-kept.test.ts` · `I/year-pre-open-refund.test.ts` | 신규 | TC-021·022·023·024·026 | read |
| `I/period-return-notice.test.ts` · `I/year-match-line.test.ts` · `I/non-korean-hidden.test.ts` · `I/lotto-copy-ban.test.ts` | 신규 | TC-055·057·051·083 | read |
| `I/group-create.test.ts` · `I/group-join.test.ts` · `I/group-solo-invite.test.ts` · `I/group-device-notice.test.ts` · `I/group-privacy-address.test.ts` | 신규 | TC-027·029·037·074·043 | read |
| `I/group-full-members.test.ts` · `I/group-request-idempotent.test.ts` · `I/group-store-failure.test.ts` | 신규 | TC-030·041·038 | read |
| `I/group-peer-cards.test.ts` · `I/work-axis-scores.test.ts` · `I/group-simple-year-line.test.ts` · `I/group-deep-year-axes.test.ts` | 신규 | TC-031·032·058·081 | read |
| `I/group-deep-viewer-scope.test.ts` · `I/group-deep-leak-guard.test.ts` · `I/group-deep-year-tips.test.ts` · `I/group-non-member-view.test.ts` | 신규 | TC-033·059·060·062 | read |
| `I/group-leave.test.ts` · `I/group-delete.test.ts` · `I/result-delete-member.test.ts` · `I/group-creator-left.test.ts` | 신규 | TC-034·035·036·063 | read |
| `I/group-zero-members.test.ts` · `I/group-all-left.test.ts` · `I/group-solo-no-buy.test.ts` | 신규 | TC-085·071·072 | read |
| `I/kept-after-delete.test.ts` · `I/kept-peer-removed.test.ts` · `I/kept-unopened-deleted.test.ts` | 신규 | TC-065·066·067 | read |
| `I/kept-after-leave-unconfirmed.test.ts` · `I/kept-leave-peer-removed.test.ts` · `I/kept-after-leave-confirmed.test.ts` · `I/kept-left-peer-removed.test.ts` | 신규 | TC-075·076·077·078 | read |
| `I/group-late-join-share.test.ts` · `I/group-pre-open-refund.test.ts` · `I/group-confirm-before-removal.test.ts` | 신규 | TC-061·064·068 | read |
| `I/result-group-links.test.ts` · `I/group-non-korean-redirect.test.ts` · `I/group-new-year-buy.test.ts` · `I/refunded-hidden.test.ts` · `I/kept-all-left.test.ts` | 신규 | TC-069·070·079·080·086 | read |
| `I/weekly-view-record.test.ts` · `I/weekly-view-skip.test.ts` · `I/weekly-view-privacy.test.ts` | 신규 | TC-044·045·084 | read |
| `I/weekly-revisit.test.ts` · `I/yearly-revisit.test.ts` · `I/revisit-mondays.test.ts` | 신규 | TC-046·047·054 | read |

가져다 쓰고 고치지 않는 실재 파일입니다.

- `I/support/` 의 `dates.ts`·`pairs.ts`·`groups.ts`·`purchases.ts`·`purchase-stores.ts`·`approval.ts`·`forbidden.ts`·`holders.ts`·`module-mocks.ts`·`stubs.ts`·`read-watch.ts`·`render.ts`(Read 로 상단 주석 확인).
- `integration_test/acceptance/open-to-unlock/support/` 의 `sessions.ts`·`sqlite.ts`·`page-env.ts`·`dom-reading.ts`·`fetch-swap.ts`·`stubs.ts`·`temp-store.ts`·`timezone.ts`·`web-modules.ts`.
- `apps/web/lib/__tests__/sqliteD1.ts`·`apps/web/server/groups/__tests__/fixtures.ts`(`ownershipCookieHeader`·`fixtureJoinForm`·`newGroupId`)·`apps/web/server/fortune-calendar/guarded-routes.ts`(`FORTUNE_CALENDAR_GUARDED_ROUTES`).
- 호출 대상 스텁 모듈은 Glob 으로 실재만 확인했습니다(읽지 않음). `apps/web/server/fortune-calendar/` 의 `kst-period`·`calendar-math`·`weekly-basis`·`weekly-content`·`lotto`·`lotto-copy`·`year-content`·`start-purchase`·`match-week-view`·`result-year-view`·`period-deep-view`·`open-period-deep`·`deep-content`·`products`·`payment-requester`·`ownership`·`person-source`·`now-source`·`release`. `apps/web/server/groups/` 의 `group-store`·`memory-group-store`·`d1-group-store`·`file-group-store`·`group-view`·`group-deep-view`·`group-deep-content`·`group-deep-open`·`kept-view`·`result-group-area`·`result-creator`·`group-actions`·`on-result-deleted`·`work-axes`·`viewer`. `apps/web/server/metrics/` 의 `weekly-views`·`revisit`·`revisit-store`·`result-created-source`. `apps/web/scripts/ops/` 의 `weekly-revisit`·`yearly-revisit`·`revisit-mondays`. `apps/web/components/fortune-calendar/*.tsx`. `apps/web/app/api/fortune-calendar/open/route.ts` 와 `apps/web/app/api/groups/**/route.ts`.

**손대지 말 것**: `apps/web/**`·`packages/**`·`scripts/**`·`.github/workflows/ci.yml`·`vitest.config.ts`·`ultra.config.json`(V5). `test/acceptance/open-to-unlock/**` 와 `integration_test/acceptance/open-to-unlock/**`(TASK-0d 가 고친 consent-record 포함)는 가져다 쓰기만 합니다. 공유 vitest 설정 파일을 새로 만들지 않습니다. TASK-0d 가 둔 `I/support/*` 와 `support-*.test.ts`·`env.test.*` 는 이름과 export 를 바꾸지 않습니다. 고쳐야 하면 TASK-0b 가 새 도우미를 더하는 쪽으로 합니다. batch 1 의 `shared.ts` 한 줄 추가만 예외입니다.

## 3. Commit 로드맵

모든 batch 의 자가검증은 래퍼 한 줄입니다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`. 게이트와 테스트 전체는 이 래퍼로만 돌립니다. 테스트 러너와 lint 를 서브셸·파이프·리다이렉트로 감싸지 않습니다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮겨 끝냅니다. 래퍼의 test 는 `--exclude '**/acceptance/**'` 로 돌아 새 파일이 실행 목록에 들지 않습니다(V3). 인수 테스트 확인은 래퍼와 별도로 아래 맨 명령으로 합니다.

red-first 확인(batch 5 이후 매번): `corepack pnpm test <그 batch 의 테스트 파일 경로들> --reporter=verbose` 를 감싸지 않고 부릅니다. 읽는 법은 셋입니다.

1. `Test Files`·`Tests` 요약에서 그 batch 의 TC 수와 실패 수가 같습니다.
2. 실패 블록마다 첫 오류 이름이 `AssertionError` 입니다. `TypeError`·`ReferenceError`·`Failed to resolve import`·`SyntaxError`·`Transform failed`·`Cannot read properties`·`notFound` 가 하나라도 나오면 그 TC 를 고칩니다. 기대 동작이 던짐인 TC(070 등)는 `thrown` 을 읽은 뒤 단언한 `AssertionError` 여야 합니다.
3. 출력에 `Unhandled Errors`·`Unhandled Rejection` 블록과 `skipped`·`todo` 가 0입니다.

이 세 점검을 batch 마다 「6. 자가검증 기록」 `테스트` 칸에 적습니다. 골든 두 TC(batch 2·3)만 green 이 정상입니다. 환경변수 `FORTUNE_CALENDAR_WRITE_GOLDEN=1` 을 붙여 한 번 쓰고 붙이지 않고 한 번 더 돌려 green 을 확인합니다.

CIC-0002 전체 명령 `corepack pnpm test test/acceptance integration_test/acceptance`(red 가 정상)는 batch 25 에서 한 번 돌려 V2 요약을 만듭니다. 한 batch 는 신규 파일 5개 이하이고 코드 200줄 안팎입니다(골든 HTML 제외, A11). 200줄을 넘기면 파일 경계에서 `Na`·`Nb` 로 쪼갭니다. 넘길 가능성이 높은 batch 는 8·9·12·13·14·17·21·23 입니다.

| Batch | 제목 | 포함 파일 | 검증 | 덮는 V |
|---|---|---|---|---|
| 1 | 스텁 위 red 를 assertion 으로 받는 `settle`·`settleRender`와 Key·문구 먼저 대조 도우미 | `I/support/observe.ts` · `I/support/key-check.ts` · `I/support-observe-keys.test.ts` · `W/support/shared.ts`(수정) | 래퍼. 이 batch 는 `env:` 시험이라 green 이 정상입니다. `corepack pnpm test integration_test/acceptance/fortune-calendar/support-observe-keys.test.ts`. 던지는 함수와 던지는 렌더를 `settle` 이 값으로 받고 다시 던지지 않음을 봅니다. 쌍이 다르면 `expectKeysEqualRegistry` 가 던지고 문구가 한 글자 다르면 `expectMessagesEqual` 이 던집니다(판정 순서·경계값이 새 판정이라 시험을 같은 batch 에 둡니다). 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않습니다 | V1 V2 V4 |
| 2 | 골든 TC-025: 단계를 닫은 궁합·결과 페이지 | `W/golden-closed-phase.test.tsx` · `W/__golden__/match-m-fc-x.closed.html` · `W/__golden__/result-r-x.closed.html` | 래퍼. `FORTUNE_CALENDAR_WRITE_GOLDEN=1 corepack pnpm test test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` 로 한 번 쓰고 붙이지 않고 다시 돌려 green. 골든에 `ux.fortune_calendar.` 로 시작하는 `data-ux-key` 가 0개임을 시험이 단언합니다. 시각 넷(2026-10-14 12:00 / 2026-12-31 23:59:59 / 2027-01-01 00:00 / 2027-06-01 12:00 KST)의 HTML 이 서로 같습니다. 되돌린 상태 확인: 골든 한 글자를 바꿔 red 가 되는지 봅니다. 커밋 뒤 `git rev-parse --short HEAD` 를 batch 4 에 넘기려 기록합니다 | V1 V2 |
| 3 | 골든 TC-050: 한국어가 아닌 궁합·결과 페이지 | `W/golden-non-korean.test.tsx` · `W/__golden__/<로캘>.match.html` · `W/__golden__/<로캘>.result.html`(로캘마다 둘) | batch 2 와 같은 방식입니다. `FORTUNE_CALENDAR_PHASES=week,year,group` 이고 시각은 둘(2026-10-14 12:00 / 2027-01-01 00:00 KST)입니다. 로캘은 TASK-0a 대응표의 목록에서 `ko` 를 뺀 전부입니다. 골든 파일 수는 로캘 수의 두 배입니다(A11 예외). 커밋 뒤 sha 를 기록합니다 | V1 V2 |
| 4 | 골든 README 한 줄 | `W/__golden__/README.md` | 래퍼. 한 줄 형식: `골든 TC-025 커밋 <batch 2 sha> / TC-050 커밋 <batch 3 sha> / 렌더 기준 epic root 1a5b83f`. sha 가 `git cat-file -t` 로 commit 인지 봅니다 | V2 |
| 5 | widget: 결제 화면·상세 자리·그룹 만들기 자리 | `W/checkout-screens.test.tsx`(006) · `W/period-open-area.test.tsx`(018) · `W/group-create-area.test.tsx`(028) | 래퍼 + red-first 확인 | V1 V2 V4 |
| 6 | widget: 실패·처리 중·확인 창·마지막 멤버 확인 창 | `W/group-action-failure.test.tsx`(039) · `W/group-action-busy.test.tsx`(040) · `W/group-confirm-dialog.test.tsx`(073) · `W/group-confirm-last-member.test.tsx`(087) | 래퍼 + red-first 확인. 버튼을 누르고 `fetch` 를 세는 화면 동작 판정이라 테스트가 이 batch 의 본체이고 전부 포함 파일에 있습니다 | V1 V2 V4 |
| 7 | 주·해 경계와 근거 값 | `I/week-boundary.test.ts`(001) · `I/week-basis.test.ts`(002) · `I/year-boundary.test.ts`(020) · `I/next-change-notice.test.ts`(048·056) | 래퍼 + red-first 확인. 시각 경계(경계값)가 새 판정이라 전부 테스트가 본체입니다. 로컬이 KST 이므로 UTC 쪽은 TASK-0d `withTimeZone` 으로 한 번 더 돕니다 | V1 V2 V4 |
| 8 | 이번 주 무료 한 줄·산 주 표시·두 세션·구매 범위·홈 화면 안내 | `I/week-free-line.test.ts`(003) · `I/week-buy-state.test.ts`(007) · `I/week-open-sessions.test.ts`(009) · `I/week-purchase-scope.test.ts`(011) · `I/home-screen-notice.test.ts`(049) | 래퍼 + red-first 확인. 011 은 대조군(연 구매 주의 금지 목록이 보임)을 앞세웁니다 | V1 V2 V4 |
| 9 | 로또·데이트 코스·콘텐츠 결정론·연속 주 반복 | `I/lotto-lines.test.ts`(012) · `I/lotto-stable.test.ts`(013) · `I/date-course.test.ts`(014) · `I/week-content-stable.test.ts`(015) · `I/weekly-line-repeat.test.ts`(082) | 래퍼 + red-first 확인. 082 는 `countRepeats` 를 파일 안에 두고 한 줄을 출력합니다. 판 두 개가 비지 않고 교집합이 없음과 대조군 둘(가: n=m / 나: n=17)을 먼저 단언합니다 | V1 V2 |
| 10 | 이번 주 누출 막기·지난 주 다시 보기·결제 시작 | `I/week-leak-guard.test.ts`(004) · `I/week-past-weeks.test.ts`(010) · `I/week-start-purchase.test.ts`(005) | 래퍼 + red-first 확인. 004 는 연 구매로 바꾸면 금지 목록이 보인다는 대조군과 금지 조각이 상품마다 하나 이상이라는 확인을 맨 앞에서 단언합니다. 경우·세션·경로마다 저장소를 새로 seed 하고 읽기 감시를 0으로 되돌린 뒤 부릅니다 | V1 V2 V4 |
| 11 | 산 주 재시작·환불 판정·중복 시작(세 저장소) | `I/week-restart-stores.test.ts`(008) · `I/week-pre-open-refund.test.ts`(016) · `I/week-duplicate-start.test.ts`(017) | 래퍼 + red-first 확인. 008·017 은 메모리·D1(`sqliteD1()`)·파일 세 구현으로 같은 단언을 돕니다. 파일 쪽 seed 실패는 `settle` 로 받아 assertion 으로 떨어뜨립니다. 016 은 `runRefund` 와 취소 포트 대역 호출 수를 봅니다 | V1 V2 V4 |
| 12 | 올해 흐름 | `I/year-fortune-line.test.ts`(021) · `I/year-start-purchase.test.ts`(022) · `I/year-past-years.test.ts`(023) · `I/luck-deep-kept.test.ts`(024) · `I/year-pre-open-refund.test.ts`(026) | 래퍼 + red-first 확인. 024 는 새해에 `03.year_area` 가 그려진다는 대조군을 앞세웁니다 | V1 V2 V4 |
| 13 | 결제 복귀·그해 문장·한국어가 아닌 페이지·로또 문구 금지 | `I/period-return-notice.test.ts`(055) · `I/year-match-line.test.ts`(057) · `I/non-korean-hidden.test.ts`(051) · `I/lotto-copy-ban.test.ts`(083) | 래퍼 + red-first 확인. 051 은 batch 3 골든을 읽습니다(세션 O 렌더만 골든과 견주며 `ux.fortune_calendar.` Key 를 뺀 HTML 로 비교). 083 은 `LOTTO_BANNED_PHRASES_KO` 가 여섯 표현인지 확인한 뒤 셉니다 | V1 V2 V4 |
| 14 | 그룹 만들기·들어오기·혼자인 그룹·기기 안내·주소 개인정보 | `I/group-create.test.ts`(027) · `I/group-join.test.ts`(029) · `I/group-solo-invite.test.ts`(037) · `I/group-device-notice.test.ts`(074) · `I/group-privacy-address.test.ts`(043) | 래퍼 + red-first 확인. 043 은 `newGroupId()` 1000개를 정규식으로 검사합니다 | V1 V2 V4 |
| 15 | 그룹 열 명 상한·같은 요청 id·저장 실패 | `I/group-full-members.test.ts`(030) · `I/group-request-idempotent.test.ts`(041) · `I/group-store-failure.test.ts`(038) | 래퍼 + red-first 확인. 030 은 세 저장소로 돌며 동시 들어오기에서 `ResultCreator` 대역이 `create` 둘이 모일 때까지 첫 응답을 붙잡아 둡니다 | V1 V2 V4 |
| 16 | 그룹 점수·일하는 방식 축·간단판·해마다 요령 | `I/group-peer-cards.test.ts`(031) · `I/work-axis-scores.test.ts`(032) · `I/group-simple-year-line.test.ts`(058) · `I/group-deep-year-axes.test.ts`(081) | 래퍼 + red-first 확인. 032 의 75·45·100·91(종합 78)은 TASK-0d 그룹 픽스처가 입력 표에서 산술로 확인한 값을 상수로 씁니다. 구현 함수는 기대값 쪽에 두지 않습니다 | V1 V2 V4 |
| 17 | 그룹 상세 열림 범위·누출 막기·해 바뀐 뒤 요령·멤버 아닌 브라우저 | `I/group-deep-viewer-scope.test.ts`(033) · `I/group-deep-leak-guard.test.ts`(059) · `I/group-deep-year-tips.test.ts`(060) · `I/group-non-member-view.test.ts`(062) | 래퍼 + red-first 확인. 059 는 대조군(연 구매로 바꾸면 그룹 페이지에 금지 목록이 보임)을 앞세웁니다. 062 는 멤버 쿠키 브라우저가 `07.group_page` 를 본다는 대조군을 앞세웁니다. 060 의 "두 해 요령이 다르다" 전제 확인은 단언으로 먼저 둡니다 | V1 V2 V4 |
| 18 | 나가기·지우기·결과 지우기·만든 사람이 나간 그룹 | `I/group-leave.test.ts`(034) · `I/group-delete.test.ts`(035) · `I/result-delete-member.test.ts`(036) · `I/group-creator-left.test.ts`(063) | 래퍼 + red-first 확인. 035 는 지우기 전 만든 사람이 `07.group_page` 를 본다는 대조군을 앞세웁니다 | V1 V2 V4 |
| 19 | 멤버 0명 그룹·동료가 모두 떠난 자리·혼자인 그룹 구매 | `I/group-zero-members.test.ts`(085) · `I/group-all-left.test.ts`(071) · `I/group-solo-no-buy.test.ts`(072) | 래퍼 + red-first 확인. 085 는 세 저장소와 열 번 되풀이하는 경합(사)을 돕니다. 파일 구현 seed 실패는 `settle` 로 받습니다 | V1 V2 V4 |
| 20 | 그룹이 지워진 뒤 남은 판 | `I/kept-after-delete.test.ts`(065) · `I/kept-peer-removed.test.ts`(066) · `I/kept-unopened-deleted.test.ts`(067) | 래퍼 + red-first 확인. 호출 격리: 판 읽기 감시와 기록 문자열을 경우마다 새 저장소에서 셉니다 | V1 V2 V4 |
| 21 | 나간 뒤 남은 판 | `I/kept-after-leave-unconfirmed.test.ts`(075) · `I/kept-leave-peer-removed.test.ts`(076) · `I/kept-after-leave-confirmed.test.ts`(077) · `I/kept-left-peer-removed.test.ts`(078) | 래퍼 + red-first 확인. 077 은 기준 시각을 2028-01-01 로 옮겨 다시 렌더하는 경우를 한 `it` 안에 둡니다 | V1 V2 V4 |
| 22 | 늦게 들어온 동료·그룹 열기 전 환불·확인 전 제거 | `I/group-late-join-share.test.ts`(061) · `I/group-pre-open-refund.test.ts`(064) · `I/group-confirm-before-removal.test.ts`(068) | 래퍼 + red-first 확인 | V1 V2 V4 |
| 23 | 결과 페이지 그룹 링크·한국어가 아닌 주소 이동·새해 구매 버튼·환불된 판 숨김·모두 떠난 판 | `I/result-group-links.test.ts`(069) · `I/group-non-korean-redirect.test.ts`(070) · `I/group-new-year-buy.test.ts`(079) · `I/refunded-hidden.test.ts`(080) · `I/kept-all-left.test.ts`(086) | 래퍼 + red-first 확인. 070 은 기대 동작 자체가 `redirect` 의 던짐이라 `settle` 의 `thrown` 에서 주소와 307 을 읽습니다. 080 은 환불하지 않은 대조군에 세 상세가 보이는 것을 앞세웁니다 | V1 V2 V4 |
| 24 | 열람 기록·봇과 prefetch·표에 생년월일 없음 | `I/weekly-view-record.test.ts`(044) · `I/weekly-view-skip.test.ts`(045) · `I/weekly-view-privacy.test.ts`(084) | 래퍼 + red-first 확인. 084 는 `sqliteD1()` 에서 `weekly_views` 칸 넷과 행 셋 이상(대조군)을 먼저 단언합니다 | V1 V2 V4 |
| 25 | 재열람 집계와 빠진 월요일 도구 그리고 최종 확인 | `I/weekly-revisit.test.ts`(046) · `I/yearly-revisit.test.ts`(047) · `I/revisit-mondays.test.ts`(054) | 래퍼 + red-first 확인. 이어서 최종 확인을 합니다. (1) CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 한 번. (2) `rg -o --no-filename "TC-fortune-calendar-[0-9]{3}" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar` 결과를 `sort -u` 한 목록과 `authors` 83개를 견줍니다(V1). (3) `git diff --name-only origin/epic/fortune-calendar` 경로 점검(V5). (4) `rg -n "uxkey:\|UXDR-000[5-8]"` 결과 수집(V4) | V1 V2 V3 V4 V5 |

batch 순서는 의존 순입니다. 1 은 모든 시험 batch 가 씁니다. 3 은 13 의 051 이 읽습니다. 2 와 3 이 4 의 sha 를 만듭니다.

## 4. 검증 매핑

task 의 V 문구를 그대로 옮겼습니다. 한 V 에 게이트가 여럿이면 행을 나눴습니다. 게이트 값은 `integration`·`widget`·`static` 만 씁니다(골든은 widget, 판정 요약 b). 마지막 열의 V 문구는 task 원문 인용이라 쉼표를 고치지 않았고 줄 끝에 인용 표시를 달았습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 25 | static | `rg -o --no-filename "TC-fortune-calendar-[0-9]{3}" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar` 를 `sort -u` 한 목록이 frontmatter `authors` 83개와 같습니다. 각 ID 는 `it` 이름 앞머리에 있습니다. widget 7개(006·018·028·039·040·073·087)와 golden 2개(025·050)는 `test/acceptance/fortune-calendar/` 에 있고 나머지 74개는 `integration_test/acceptance/fortune-calendar/` 에 있습니다. 아래 83행 대응표를 PR 본문에 싣습니다 | `rg -o --no-filename "TC-fortune-calendar-[0-9]{3}" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar \| sort -u` 출력이 frontmatter `authors` 의 83개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, widget·golden TC 는 `test/acceptance/fortune-calendar/`, integration TC 는 `integration_test/acceptance/fortune-calendar/` 에 있다(테스트 계획 4절 층 배정과 같다). TC 와 파일 대응표가 PR 본문에 있다. | <!-- style-exempt: task V 원문 인용 -->
| V2 | 5 6 | widget | batch 마다 `corepack pnpm test <파일들> --reporter=verbose` 에서 widget TC 7개가 모두 실패하고 첫 오류 이름이 `AssertionError` 입니다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 스텁 위에서 돌리면 모듈 import·수집·변환 오류가 0건이다. 승인된 테스트 계획이 `baseline: green` 을 단 TC-fortune-calendar-025·050 두 개는 처음부터 green 이어도 된다. 나머지 81개는 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 이 예외는 S3 승인본의 `baseline` 칸이 정한 것이고 이 task 글로 다른 TC 를 풀지 않는다. vitest 요약과 TC 별 결과·실패 사유 표가 PR 본문에 있다. |
| V2 | 2 3 | widget | golden 2개: 골든 파일을 쓴 뒤 같은 명령이 green 입니다. 파일을 지우거나 한 글자 바꾸면 assertion 으로 red 입니다. 025 는 시각 넷에서 HTML 이 같습니다 | 위 V2 문구와 같다. 025·050 은 `baseline: green` 이라 green 이 정상이다. |
| V2 | 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 | integration | integration TC 74개: batch 마다 `corepack pnpm test <그 batch 파일들> --reporter=verbose` 에서 TC 수만큼 실패합니다. 실패 첫 오류 이름이 모두 `AssertionError` 이고 `Unhandled Errors` 블록과 `skipped` 가 0입니다. 스텁이 던지는 곳은 `settle` 로 받아 기대값 쪽에서 실패시킵니다. 부정 단언만 남는 TC 는 긍정 대조군을 앞세웁니다(A4). batch 25 끝에서 CIC-0002 전체 명령을 한 번 돌려 TC 별 결과·사유 표를 만듭니다 | 위 V2 문구와 같다. |
| V3 | 25 | static | 래퍼 `gate_verify.sh --base origin/epic/fortune-calendar` 가 종료 코드 0 입니다(래퍼가 install·`test --exclude '**/acceptance/**'`·typecheck·lint·build 를 돕니다). `git diff --name-only origin/epic/fortune-calendar` 의 `*.test.ts`·`*.test.tsx` 경로가 모두 `/acceptance/` 를 포함하는 것으로 실행 목록에 acceptance 가 0개임을 확인합니다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. | <!-- style-exempt: task V 원문 인용 -->
| V4 | 1 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 | static | `I/support/key-check.ts` 의 `expectKeysEqualRegistry`·`expectMessagesEqual` 을 Key 나 메시지 상수를 쓰는 TC 파일마다 `it` 맨 앞에서 부릅니다(A5). batch 25 에서 `rg -n "uxkey:\|UXDR-000[5-8]" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar` 를 돌려 결과를 PR 본문에 싣고 Key·메시지를 쓰는 TC 파일마다 한 줄 이상 나오는지 파일 목록과 견줍니다. 순수 함수만 부르는 파일(002·012·013·015·020·032·046·047·054·082·084 등)은 Key 를 쓰지 않으므로 대조 단언이 없어도 됩니다. PR 본문에 그 파일을 밝힙니다 | Key 상수(`fcKey` 결과)와 레지스트리 Key, 메시지 상수(`periodDeepMessagesKo`·`periodCheckoutMessagesKo`·`WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`GROUP_PAGE_MESSAGES_KO`·`KEPT_PANEL_MESSAGES_KO`)와 정본 문구를 먼저 대조하는 단언이 그것을 쓰는 TC 파일마다 있다(`rg -n "uxkey:\|UXDR-000[5-8]" test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar` 결과를 PR 본문에 싣는다). |
| V5 | 25 | static | `git diff --name-only origin/epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 와 이 문서(A13) 밖의 경로를 담지 않습니다. batch 마다 같은 명령으로 중간 점검합니다 | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. |

### TC↔파일 대응표 (83개)

`W/` 는 `test/acceptance/fortune-calendar/` 이고 `I/` 는 `integration_test/acceptance/fortune-calendar/` 입니다. 마지막 열은 스텁 위에서 red 가 되는 첫 단언과 앞세우는 대조군입니다. 스텁 반환값은 impl/TASK-0a 가 적은 것만 근거로 삼았습니다(문장 사전 빈 배열 / `getPeriodDeepView` 는 `not_bought` / `getGroupView` 는 `no_group` / `createPendingPeriodPurchase` 는 저장하지 않음 / 운영 스크립트는 `{ exitCode: 0, lines: [] }` / 그룹 페이지는 `notFound()`). 그 밖의 스텁 반응은 `settle` 이 받습니다.

| TC | 층 | 파일 | Batch | 스텁 위 red 첫 단언 · 대조군 |
|---|---|---|---|---|
| 001 | integration | `I/week-boundary.test.ts` | 7 | `kstWeekKey(2026-10-18T14:59:59Z)` 가 `'2026-10-12'` |
| 002 | integration | `I/week-basis.test.ts` | 7 | `days` 길이 7과 일진 순번 표 |
| 003 | integration | `I/week-free-line.test.ts` | 8 | `01.week_area` 가 HTML 에 있음 |
| 004 | integration | `I/week-leak-guard.test.ts` | 10 | 대조군: 연 구매로 바꾸면 금지 목록이 보임 / 금지 조각이 상품마다 하나 이상 |
| 005 | integration | `I/week-start-purchase.test.ts` | 10 | `periodKey` 가 `'2026-10-12'` 이고 결제 요청 1회 |
| 006 | widget | `W/checkout-screens.test.tsx` | 5 | 화면 번호 Key 순서와 `1,000원 · 한 번만 결제` |
| 007 | integration | `I/week-buy-state.test.ts` | 8 | 산 주에 `open_button` 이 있음 |
| 008 | integration | `I/week-restart-stores.test.ts` | 11 | (가) `already_bought` / (나) `reused` / (다) 새 행 |
| 009 | integration | `I/week-open-sessions.test.ts` | 8 | 두 세션 모두 `section_title` 셋 |
| 010 | integration | `I/week-past-weeks.test.ts` | 10 | 열기 직후 `getDeepSnapshot` 가 null 아님 |
| 011 | integration | `I/week-purchase-scope.test.ts` | 8 | 대조군: 산 주(2026-10-12)의 금지 목록은 보임 |
| 012 | integration | `I/lotto-lines.test.ts` | 9 | 884개 결과의 길이 5 |
| 013 | integration | `I/lotto-stable.test.ts` | 9 | 네 렌더에 `lotto_line` 다섯 |
| 014 | integration | `I/date-course.test.ts` | 9 | `text` 가 `<timeSlot> · <placeKind> · <activity>` |
| 015 | integration | `I/week-content-stable.test.ts` | 9 | `line` 이 빈 문자열 아님 |
| 016 | integration | `I/week-pre-open-refund.test.ts` | 11 | 열어보기 첫 응답 200 `opened` |
| 017 | integration | `I/week-duplicate-start.test.ts` | 11 | (가) 두 결과의 `purchaseId` 가 같고 행 하나 |
| 018 | widget | `W/period-open-area.test.tsx` | 5 | 눌렀을 때 `fetch` 1회와 `open_progress` |
| 020 | integration | `I/year-boundary.test.ts` | 7 | `kstYear(2026-12-31T15:00:00Z)` 가 2027 |
| 021 | integration | `I/year-fortune-line.test.ts` | 12 | `03.year_title` 이 `2026년 올해 운세` |
| 022 | integration | `I/year-start-purchase.test.ts` | 12 | `periodKey` 가 `'2027'` 이고 요청 1회 |
| 023 | integration | `I/year-past-years.test.ts` | 12 | `deep_title` 이 `2027년 올해 상세` |
| 024 | integration | `I/luck-deep-kept.test.ts` | 12 | 대조군: 2027 렌더에 `03.year_area` 와 `2027년 올해 운세` |
| 025 | golden | `W/golden-closed-phase.test.tsx` | 2 | baseline: green. 골든 없으면 assertion red |
| 026 | integration | `I/year-pre-open-refund.test.ts` | 12 | 03 화면의 `toc_item` 셋 |
| 027 | integration | `I/group-create.test.ts` | 14 | (가) 200 `created` |
| 028 | widget | `W/group-create-area.test.tsx` | 5 | `created_notice` 와 두 링크 |
| 029 | integration | `I/group-join.test.ts` | 14 | 들어오기 HTML 의 `06.join_form` |
| 030 | integration | `I/group-full-members.test.ts` | 15 | 열한 번째가 409 `full` |
| 031 | integration | `I/group-peer-cards.test.ts` | 16 | B 뷰 `peers.memberNo` 가 `[1,3,4]` |
| 032 | integration | `I/work-axis-scores.test.ts` | 16 | 점수 75·45·100·91 |
| 033 | integration | `I/group-deep-viewer-scope.test.ts` | 17 | B 의 HTML 에 `deep_member` 둘 |
| 034 | integration | `I/group-leave.test.ts` | 18 | 200 `{ status: 'left', groupDeleted: false }` |
| 035 | integration | `I/group-delete.test.ts` | 18 | 대조군: 지우기 전 A 가 `07.group_page` 를 봄 |
| 036 | integration | `I/result-delete-member.test.ts` | 18 | C 지움 뒤 `countMembers` 2 |
| 037 | integration | `I/group-solo-invite.test.ts` | 14 | `07.solo_notice` |
| 038 | integration | `I/group-store-failure.test.ts` | 15 | 첫 응답 500 `store_failed` |
| 039 | widget | `W/group-action-failure.test.tsx` | 6 | `05.create_error` 가 `role="alert"` |
| 040 | widget | `W/group-action-busy.test.tsx` | 6 | `aria-busy="true"` 와 `만드는 중…` |
| 041 | integration | `I/group-request-idempotent.test.ts` | 15 | 같은 `requestId` 둘의 `groupId` 가 같음 |
| 043 | integration | `I/group-privacy-address.test.ts` | 14 | `generateMetadata()` 의 `robots` |
| 044 | integration | `I/weekly-view-record.test.ts` | 24 | `rows()` 여섯 행 |
| 045 | integration | `I/weekly-view-skip.test.ts` | 24 | 대조군: 일반 요청이 `recorded` / 다음이 `already` |
| 046 | integration | `I/weekly-revisit.test.ts` | 25 | `previousWeek` 가 `'2026-10-12'` 이고 월요일 아닌 주는 throw |
| 047 | integration | `I/yearly-revisit.test.ts` | 25 | 분모 10·분자 3·`ratePercent` 30 |
| 048 | integration | `I/next-change-notice.test.ts` | 7 | `01.next_change_notice` 텍스트 |
| 049 | integration | `I/home-screen-notice.test.ts` | 8 | `01.home_screen_notice` 와 `03.home_screen_notice` |
| 050 | golden | `W/golden-non-korean.test.tsx` | 3 | baseline: green. 골든 없으면 assertion red |
| 051 | integration | `I/non-korean-hidden.test.ts` | 13 | 대조군: `ko` 렌더에 연 구매 본문과 `05.group_link_item` |
| 054 | integration | `I/revisit-mondays.test.ts` | 25 | 빠진 월요일 목록 3개 |
| 055 | integration | `I/period-return-notice.test.ts` | 13 | 복귀 주소 `?paid=week:2026-10-12&week=2026-10-12` |
| 056 | integration | `I/next-change-notice.test.ts` | 7 | `03.next_change_notice` 텍스트 |
| 057 | integration | `I/year-match-line.test.ts` | 13 | `01.year_match_title` 이 `2026년 두 사람` |
| 058 | integration | `I/group-simple-year-line.test.ts` | 16 | `종합 78점` 과 `year_line` |
| 059 | integration | `I/group-deep-leak-guard.test.ts` | 17 | 대조군: 연 구매로 바꾸면 그룹 페이지에 금지 목록이 보임 |
| 060 | integration | `I/group-deep-year-tips.test.ts` | 17 | 전제: 두 해 요령이 다름 / `tips_title` `2027년 같이 일하는 요령` |
| 061 | integration | `I/group-late-join-share.test.ts` | 22 | `deep_member` 가 동료 1·3·4 셋 |
| 062 | integration | `I/group-non-member-view.test.ts` | 17 | 대조군: 멤버 쿠키 브라우저가 `07.group_page` 를 봄 |
| 063 | integration | `I/group-creator-left.test.ts` | 18 | A 나간 뒤 `creatorResultId` `r-a` 유지 |
| 064 | integration | `I/group-pre-open-refund.test.ts` | 22 | `toc_item` 셋과 `open_notice` 순서 |
| 065 | integration | `I/kept-after-delete.test.ts` | 20 | 대조군: 지우기 전 B 가 상세 문자열을 기록함 / `listKeptPanels('r-b')` 한 판 |
| 066 | integration | `I/kept-peer-removed.test.ts` | 20 | `listKeptPeers` 가 `r-a` 한 행 |
| 067 | integration | `I/kept-unopened-deleted.test.ts` | 20 | `09.kept_area` 의 `open_button` |
| 068 | integration | `I/group-confirm-before-removal.test.ts` | 22 | 두 확인이 `settled` / 취소 요청 0회 |
| 069 | integration | `I/result-group-links.test.ts` | 23 | `05.group_link_item` 하나 / 텍스트 `2027년 2월 1일에 만든 그룹` |
| 070 | integration | `I/group-non-korean-redirect.test.ts` | 23 | `thrown` 의 주소 `/ko/group/G` 와 상태 307 |
| 071 | integration | `I/group-all-left.test.ts` | 19 | 뷰가 `{ kind: 'all_left' }` 이고 `09.all_left_notice` |
| 072 | integration | `I/group-solo-no-buy.test.ts` | 19 | 혼자인 때 `solo_group` 오류와 `07.solo_notice` |
| 073 | widget | `W/group-confirm-dialog.test.tsx` | 6 | `07.confirm_dialog` 가 열리고 초점이 `confirm_title` |
| 074 | integration | `I/group-device-notice.test.ts` | 14 | `group_exists_notice` → `device_notice` → `join_form` 순서 |
| 075 | integration | `I/kept-after-leave-unconfirmed.test.ts` | 21 | `listKeptPanels('r-b')` 가 `deleted` 판 |
| 076 | integration | `I/kept-leave-peer-removed.test.ts` | 21 | C 판의 `listKeptPeers` 가 `r-a` 한 행 |
| 077 | integration | `I/kept-after-leave-confirmed.test.ts` | 21 | 나갈 때 `reason` `left` 판 생성 |
| 078 | integration | `I/kept-left-peer-removed.test.ts` | 21 | 대조군: B·C 상세는 기록과 같음 / 응답에 B·A 기록 문자열 0건 |
| 079 | integration | `I/group-new-year-buy.test.ts` | 23 | (1) `buy_button` 텍스트 `2028년 그룹 상세 구매하기 · 1,000원` |
| 080 | integration | `I/refunded-hidden.test.ts` | 23 | 대조군: 환불하지 않은 상태에 세 상세가 보임 |
| 081 | integration | `I/group-deep-year-axes.test.ts` | 16 | 동료 1 축 점수 75·45·100·91 |
| 082 | integration | `I/weekly-line-repeat.test.ts` | 9 | `WEEKLY_LINE_POOLS[0]`·`[1]` 이 비지 않음 / n=0 / m 기대값 |
| 083 | integration | `I/lotto-copy-ban.test.ts` | 13 | 대조군: 픽스처 문구 하나를 더하면 count 1 / `LOTTO_BANNED_PHRASES_KO` 여섯 표현 |
| 084 | integration | `I/weekly-view-privacy.test.ts` | 24 | 대조군: 칸 넷이고 행 셋 이상 / 생년월일 꼴 0건 |
| 085 | integration | `I/group-zero-members.test.ts` | 19 | 대조군: 나가기 전 `07.group_page` / (가) 둘째 응답 `groupDeleted: true` |
| 086 | integration | `I/kept-all-left.test.ts` | 23 | `listKeptPanels('r-c')` 한 판(`left`, 멤버 번호 3) |
| 087 | widget | `W/group-confirm-last-member.test.tsx` | 6 | `confirm_last_notice` 문장 글자 일치 |

## 5. 리스크·트레이드오프

- 리스크: 스텁이 던지는 곳을 `settle` 로 다 받지 못하면 `TypeError`·`notFound` 가 그대로 떨어져 V2 의 "assertion 실패만" 이 깨집니다. 그룹 쪽 페이지 스텁이 `notFound()` 인 batch 14·17~23 과 route handler 다섯과 운영 스크립트 세 개가 해당합니다.
  - 대응: 페이지 렌더·route 호출·저장소 호출을 모두 `settle`·`settleRender` 로 부르는 것을 규칙으로 합니다. red-first 확인의 둘째 점검(오류 이름이 `AssertionError`)이 batch 마다 이를 잡습니다. 던짐 자체가 기대인 TC(046·054·070)는 `thrown` 을 읽습니다.
- 리스크: 부정 단언만 있는 TC 가 스텁 위에서 우연히 green 이 됩니다(004·059·011·062·035·085·080·051 의 일부).
  - 대응: A4 대로 긍정 대조군을 `it` 맨 앞에 둡니다. 대조군이 스텁 위에서 실패해 assertion 으로 red 가 되는 것이 의도입니다. 구현이 채워지면 대조군이 먼저 서고 부정 단언이 실제 누출을 막는지 봅니다. 관측을 테스트 계획보다 약하게 바꾸지 않습니다.
- 리스크: 골든이 "이 에픽 전 렌더" 와 같다는 보증이 이 worktree 의 단계를 닫은 렌더에 달려 있습니다. TASK-0a 의 시계 고정이 빠졌으면 골든이 시각을 품은 채 남습니다.
  - 대응: 025 가 시각 넷의 HTML 이 서로 같다는 단언을 갖고 있어 시계에 기대면 그 자리에서 red 가 됩니다. 골든에 `ux.fortune_calendar.` Key 가 0개임을 시험이 단언합니다. red 면 테스트 계획 N절 7 대로 엔지니어 트랙에 돌립니다.
- 리스크: batch 25개는 커밋과 승인 왕복이 깁니다. 반면 합치면 무거운 TC(한 TC 50~150줄)가 한 커밋에 몰려 리뷰와 롤백이 안 됩니다.
  - 대응: 판정 요약 (a) 대로 25개로 갑니다. 같은 층·같은 주제 batch 를 연속으로 두어 맥락 전환을 줄였습니다.
- 리스크: 구현을 읽지 않고 쓰므로 스텁 export 이름이 ADR 6절과 다르면 import 값이 `undefined` 가 되어 호출할 때 `TypeError` 가 납니다. `settle` 로 받으면 assertion 이 되지만 원인이 가려집니다.
  - 대응: 각 batch 첫 실행에서 `settle` 이 받은 `thrown` 이 `is not a function` 류면 export 이름 불일치로 봅니다. TASK-0a 대응표와 견주어 테스트 쪽 이름을 고칩니다. 스텁 쪽 이름이 어긋났으면 이 task 범위 밖이므로 blocker 로 돌립니다.
- 리스크: 시간대. 로컬이 KST 라 UTC 실행기(CI)에서만 깨지는 날짜 산술을 놓칠 수 있습니다.
  - 대응: 날짜는 `support/dates.ts` 의 UTC 정수 연산만 쓰고 지역 시간 메서드(`getFullYear`·`getMonth`·`getDay`)를 쓰지 않습니다. batch 7 의 경계 TC 는 `withTimeZone` 으로 `UTC` 와 `Asia/Seoul` 에서 한 번씩 돕니다.
- 리스크: `FORTUNE_CALENDAR_WRITE_GOLDEN` 이 CI 환경에 켜져 있으면 골든을 덮어써 항상 green 이 됩니다.
  - 대응: CIC-0002 job 환경에 이 변수가 없습니다. 시험은 변수가 켜졌을 때 파일을 쓴 뒤 다시 읽어 한 번 견줍니다.
- 리스크: 8·9·12·13·14·17·21·23 batch 가 200줄을 넘깁니다.
  - 대응: 파일 경계에서 `Na`·`Nb` 로 나눕니다. TC 하나는 한 커밋에 있습니다.
- fan-in: 이 task 는 `apps/web` 의 export 를 바꾸지 않습니다. 신규 시험 파일과 jsdom 용 `shared.ts` 한 줄뿐입니다. graphify skip 사유: worktree 에서 graphify MCP 가 차단되고(입력 지시) 신규 시험 파일과 지원 모듈 재노출 한 줄만 바꿉니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.

이 task 의 batch 5~25 는 `테스트` 칸에 red-first 세 점검 결과도 적는다: 실패 수/TC 수, 첫 오류 이름이 전부 AssertionError 인지, Unhandled·skipped 가 0 인지.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 해당 없음(batch 25 에서 대조) · V2 해당 없음(TC 아님, 도우미 `env:` 시험 9개가 green 이 정상) · V4 도우미 준비 충족 · static `gate_verify.sh --base origin/epic/fortune-calendar` green + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-observe-keys.test.ts` 9/9 | skip: 신규 파일과 jsdom 재노출 두 줄뿐이고 기존 export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | `settle` 의 catch 를 `throw thrown` 으로 바꾸고 `expectKeysEqualRegistry` 의 다름 판정을 항상 거짓으로 바꿔 돌림: 9개 중 4개 red(동기 던짐·비동기 거절·목록에 없는 페이지 3개는 던짐이 새어 나옴, 쌍이 다른 경우는 던지지 않음). 되돌린 뒤 9/9 green | 테스트: `integration_test/acceptance/fortune-calendar/support-observe-keys.test.ts` ← V4 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (도우미 계약 시험이라 다섯 종류 밖, task 가 batch 1 에 둔 `env:` 시험)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 도우미 계약(던짐을 값으로 받음 / 쌍이 다르면 던짐 / 문구가 다르면 던짐)에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · golden `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` (재조정: 골든 쓰기를 환경변수에서 vitest 파일 스냅샷 `-u` 로 바꿈, 권한 설정이 환경변수 접두를 거부). 시각 넷의 궁합·결과 HTML 이 서로 같고 `ux.fortune_calendar.` Key 0개. 골든 두 파일(`__golden__/match-m-fc-x.closed.html`, `result-r-x.closed.html`)을 `-u` 로 쓴 뒤 `-u` 없이 green. 골든 HTML 에 날짜 모양 문자열 0건 | skip: 신규 시험 파일뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 골든 `result-r-x.closed.html` 의 `class="p-7"` 을 `p-8` 로 바꿔 `-u` 없이 돌림: 파일 스냅샷 mismatch 로 red(AssertionError). 되돌린 뒤 green. 골든 없을 때의 존재 단언(`-u` 가 아닐 때만)은 파일을 옮길 수 없어 코드 확인으로 갈음 | 테스트: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (골든 TC 1개를 한 `it` 로 둠)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V2·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · golden `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` (재조정: 골든 쓰기를 환경변수에서 vitest 파일 스냅샷 `-u` 로 바꿈. 단계는 beforeEach 의 `vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group")` 로 열고, 꺼 둔 로캘의 404 는 `vi.hoisted` 로 `NEXT_PUBLIC_PREVIEW_LOCALES=all` 을 import 보다 먼저 정해 풂). 로캘은 `LOCALE_SETTINGS` 에서 `ko` 를 뺀 여덟(en·ja·zh-hant·zh-hans·th·vi·id·ar). 로캘마다 두 시각의 궁합·결과 HTML 이 같고 `ux.fortune_calendar.` Key 0개. 골든 16개를 `-u` 로 쓴 뒤 `-u` 없이 green. 골든에 Key 0건·날짜 모양 0건 | skip: 신규 시험 파일뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 골든 `en.result.html` 의 `px-6` 을 `px-7` 로 바꿔 `-u` 없이 돌림: 파일 스냅샷 mismatch 로 red. 되돌린 뒤 green. 골든 없을 때의 존재 단언은 파일을 옮길 수 없어 코드 확인으로 갈음 | 테스트: `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` ← V2 — 케이스 1개(로캘 여덟 반복) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 반영 · `test/acceptance/fortune-calendar/__golden__/README.md` 한 줄에 골든 커밋 e21b5e2(025)·3ff54c4(050)와 렌더 기준 1a5b83f 를 적음. `git log --oneline` 으로 두 sha 가 이 브랜치 커밋인지 확인 | skip: 문서 한 줄 | 해당 없음(시험 없음) | 테스트: 없음(문서 한 줄) |
| 5 | V1 해당 없음(batch 25 에서 대조) · V2 충족 · widget `test/acceptance/fortune-calendar/checkout-screens.test.tsx`(006)·`period-open-area.test.tsx`(018)·`group-create-area.test.tsx`(028)가 스텁 위에서 AssertionError 로 실패 · V4 충족 · 세 파일이 `it` 맨 앞에서 `expectKeysEqualRegistry`(`uxkey:` 쌍)와 `expectMessagesEqual`(UXDR-0006·0007 문구)을 먼저 부름 · static `gate_verify.sh --base origin/epic/fortune-calendar` green(`GATE_VERIFY_RESULT=green checks=5`) | skip: 신규 시험 파일뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 대조군을 둔 TC 가 없어 대조군 확인은 해당 없음. 대신 각 TC 의 Key·문구 먼저 대조 줄만 잠시 끄고 돌려 봄: 본문이 스텁 위에서 `week-deep 요소 순서`·`week-deep open_button`·`group_area` 단언(AssertionError)으로 실패하고 TypeError·수집 오류는 없음. 줄을 되돌린 뒤 다시 돌려 첫 단언 실패로 복귀 | 테스트: `test/acceptance/fortune-calendar/checkout-screens.test.tsx` · `period-open-area.test.tsx` · `group-create-area.test.tsx` ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (공용 도우미 `support/widget-helpers.ts` 신규)<br>red-first: 실패 3/TC 3. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (`Test Files 3 failed (3)`, `Tests 3 failed (3)`)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·화면 동작 대응<br>모킹: 서버 모듈 대체와 라우터 훅은 TASK-0d `module-mocks.ts` 가 정한 환경 대역이고 판정 협력자가 아님. 006 만 쓰고 018·028 은 fetch 대역 하나뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 해당 없음(batch 25 에서 대조) · V2 충족 · widget `test/acceptance/fortune-calendar/group-action-failure.test.tsx`(039)·`group-action-busy.test.tsx`(040)·`group-confirm-dialog.test.tsx`(073)·`group-confirm-last-member.test.tsx`(087)가 스텁 위에서 AssertionError 로 실패 · V4 충족 · 네 파일이 `it` 맨 앞에서 `expectKeysEqualRegistry`(`uxkey:` 쌍)와 `expectMessagesEqual`(UXDR-0007 문구)을 먼저 부름 · static `gate_verify.sh --base origin/epic/fortune-calendar` green | skip: 신규 시험 파일뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 대조군을 둔 TC 가 없어 해당 없음. Key·문구 먼저 대조 줄만 잠시 끄고 돌려 봄: 본문이 `create_button`·`leave_button` 찾기 단언(AssertionError)으로 실패. 073 은 서버 모듈 대체와 메모리 그룹 저장소 준비(beforeEach)를 지나 본문까지 감. 줄을 되돌린 뒤 다시 돌려 첫 단언 실패로 복귀 | 테스트: `test/acceptance/fortune-calendar/group-action-failure.test.tsx` · `group-action-busy.test.tsx` · `group-confirm-dialog.test.tsx` · `group-confirm-last-member.test.tsx` ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (공용 정본 문구 `support/group-canonical.ts` 신규)<br>red-first: 실패 4/TC 4. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (`Test Files 4 failed (4)`, `Tests 4 failed (4)`)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·화면 동작 대응. 039·040 은 TC 하나 안에서 네 동작을 반복으로 돎(A2: TC 마다 `it` 하나)<br>모킹: 073 만 서버 모듈 대체(시각·단계·사람·구매·그룹 저장소 환경 대역)를 쓰고 실제 route handler 를 부름. 나머지는 fetch 대역 하나<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 해당 없음(batch 25 에서 대조) · V2 충족 · integration integration_test/acceptance/fortune-calendar/week-boundary.test.ts(001)·week-basis.test.ts(002)·year-boundary.test.ts(020)·next-change-notice.test.ts(048·056)가 스텁 위에서 AssertionError 로 실패 · V4 충족 · Key 를 쓰는 001·048·056 이 it 맨 앞에서 expectKeysEqualRegistry(uxkey: 쌍)를, 048·056 이 expectMessagesEqual(UXDR-0005 문구)을 먼저 부름. 002·020 은 순수 함수·Key 없음이라 대조 없음 · 게이트 래퍼는 메인이 라운드마다 돌림(470433a 위 green) | skip: 신규 시험 파일과 지원 모듈뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 대조군을 둔 TC 가 없어 대조군 확인은 해당 없음. Key·문구 먼저 대조 줄만 잠시 꺼 돌림: 001 은 주 키 네 개가 ""(AssertionError), 048·056 은 notice null(AssertionError), TypeError·수집 오류 없음. 줄을 되돌린 뒤 Key 대조 단언 실패로 복귀 | 테스트: integration_test/acceptance/fortune-calendar/week-boundary.test.ts · week-basis.test.ts · year-boundary.test.ts · next-change-notice.test.ts ← V2 — 케이스 5개 / 경계값 3·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (공용 도우미 support/b07-page.ts 신규)<br>red-first: 실패 5/TC 5. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (Test Files 4 failed (4), Tests 5 failed (5))<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·결함 종류 대응<br>모킹: 서버 모듈 대체와 라우터 훅은 TASK-0d module-mocks.ts 가 정한 환경 대역이고 판정 협력자가 아님<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 해당 없음(batch 25 에서 대조) · V2 충족 · integration integration_test/acceptance/fortune-calendar/week-free-line.test.ts(003)·week-buy-state.test.ts(007)·week-open-sessions.test.ts(009)·week-purchase-scope.test.ts(011)·home-screen-notice.test.ts(049)가 스텁 위에서 AssertionError 로 실패 · V4 충족 · Key 를 쓰는 003·007·009·049 가 it 맨 앞에서 expectKeysEqualRegistry(uxkey: 쌍)와 expectMessagesEqual(UXDR-0005 문구)을 먼저 부름. 011 은 Key·메시지 상수를 쓰지 않아 대조 없음 | skip: 신규 시험 파일과 지원 모듈뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 011 대조군(산 주 금지 목록이 응답에 보임)은 스텁에서 금지 목록 자체를 못 만들어 대조군에서 먼저 red 라 부정 단언만 남기는 실험이 성립하지 않음. 003·007·009·049 는 Key·문구 먼저 대조 줄만 잠시 꺼 돌림: 003 keysInside undefined, 007 open_button 없음, 009 expected.reading "" 와 sectionTitles null, 049 안내 텍스트 [] — 모두 AssertionError, TypeError·수집 오류 없음. 되돌린 뒤 Key 대조 단언 실패로 복귀 | 테스트: integration_test/acceptance/fortune-calendar/week-free-line.test.ts · week-buy-state.test.ts · week-open-sessions.test.ts · week-purchase-scope.test.ts · home-screen-notice.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 3 (공용 도우미 support/b08-week-deep.ts 신규, b07-page.ts 재사용)<br>red-first: 실패 5/TC 5. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (Test Files 5 failed (5), Tests 5 failed (5))<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·결함 종류 대응<br>모킹: 서버 모듈 대체와 라우터 훅은 TASK-0d module-mocks.ts 가 정한 환경 대역이고 판정 협력자가 아님<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 충족 · integration lotto-lines(012)·lotto-stable(013)·date-course(014)·week-content-stable(015)·weekly-line-repeat(082) 다섯 파일이 스텁 위에서 AssertionError 로 실패 · V4 013·014 에서 Key 먼저 대조, 012·015·082 는 순수 함수 파일이라 대조 없음 | skip: 시험 파일과 support 신규만 추가, export 된 공용 심볼 변경 없음 | 082 에서 대조군(풀·n=m 대조군)을 빼고 돌려도 n=17 로 red 유지. 013·014 는 Key 대조를 잠시 건너뛴 상태로 뒤쪽이 AssertionError 로만 떨어지는지 확인 후 복구 | 테스트: integration_test/acceptance/fortune-calendar/lotto-lines.test.ts · lotto-stable.test.ts · date-course.test.ts · week-content-stable.test.ts · weekly-line-repeat.test.ts ← V2 — 케이스 5개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (도우미 support/b09-weeks.ts·b09-week-page.ts·b09-open-click.ts 신규)<br>red-first: Test Files 5 failed, Tests 5 failed, 첫 오류 이름 모두 AssertionError, Unhandled·skipped·todo 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 충족 · integration week-leak-guard(004)·week-past-weeks(010)·week-start-purchase(005) 세 파일이 스텁 위에서 AssertionError 로 실패 · V4 010 에서 Key 먼저 대조, 004·005 는 Key 를 안 써 대조 없음 | skip: 시험 파일과 support 신규만 추가, export 된 공용 심볼 변경 없음 | 004 에서 맨 앞 두 단언(금지 조각 하나 이상·연 구매 대조군)을 빼고 임시 금지 조각으로 돌리면 누출 위반 0건이라 부정 단언만으로 green 이 됨을 확인하고 되돌림. 010 은 soft 로 바꿔 뒤쪽까지 AssertionError 만 나는지 확인 후 복구 | 테스트: integration_test/acceptance/fortune-calendar/week-leak-guard.test.ts · week-past-weeks.test.ts · week-start-purchase.test.ts ← V2·V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (도우미 support/b10-guarded.ts 신규)<br>red-first: Test Files 3 failed, Tests 3 failed, 첫 오류 이름 모두 AssertionError, Unhandled·skipped·todo 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 충족 · integration week-restart-stores(008)·week-pre-open-refund(016)·week-duplicate-start(017) 세 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 세 파일이 it 맨 앞에서 expectKeysEqualRegistry(uxkey: 쌍)와 expectMessagesEqual(UXDR-0006 문구)을 먼저 부름 | skip: 신규 시험 파일과 support 도우미뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 대조군을 둔 TC 가 없어 해당 없음. Key·문구 먼저 대조 줄을 잠시 끄고 expect 를 expect.soft 로 바꿔 끝까지 돌림: 008·016·017 모두 TypeError·수집 오류 없이 assertion 실패만 나옴(017 은 메모리·D1·파일 세 저장소 모두 끝까지 돎). 되돌린 뒤 3/3 red 로 복귀 | 테스트: integration_test/acceptance/fortune-calendar/week-restart-stores.test.ts · week-pre-open-refund.test.ts · week-duplicate-start.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (공용 도우미 support/b11-deep-reading.ts 신규)<br>red-first: 실패 3/TC 3. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (Test Files 3 failed (3), Tests 3 failed (3))<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·결함 종류 대응(016·017 은 TC 하나 안에서 갈래를 반복해 A2 를 따름)<br>모킹: 017 만 fetchPayment·취소 포트 모듈 대체 둘을 쓰고 둘 다 서로 다른 V 의 유일한 관측점(승인 호출 수와 취소 0회)<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V2 충족 · integration year-fortune-line(021)·year-start-purchase(022)·year-past-years(023)·luck-deep-kept(024)·year-pre-open-refund(026) 다섯 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 021·023·024·026 이 it 맨 앞에서 expectKeysEqualRegistry(uxkey: 쌍)와 expectMessagesEqual(UXDR-0005·0006 문구)을 먼저 부름. 022 는 Key·문구를 쓰지 않는 순수 시작 판정이라 대조 없음 | skip: 신규 시험 파일과 support 도우미뿐이고 apps/web export 를 바꾸지 않음. worktree 에서 graphify MCP 차단 | 024 대조군(2027 렌더의 03.year_area·year_title) 두 줄과 Key·문구 줄을 빼고 expect.soft 로 돌림: 부정 단언(본문 칸 0·조각 0건)은 스텁 위에서 통과하지만 buy_button 포함·뷰 current.kind 단언이 계속 red 라 부정 단언만으로 green 이 되지 않음. 021·023·026 도 같은 soft 실행에서 TypeError·수집 오류 없이 assertion 실패만 나옴. 모두 되돌린 뒤 5/5 red 로 복귀 | 테스트: integration_test/acceptance/fortune-calendar/year-fortune-line.test.ts · year-start-purchase.test.ts · year-past-years.test.ts · luck-deep-kept.test.ts · year-pre-open-refund.test.ts ← V2 — 케이스 5개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 3<br>red-first: 실패 5/TC 5. 실패마다 첫 오류 이름 AssertionError. Unhandled Errors 0. skipped 0. todo 0 (Test Files 5 failed (5), Tests 5 failed (5))<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·결함 종류 대응<br>모킹: 024 가 luck-deep 본문 원천 모듈 대체 하나를 더 쓰고 다른 협력자는 환경 대역(module-mocks)뿐<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V1·V2·V4 충족 · integration period-return-notice(055)·year-match-line(057)·non-korean-hidden(051)·lotto-copy-ban(083) 네 파일이 스텁 위에서 AssertionError 로 실패. 대조 줄을 끈 뒤에도 AssertionError 만 나옴 · 게이트 래퍼는 메인이 돌림 | skip: 신규 시험 파일만이고 apps/web export 변경이 없음 | 051 한국어 렌더 대조군과 083 표면 목록·대조군을 뺐을 때 부정 단언만으로 green 이 되는 것을 확인하고 되돌림 | 테스트: integration_test/acceptance/fortune-calendar/period-return-notice.test.ts · year-match-line.test.ts · non-korean-hidden.test.ts · lotto-copy-ban.test.ts ← V1 V2 V4 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 4파일 4실패 AssertionError, Unhandled·skipped·todo 0 |
| 14 | V1·V2·V4 충족 · integration group-create(027)·group-join(029)·group-solo-invite(037)·group-device-notice(074)·group-privacy-address(043) 다섯 파일이 스텁 위에서 AssertionError 로 실패. 043 은 Key·문구 상수를 쓰지 않아 대조 없음 | skip: 신규 시험 파일과 batch 14 전용 도우미(support/b14-groups.ts)뿐이고 apps/web export 변경이 없음 | 043 robots 단언이 스텁 위에서 단독 green 인 것을 확인하고 긍정 단언(만들기 응답·newGroupId 모양)을 앞세움. 나머지는 Key 대조를 끄고 expect.soft 로 끝까지 돌려 AssertionError 만 나옴을 확인 | 테스트: integration_test/acceptance/fortune-calendar/group-create.test.ts · group-join.test.ts · group-solo-invite.test.ts · group-device-notice.test.ts · group-privacy-address.test.ts ← V1 V2 V4 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 5파일 5실패 AssertionError, Unhandled·skipped·todo 0 |
| 15 | V2 충족 · integration group-full-members(030)·group-request-idempotent(041)·group-store-failure(038) · V4 충족(030·041 Key 대조, 030 문구 대조, 038 은 상수 미사용) | skip: 공용 심볼 변경 없음 | 신규 시험. Key 대조를 끄고 뒤쪽이 TypeError 없이 AssertionError 로만 떨어짐을 확인. 041 의 들어오기·나가기·지우기 흐름은 그룹 저장소 스텁이 seed 를 받지 않아 seed 가드에서 멈추므로 스텁 위에서 끝까지 돌지 않음 | 테스트: integration_test/acceptance/fortune-calendar/group-full-members.test.ts · group-request-idempotent.test.ts · group-store-failure.test.ts ← V2·V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2 (도우미 support/b15-groups.ts·b15-dom.ts 신규)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>red-first: Test Files 3 failed, Tests 3 failed, 첫 오류 이름 AssertionError, Unhandled·skipped·todo 0<br>주석 문체: 직역·의인화·자리 0건 |
| 16 | V2 충족 · integration group-peer-cards(031)·work-axis-scores(032)·group-simple-year-line(058)·group-deep-year-axes(081) · V4 충족(031·058 Key·문구 대조, 032·081 은 상수 미사용) | skip: 공용 심볼 변경 없음 | 신규 시험. 031·058 Key·문구 대조와 081 전제 확인을 끄고 seed 가드까지 우회해 뒤쪽이 TypeError 없이 AssertionError 로만 떨어짐을 확인(031 뷰 no_group, 058 카드 0, 081 동료 순서 []) | 테스트: integration_test/acceptance/fortune-calendar/group-peer-cards.test.ts · work-axis-scores.test.ts · group-simple-year-line.test.ts · group-deep-year-axes.test.ts ← V2·V4 — 케이스 4개 / 경계값 1·판정 순서 0·단위 변환 0·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>red-first: Test Files 4 failed, Tests 4 failed, 첫 오류 이름 AssertionError, Unhandled·skipped·todo 0<br>주석 문체: 직역·의인화·자리 0건 |
| 17 | V2 충족 · integration group-deep-viewer-scope(033)·group-deep-leak-guard(059)·group-deep-year-tips(060)·group-non-member-view(062) 네 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 네 파일이 it 맨 앞에서 expectKeysEqualRegistry 와 expectMessagesEqual(UXDR-0007 문구)을 먼저 부름 | skip: 신규 시험 파일과 support 도우미뿐이고 apps/web export 를 바꾸지 않음 | Key·문구 대조 줄을 끄고 expect 를 soft 로 바꾸고 금지 목록을 가짜 조각으로 바꿔 끝까지 돌림: TypeError·수집 오류 없이 AssertionError 만 나옴. 062·059 의 위반은 전부 긍정 단언이고 부정 단언(멤버 요소 부재·금지 조각 0건)은 스텁에서 저절로 통과함을 확인. 맨 앞 대조군·금지 조각 확인이 그 통과를 막음. 되돌린 뒤 4/4 red | 테스트: integration_test/acceptance/fortune-calendar/group-deep-viewer-scope.test.ts · group-deep-leak-guard.test.ts · group-deep-year-tips.test.ts · group-non-member-view.test.ts ← V2·V4 — 케이스 4개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (도우미 support/b17-group-env.ts·b17-guarded-group.ts 신규)<br>red-first: 실패 4/TC 4. 첫 오류 이름 AssertionError. Unhandled 0. skipped 0. todo 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 18 | V2 충족 · integration group-leave(034)·group-delete(035)·result-delete-member(036)·group-creator-left(063) 네 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 네 파일이 it 맨 앞에서 Key·문구(UXDR-0007)를 먼저 대조 | skip: 신규 시험 파일과 support 도우미뿐이고 apps/web export 를 바꾸지 않음 | Key·문구 대조 줄을 끄고 expect 를 soft 로 바꿔 끝까지 돌림: AssertionError 만 나옴. 035 는 D1 시드가 서서 work_groups 행 1개가 읽히고 지우기가 스텁이라 0 단언만 red. 035·063 의 부정 단언은 스텁에서 저절로 통과하고 맨 앞 대조군이 그 통과를 막음. 되돌린 뒤 4/4 red | 테스트: integration_test/acceptance/fortune-calendar/group-leave.test.ts · group-delete.test.ts · result-delete-member.test.ts · group-creator-left.test.ts ← V2·V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2 (도우미 support/b18-group-d1.ts 신규, b17-group-env.ts 재사용)<br>red-first: 실패 4/TC 4. 첫 오류 이름 AssertionError. Unhandled 0. skipped 0. todo 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 19 | V2 충족 · integration group-zero-members(085)·group-all-left(071)·group-solo-no-buy(072) 세 파일이 스텁 위에서 AssertionError 로 실패(Key 대조에서 먼저 멈춤. 대조 줄을 끄면 085 seed 실패·071 지우기 500·072 solo_notice 0개로 AssertionError) · V4 충족 · it 맨 앞 expectKeysEqualRegistry·expectMessagesEqual, 머리 주석에 uxkey: | skip: 공용 심볼 변경 없음(시험 파일과 support/b19-zero-world.ts 신규뿐) | 085 는 D1 한 가지만 남기고 Key 대조·나가기 전 07.group_page 대조군을 끄자 (가) B 의 나가기 500 에서 AssertionError. 072 의 부정 단언(구매 버튼 0개)은 solo_notice·invite_link 긍정 단언이 앞서 단독 green 이 되지 않음 | 테스트: integration_test/acceptance/fortune-calendar/group-zero-members.test.ts · group-all-left.test.ts · group-solo-no-buy.test.ts ← V2·V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 3/TC 3, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 20 | V2 충족 · integration kept-after-delete(065)·kept-peer-removed(066)·kept-unopened-deleted(067) 세 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · it 맨 앞 Key·문구 대조, 머리 주석에 uxkey: | skip: 공용 심볼 변경 없음(시험 파일과 support/b20-kept.ts 신규뿐) | 065·066 의 지우기 전 기록 대조군을 끄자 지우기 응답 500 에서 AssertionError. 부정 단언(남은 판 없음·기록 글자 없음)은 09.kept_area 1개 긍정 단언이 앞서 단독 green 이 되지 않음 | 테스트: integration_test/acceptance/fortune-calendar/kept-after-delete.test.ts · kept-peer-removed.test.ts · kept-unopened-deleted.test.ts ← V2·V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 3/TC 3, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 21 | V2 충족 · integration kept-after-leave-unconfirmed(075)·kept-leave-peer-removed(076)·kept-after-leave-confirmed(077)·kept-left-peer-removed(078) 네 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · it 맨 앞 Key 대조와 expectMessagesEqual(KEPT_PANEL_MESSAGES_KO, UXDR-0008) | skip: 시험 파일만 추가, 공용 심볼 변경 없음 | 대조 줄을 끄고 돌려 4건 모두 AssertionError(075·077 금지 조각 0개, 076 구매 id 빈 값, 078 나가기 전 동료 표시), TypeError 없음. 긍정 단언 여럿이 스텁 위에서 먼저 실패해 부정 단언만으로 green 이 되는 경로가 없음(대조군 제거 실행은 따로 하지 않음) | 테스트: integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts · kept-leave-peer-removed.test.ts · kept-after-leave-confirmed.test.ts · kept-left-peer-removed.test.ts ← V2·V4 — 케이스 4개 / 판정 순서 1·경계값 1·null 빈값 2·화면 동작 4 (도우미 support/b21-kept.ts 신규)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 4/TC 4, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 22 | V2 충족 · integration group-late-join-share(061)·group-pre-open-refund(064)·group-confirm-before-removal(068) 세 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 061·064 는 Key·문구, 068 은 GROUP_PAGE_MESSAGES_KO 문구를 it 맨 앞에서 대조 | skip: 시험 파일만 추가, 공용 심볼 변경 없음 | 대조 줄을 끄고 돌려 3건 모두 AssertionError(061·068 구매 id 빈 값, 064 금지 조각 0개), TypeError 없음 | 테스트: integration_test/acceptance/fortune-calendar/group-late-join-share.test.ts · group-pre-open-refund.test.ts · group-confirm-before-removal.test.ts ← V2·V4 — 케이스 3개 / 판정 순서 1·경계값 0·null 빈값 1·화면 동작 3 (도우미 support/b22-group-flow.ts 신규)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 3/TC 3, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 23 | V2 충족 · integration result-group-links(069)·group-non-korean-redirect(070)·group-new-year-buy(079)·refunded-hidden(080)·kept-all-left(086) 다섯 파일이 스텁 위에서 AssertionError 로 실패 · V4 충족 · 069·079·080·086 은 it 맨 앞 Key·문구 대조, 070 은 Key·문구 상수를 쓰지 않음 | skip: 시험 파일만 추가, 공용 심볼 변경 없음 | Key 대조 줄을 끄고 069·079·086·080 이 AssertionError 로만 떨어짐을 확인. 이때 080 에서 getGroupDeepView 스텁의 null 로 TypeError 를 한 번 잡아 `?.kind` 로 고침. 080 대조군과 금지 목록 생성을 빼면 환불 쪽 단언이 거의 통과해 대조군이 필요함을 확인. 모두 되돌림 | 테스트: integration_test/acceptance/fortune-calendar/result-group-links.test.ts · group-non-korean-redirect.test.ts · group-new-year-buy.test.ts · refunded-hidden.test.ts · kept-all-left.test.ts ← V2·V4 — 케이스 5개 / 화면 동작 5 (도우미 support/b23-kept.ts 신규)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 5/TC 5, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 24 | V2 충족 · integration weekly-view-record(044)·weekly-view-skip(045)·weekly-view-privacy(084) 세 파일이 스텁 위에서 AssertionError 로 실패 · V4 해당 없음(Key·메시지 상수를 쓰지 않음, 084 가 먼저 단언하는 것은 표 칸) | skip: 시험 파일만 추가, 공용 심볼 변경 없음 | 045 대조군 단언을 빼면 isLinkPreviewBot 단언에서 AssertionError 로 떨어짐을 확인. 044 행 단언 둘을 끄고 뒤 단언이 AssertionError 로 떨어짐을 확인. 모두 되돌림 | 테스트: integration_test/acceptance/fortune-calendar/weekly-view-record.test.ts · weekly-view-skip.test.ts · weekly-view-privacy.test.ts ← V2 — 케이스 3개 / 화면 동작 1·판정 순서 1·null 빈값 1 (도우미 support/b24-views.ts 신규)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 3/TC 3, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 25 | V1 충족 · 테스트 이름의 TC-ID 가 83개로 authors 와 같고 widget·golden 9개는 test/acceptance/fortune-calendar/, 나머지 74개는 integration_test/acceptance/fortune-calendar/ 에 있음(다른 층 TC-ID 를 적은 주석 두 곳을 고침) · V2 충족 · `corepack pnpm test test/acceptance integration_test/acceptance` 에서 fortune-calendar TC 83개 중 81개 실패·025·050 통과, 실패 81개 모두 AssertionError, 파일 수집 오류 0, skipped·todo 0. 전체 실패 83건 중 나머지 2건은 TASK-0d A9 가 적은 open-to-unlock env: 시험 둘(support-ux-copy·support-ux-registry) · V3 충족 · gate_verify.sh green(install·test --exclude acceptance·typecheck·lint·build), --exclude 실행 1293건 통과·acceptance 경로 0개 · V4 충족 · uxkey:/UXDR-000[5-8] 줄이 Key·메시지 상수를 쓰는 TC 파일마다 있음 · V5 충족 · diff 경로가 두 인수 테스트 디렉터리와 이 문서뿐. TC 046·047·054 는 integration weekly-revisit·yearly-revisit·revisit-mondays 세 파일이 AssertionError 로 실패 | skip: 시험 파일과 support/b25-revisit.ts 신규뿐 | 세 TC 모두 긍정 단언이 맨 앞이라 부정 단언 단독 green 위험이 없음 | 테스트: integration_test/acceptance/fortune-calendar/weekly-revisit.test.ts · yearly-revisit.test.ts · revisit-mondays.test.ts ← V2 — 케이스 3개 / 경계값 2·판정 순서 0·null 빈값 1·단위 변환 0·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>red-first: 실패 3/TC 3, 첫 오류 전부 AssertionError, Unhandled·skipped·todo 0 |
| 리뷰 수정 | V2 유지 · 사전 리뷰 확인필요 셋을 반영. TC-041·030 화면 흐름의 응답 대기를 삼키던 catch 를 5초 시한 assertion(answered·noticeShown)으로 바꿈. 동시 들어오기 대역 gatedCreator 에 timedOut 칸을 더하고 030 이 세 저장소마다 거짓을 단언. 030 가득 참 응답 본문은 테스트 계획대로 status 만 봄(toMatchObject) | skip: 시험 도우미에 칸 하나만 더했고 export 이름은 그대로 | 안 돌림: 스텁 위에서는 Key 대조와 앞선 단언이 먼저 실패해 새 대기 코드에 닿지 않음. 구현이 채워진 뒤에 처음 작동 | 테스트: integration_test/acceptance/fortune-calendar/group-request-idempotent.test.ts · group-full-members.test.ts (support/b15-groups.ts) ← V2 — 케이스 변동 없음(단언 3개 추가)<br>red-first: 3 failed / 3(038 포함), 첫 오류 모두 AssertionError, Unhandled·skipped·todo 0. 래퍼 green<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서가 읽은 입력은 task·brief 외에 `context/TASK-0b.md`(테스트 계획 원문 사본)와 impl/TASK-0a·impl/TASK-0d(형식과 사실 참고)와 지시문이 허용한 TASK-0d 지원 모듈 두 개입니다. 다른 TASK 파일과 `tasks/INDEX.md` 는 읽지 않았습니다. 구현 코드는 읽지 않았습니다(QA 오라클 격리).
- 재확인한 사실: `test/acceptance/fortune-calendar/` 에는 `env.test.tsx` 와 `support/shared.ts` 만 있습니다. `integration_test/acceptance/fortune-calendar/` 에는 `support/` 열두 모듈과 `env.test.ts` 및 `support-*.test.ts` 여덟 개가 있습니다. TASK-0a 스텁은 `apps/web/server/{fortune-calendar,groups,metrics}/`·`components/fortune-calendar/`·`app/api/{fortune-calendar,groups}/`·`scripts/ops/{weekly-revisit,yearly-revisit,revisit-mondays}.ts` 에 실재합니다. `FORTUNE_CALENDAR_GUARDED_ROUTES` 는 `guarded-routes.ts` 에 있습니다.
- device_manual TC(019·042·052·053)는 코드로 쓰지 않습니다. 테스트 계획의 TC 87개 가운데 이 4개를 뺀 83개가 `authors` 와 같습니다.
- 6절은 워커가 채웁니다.
- 착수 지점: 1a5b83f
- 오케스트레이터 결정(무인 워커, 로캘 목록 미결 사안): TASK-0a 대응표 10행은 켜진 로캘이 `ko` 하나라고 적었습니다. 켜진 로캘만 세면 "한국어가 아닌 지원 언어마다" 가 0개가 되어 050·051·070 이 아무것도 보지 않습니다. 그래서 `apps/web/i18n/config.ts` 의 `LOCALE_SETTINGS` 키에서 `ko` 를 뺀 여덟 개(en·ja·zh-hant·zh-hans·th·vi·id·ar)를 돌고, 페이지는 `params.locale` 을 직접 넘겨 렌더합니다(라우팅의 `enabled` 판정을 거치지 않음). 시험은 목록을 손으로 적지 않고 `LOCALE_SETTINGS` 에서 읽습니다. 골든 파일은 16개입니다.

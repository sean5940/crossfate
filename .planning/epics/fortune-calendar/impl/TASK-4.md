<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: draft
epic-key: fortune-calendar
task-id: TASK-4
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 이번 주·올해 상세 자리를 기간까지 맞는 구매로 판정하고 열어보기가 열람 시각과 스냅숏을 남긴 뒤에만 본문을 돌려준다

## 판정 요약

- 만드는 것: 여섯 batch 다. 모두 스텁의 몸체만 채우고 ADR-0006 6절 시그니처는 바꾸지 않는다.
  - batch 1은 본문을 만드는 유일한 길 `deep-content.ts`(`loadPeriodDeepBody`·`deepOutline`)다.
  - batch 2는 상세 자리 판정 `getPeriodDeepView`와 지난 기간 목록 `listBoughtPastPeriods`다.
  - batch 3은 열어보기 `openPeriodDeep`·`httpStatusOfPeriodOpen`과 route 다(week·year 갈래만).
  - batch 4·5는 `getMatchWeekView`(인수 TC-015)와 `getResultYearView`(인수 TC-020)다.
  - batch 6은 V4 호출 위치 검사를 소스를 읽어 세는 테스트로 만들고 V5 전체 게이트를 돈다.
- 지금 판정할 것:
  - (a) task 원문과 다르게 간다. task V2·V3·V4 는 `[static]` 으로 적혀 있다. V2·V3 의 실제 수단은 vitest 단위 테스트라 게이트 칸에 `unit` 을 적는다(TASK-3 문서 (d)와 같은 처리). V4 는 `rg` 출력을 사람이 보는 것으로 두지 않는다. task 에 없는 새 테스트 `deep-content-callers.test.ts` 를 batch 6에 만들어 `static` 으로 받는다. 이 파일이 `rg` 와 같은 패턴을 코드 줄에서 센다. PR 본문에는 task 가 요구한 `rg` 두 출력도 싣는다.
  - (b) task·ADR 이 정하지 않은 `group-deep` 열어보기 갈래다. TASK-13 이 대체한다. 이 task 의 `openPeriodDeep` 는 `group-deep` 입력에 `invalid_input`(400)을 돌려준다. 스텁의 `store_failed`(500)는 클라이언트에 다시 시도하라는 뜻으로 읽혀 거짓이다. TASK-3 이 `startPeriodPurchase` 의 `group-deep` 에 같은 선택을 했다(TASK-3 문서 A5). 코드 주석에 "TASK-13 이 이 줄을 대체한다" 를 적는다.
  - (c) 대상이 사라진 연 구매다. ADR-0006 2절 순서(`findPeriodPurchase` → `markOpened` → 스냅숏 → 본문)를 지키면 `markOpened` 뒤에 본문이 null 일 수 있다(궁합·결과를 지운 뒤 누른 경우). 이 task 는 순서를 지키고 이때 `openPeriodDeep` 가 `not_found`(404)를 돌려준다. 열람 시각은 이미 저장돼 그 구매자의 환불 기회가 사라지는 간극이 남는다. ADR-0001 `openReport` 는 `loadReportOutline` 으로 이 간극을 `markOpened` 앞에서 막는다. 같은 효과를 내려면 `deep-content.ts` 에 대상 존재만 보는 export 를 ADR 6절 밖에 더해 `markOpened` 앞에서 불러야 한다. 이 안은 채택하지 않았다. `week-leak-guard` 인수 테스트가 구매 없음·열기 전 경우의 `loadPeriodDeepBody` 읽기를 0회로 세는 점도 고려했다. `getPeriodDeepView` 는 같은 상황(스냅숏 없음 + 본문 null)에서 던진다. 두 곳 모두 근거(brief·리뷰·사용자 답) 없이 정한 실패 상태 기본값이다.
  - (d) 스냅숏 저장 실패는 삼킨다. ADR-0006 2절은 넣기가 실패했거나 이 결정 전 행이면 만들어 넣은 뒤 돌려준다고 적어 저장 실패를 허용된 상태로 둔다. 그래서 `putDeepSnapshot` 이 던져도 `getPeriodDeepView`·`openPeriodDeep` 는 서버 로그에 메시지만 남기고 만든 본문을 돌려준다. 열람 시각 저장(`markOpened`)이 실패한 경우만 `store_failed` 다. 사전은 결정론이라 다음 요청이 같은 문자열을 다시 만든다.
  - (e) 스냅숏 저장 호출의 시각 인자는 구매 행의 열람 시각(`openedAt`)이다. `getPeriodDeepView` 는 시계를 받지 않으므로 뷰와 열어보기가 같은 값을 쓴다.
- 남은 위험:
  - `parsePaidMarker` 가 TASK-7 전까지 스텁(null)이라 뷰의 `paid` 는 운영에서 늘 null 이다. 표지 해석 규칙은 단위 테스트에서 `./products` 대역으로만 확인한다.
  - 같은 스텁을 쓰는 인수 테스트 열 개 안팎(`week-leak-guard`·`week-past-weeks`·`refunded-hidden`·`week-purchase-scope` 등)이 스텁 위 통과에서 실제 구현 위 통과로 바뀐다. V1 이 요구하는 것은 TC-015·020 둘이다. 같은 명령에서 다른 파일이 새로 빨개지면 batch 를 멈추고 원인을 본다. 스텁에 기대 통과하던 단언이 원인이면 task 밖이라 인수 테스트를 고치지 않고 보고한다.
  - 이 세션은 Bash 가 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. graphify MCP 도 worktree hook 으로 막혔다. 4절을 손으로 대조했다. 워커가 첫 batch 전에 `python3 ~/.ai-config/scripts/verify_gate_mapping.py fortune-calendar TASK-4` 를 돌려 `GATE_MAPPING=green` 을 확인한다.
  - V1 의 기준 시각은 KST 이고 실행기 시간대가 달라도 같아야 한다. 뷰는 `kstWeekKey`·`kstYear` 만 쓰고 `Date` 로컬 메서드를 쓰지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0a.md` 2.2(ADR-0006 2절)·3.2(6절)와 `context/TASK-0b.md` 의 TC-fortune-calendar-015·020 이다. 스텁 시그니처는 6절과 글자까지 같아 바꾸지 않는다. 더하는 export 는 route 가 쓰는 입력 검사 `isPeriodOpenInput`(ADR-0001 `isOpenInput` 과 같은 자리)과 스냅숏 도우미 `resolvePeriodBody`(A6) 둘뿐이다.
- A2: 인수 테스트가 기대하는 모양이다(파일을 읽어 확인했다).
  - TC-015(`week-content-stable.test.ts`)는 `getMatchWeekView(matchId, at, undefined, { store })` 로 부른다. `deps` 에는 `store` 만 있다. 사람 출처는 모듈 대체한 `getPersonSource()` 이고 기준 시각은 인자 `at` 이다. 그러므로 뷰는 `getNow()`·`isPhaseReleased()`·소유 쿠키를 읽지 않는다.
  - TC-020(`year-boundary.test.ts`)은 `getResultYearView("r-x", at)` 를 `deps` 없이 부른다. 구매 저장소는 `getPurchaseStore()` 모듈 대체이고 사람은 `getPersonSource()` 대체다. 그러므로 `deps` 를 뺀 경우 `getPurchaseStore()` 를 `@/server/purchases/purchase-store` 에서 import 해 부른다. 다른 경로로 저장소를 만들면 대체가 걸리지 않는다.
  - `week-leak-guard`(TC-004)는 `vi.spyOn(deepContent, "loadPeriodDeepBody")` 로 읽기를 센다. 구매 없음·결제 확인 전·환불됨·열기 전 경우의 페이지와 route 응답에서 0회여야 한다. 그래서 `not_bought`·`pre_open` 판정과 구매 없음·`not_openable` 열어보기는 본문 함수를 부르지 않는다.
  - `openPeriodDeep` 의 `deps` 는 인수 테스트가 `{ store, clock, owners, groups }` 네 칸을 모두 준다. week·year 갈래는 `owners`·`groups` 를 쓰지 않는다.
- A3: 상세 자리 판정은 `findPeriodPurchase` 한 번이다. 결제 확인 전 행과 환불된 행(열람 시각이 있어도)은 이 메서드가 null 을 내므로 `not_bought` 다. 환불 처리 중 행(`refundClaimedAt` 만 있고 열람 시각 없음)은 `findPeriodPurchase` 가 돌려주고 `pre_open` 이다. 뷰는 방어로 `refundedAt !== null` 인 행도 `not_bought` 로 본다. 저장소 계약이 이미 거르지만 판정이 저장소 구현 하나에 기대지 않게 하려는 것이다.
- A4: 본문 만들기다. `week-deep` 은 `getPersonSource().pair(subjectId)` 로 짝을 읽어 `weeklyDeepSections(pair, subjectId, periodKey)` 를 부른다. `year-deep` 은 `getPersonSource().person(subjectId)` 로 사람을 읽어 `yearDeepSections(person, Number(periodKey))` 를 부른다. 짝·사람이 없거나 기간 키가 꼴에 안 맞으면(`isWeekKey`·`isYearKey` 가 아니면) null 이다. 두 섹션 함수를 import 하는 곳은 `deep-content.ts` 하나다(V4).
- A5: 스냅숏은 `JSON.stringify(PeriodDeepBody)` 한 문자열이다. 읽을 때 `JSON.parse` 가 던지거나 `product` 가 요청과 다르면 없는 것으로 보고 다시 만든다. 이때 다시 넣지는 않는다. `putDeepSnapshot` 은 `on conflict do nothing` 이라 덮어쓰지 못하고 깨진 스냅숏을 고치는 일은 이 task 밖이다.
- A6: 스냅숏을 읽거나 만들어 넣는 로직은 `period-deep-view.ts` 의 export 도우미 `resolvePeriodBody(store, purchase, input)`(반환 `PeriodDeepBody | null`)에 둔다. `open-period-deep.ts` 가 `markOpened` 성공 뒤 이 도우미를 쓴다. `loadPeriodDeepBody` 를 부르는 파일은 `deep-content.ts`(정의)·`period-deep-view.ts`·`open-period-deep.ts`(도우미 경유)로 ADR 그대로다.
- A7: 뷰 함수는 로캘·단계 표지·소유 쿠키를 보지 않는다. 한국어 판정과 `isPhaseReleased` 는 페이지(TASK-6·8)가 뷰를 부르기 전에 한다(ADR-0006 2절 페이지 조립). 궁합·결과가 없으면 null 을 돌려주고 구매 저장소는 읽지 않는다.
- A8: 고른 지난 기간 인자(`query.week`·`query.year`)는 꼴이 맞고(`isWeekKey`·`isYearKey`) 지난 기간 목록에 있을 때만 `selected` 를 만든다. 지금 기간은 목록에 없으므로 `selected` 는 null 이다.
- A9: `paid` 는 `parsePaidMarker(query.paid)` 가 낸 표지가 `current` 나 `selected` 의 기간과 같고 그 자리의 `kind` 가 `pre_open`·`opened` 일 때만 값이다(`week` 표지는 주 키로 `year` 표지는 연도로 견준다). `group`·`kept` 표지는 이 뷰에서 null 이다.
- A10: 이 task 는 새 화면을 띄우지 않는다. 컨테이너 대안 판정은 해당 없음이다(화면 컴포넌트는 TASK-5).
- A11: `markOpened` 의 조건부 갱신 의미(ADR-0001)와 `/api/open-step/open`·`getReportView` 는 바꾸지 않는다. 이 task 는 `markOpened` 를 한 번 부르는 쪽이다.

## 2. 영향 파일

신규 파일의 디렉터리(`apps/web/server/fortune-calendar/`·`apps/web/app/api/fortune-calendar/open/`)는 실재를 확인했다. qmd codebase 인덱스가 worktree 경로를 내지 않아 모든 파일을 worktree 에서 직접 읽어 확인했다. 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/fortune-calendar/deep-content.ts` | 수정 | `loadPeriodDeepBody`(week·year)와 `deepOutline`(세 상품 목차)을 스텁에서 채운다. `loadGroupDeepBody` 는 TASK-12 라 손대지 않는다 | read |
| `apps/web/server/fortune-calendar/deep-content.test.ts` | 신규 | 본문이 `weeklyDeepSections`·`yearDeepSections` 결과와 같은지 · 사람·짝 없음과 꼴 틀림이 null 인지 · 목차 세 상품 | read |
| `apps/web/server/fortune-calendar/period-deep-view.ts` | 수정 | `getPeriodDeepView` 세 갈래와 스냅숏 우선 · `listBoughtPastPeriods` · 도우미 `resolvePeriodBody` | read |
| `apps/web/server/fortune-calendar/period-deep-view.test.ts` | 신규 | V2 단위 테스트(메모리 저장소와 `./deep-content` 대역) | read |
| `apps/web/server/fortune-calendar/open-period-deep.ts` | 수정 | `openPeriodDeep` week·year 갈래 · `httpStatusOfPeriodOpen` · 입력 검사 `isPeriodOpenInput` | read |
| `apps/web/server/fortune-calendar/open-period-deep.test.ts` | 신규 | V3 단위 테스트(상태 코드 여섯 · 오류 응답 본문 없음 · 열람 시각 불변) | read |
| `apps/web/app/api/fortune-calendar/open/route.ts` | 수정 | 요청 본문을 읽어 `openPeriodDeep` 에 넘기고 `httpStatusOfPeriodOpen` 으로 답한다 | read |
| `apps/web/app/api/fortune-calendar/open/route.test.ts` | 신규 | 본문이 JSON 이 아니면 서비스를 부르지 않고 400 · 쿠키 헤더 전달 · 상태 코드 | read |
| `apps/web/server/fortune-calendar/match-week-view.ts` | 수정 | `getMatchWeekView` 를 스텁(null)에서 채운다 | read |
| `apps/web/server/fortune-calendar/match-week-view.test.ts` | 신규 | 필드 값 · 고른 지난 주 규칙 · `paid` 규칙 | read |
| `apps/web/server/fortune-calendar/result-year-view.ts` | 수정 | `getResultYearView` 를 스텁(null)에서 채운다 | read |
| `apps/web/server/fortune-calendar/result-year-view.test.ts` | 신규 | 필드 값 · 고른 지난해 규칙 · `paid` 규칙 · 1월 1일 경계 | read |
| `apps/web/server/fortune-calendar/deep-content-callers.test.ts` | 신규 | V4 를 소스를 읽어 세는 `static` 검사로 만든다(판정 (a)) | read |

**손대지 말 것** (읽기만 한다)
- `apps/web/server/open-step/open-report.ts`·`report-content-source.ts`·`report-access.ts`와 `apps/web/app/api/open-step/open/route.ts`. ADR-0001 열어보기·리포트 판정이고 이 task 의 회귀 경계다. `OpenReportErrorCode` 는 타입으로만 가져온다.
- `apps/web/server/purchases/*`(TASK-3 이 채운 저장소). `markOpened` 조건부 갱신 의미와 `findPeriodPurchase` 고르기 규칙은 그대로 쓴다.
- `apps/web/server/fortune-calendar/products.ts` 의 `PaidMarker`·`parsePaidMarker` 스텁(TASK-7 몫)과 `weekly-content.ts`·`year-content.ts`·`weekly-basis.ts`·`kst-period.ts`·`person-source.ts`·`ownership.ts`(부르기만 한다).
- 인수 테스트(`test/acceptance`·`integration_test/acceptance`) 전부와 `loadGroupDeepBody`·`group-deep` 갈래(TASK-12·13).

## 3. Commit 로드맵

검증 칸의 명령은 모두 이 한 줄이다. 테스트 러너를 직접 부르지 않는다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-3`. 커밋 끝에 `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` 를 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 기간 상세 본문을 만드는 길과 목차를 채움 | `apps/web/server/fortune-calendar/deep-content.ts` `apps/web/server/fortune-calendar/deep-content.test.ts` | 새 테스트 `deep-content.test.ts`(결함 종류: null 빈값). `gate_verify.sh` 한 줄. 커밋 `feat: 기간 상세 본문을 만드는 길에 이번 주·올해 본문과 목차를 채움` |
| 2 | 상세 자리 판정과 지난 기간 목록을 채움 | `apps/web/server/fortune-calendar/period-deep-view.ts` `apps/web/server/fortune-calendar/period-deep-view.test.ts` | 새 테스트 `period-deep-view.test.ts`(판정 순서·null 빈값). `gate_verify.sh` 한 줄. 커밋 `feat: 이번 주·올해 상세 자리를 구매 기간까지 맞춰 판정하고 열람 스냅숏을 우선해 돌려줌` |
| 3 | 열어보기가 열람 시각과 스냅숏을 남긴 뒤 본문을 돌려줌 | `apps/web/server/fortune-calendar/open-period-deep.ts` `apps/web/server/fortune-calendar/open-period-deep.test.ts` `apps/web/app/api/fortune-calendar/open/route.ts` `apps/web/app/api/fortune-calendar/open/route.test.ts` | 새 테스트 `open-period-deep.test.ts`·`route.test.ts`(판정 순서·null 빈값). `gate_verify.sh` 한 줄. 커밋 `feat: 이번 주·올해 열어보기가 열람 시각을 남긴 뒤에만 본문을 돌려주게 함` |
| 4 | 궁합 페이지 이번 주 값을 한 함수로 돌려줌 | `apps/web/server/fortune-calendar/match-week-view.ts` `apps/web/server/fortune-calendar/match-week-view.test.ts` | 새 테스트 `match-week-view.test.ts`(경계값·판정 순서). 인수 TC-015 통과(V1). `gate_verify.sh` 한 줄. 커밋 `feat: 궁합 페이지가 이번 주 영역과 지난 주 목록을 뷰 함수 하나로 받게 함` |
| 5 | 결과 페이지 올해 값을 한 함수로 돌려줌 | `apps/web/server/fortune-calendar/result-year-view.ts` `apps/web/server/fortune-calendar/result-year-view.test.ts` | 새 테스트 `result-year-view.test.ts`(경계값·판정 순서). 인수 TC-020 통과(V1). `gate_verify.sh` 한 줄. 커밋 `feat: 결과 페이지가 올해 영역과 지난해 목록을 뷰 함수 하나로 받게 함` |
| 6 | 본문 함수 호출 위치 검사와 전체 회귀 | `apps/web/server/fortune-calendar/deep-content-callers.test.ts` | 새 테스트(소스를 읽어 호출 위치를 센다 · V4). V5 다섯 명령은 `gate_verify.sh` 한 줄이 순서대로 돈다. 커밋 `test: 기간 상세 본문 함수를 부르는 곳이 정해진 파일뿐인지 소스를 읽어 검사함` |

batch 별 구현 메모(파일당 200줄 안 · 한 batch 다섯 파일 안)

- batch 1
  - `loadPeriodDeepBody` 는 입력 꼴 검사(A4) → 사람 출처 읽기 → 섹션 함수 호출 차례다. 던지는 오류는 가리지 않는다. 부른 쪽이 `store_failed` 로 바꾼다.
  - `deepOutline` 은 `week-deep` → `WEEK_DEEP_SECTION_TITLES` · `year-deep` → `YEAR_DEEP_SECTION_TITLES` · `group-deep` → `GROUP_DEEP_SECTION_TITLES`(`@/server/groups/group-deep-content`)다. 값 import 라 순환이 없는지 `typecheck` 로 본다.
  - 테스트는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 와 `./person-source` 의 `getPersonSource` 대역 하나만 쓴다. 인물 값은 `weekly-content.test.ts` 의 `PAIR_X` 와 같은 값을 파일 안에서 만든다.
- batch 2
  - `getPeriodDeepView` 는 `deps ?? { store: getPurchaseStore() }` → `findPeriodPurchase` → A3 판정 차례다. `not_bought.contents` 와 `pre_open.toc` 는 `deepOutline(product)` 이다.
  - `opened` 는 `resolvePeriodBody` 가 처리한다. `getDeepSnapshot` 값이 A5 를 통과하면 그 JSON 을 쓴다. 아니면 `loadPeriodDeepBody` 로 만들고 null 이면 null 을 돌려준다. 만들었으면 `putDeepSnapshot(purchase.id, JSON.stringify(body), openedAt)` 를 부른다(실패는 로그만 · 판정 (d)). 도우미가 null 이면 뷰는 던진다(판정 (c)).
  - `listBoughtPastPeriods` 는 `listPeriodPurchases({ product, subjectId, viewerResultId })` 에서 `paymentConfirmedAt !== null` 이고 `refundedAt === null` 이고 `!isCurrentPeriod(product, periodKey, now)` 인 행의 `periodKey` 를 모은다. 기간 내림차순에 같은 기간은 하나다. 저장소가 이미 기간 내림차순이지만 이 함수가 그 정렬을 가정하지 않는다.
  - `group-deep` 입력(`viewerResultId` 포함)도 같은 규칙으로 처리한다. `refunded-hidden` 인수 테스트가 이 형태로 부른다. 그룹 판정은 TASK-12 라 그 이상은 하지 않는다.
- batch 3
  - `openPeriodDeep` 차례는 이렇다. 입력 검사(`isPeriodOpenInput`·상품·기간 키 꼴. week 는 `isWeekKey` · year 는 `isYearKey` · group-deep 은 판정 (b)) → `findPeriodPurchase`(null 이면 `not_found`) → `markOpened`(`not_openable` 이면 그대로) → `resolvePeriodBody`(null 이면 `not_found` · 판정 (c)) → `{ status: "opened", body }`. 접근 판정은 없다(링크를 가진 누구나 · ADR-0006 2절). 던지면 서버 로그에 오류 메시지만 남기고 `store_failed` 로 낸다. 본문은 로그에 싣지 않는다(ADR-0001 `openReport` 와 같다).
  - `opened` 와 `already_opened` 는 같은 길이라 둘 다 스냅숏 우선으로 같은 문자열을 받는다. `httpStatusOfPeriodOpen` 은 `opened` → 200 이고 오류는 `invalid_input` 400 · `forbidden` 403 · `not_found` 404 · `not_openable` 409 · `store_failed` 500 이다. 오류 결과 객체는 `{ status: "error", code }` 뿐이라 `body` 칸이 없다.
  - route 는 `request.clone().json().catch(() => null)` 로 읽어 `isPeriodOpenInput` 이 아니면 서비스를 부르지 않고 `invalid_input` 과 400 으로 답한다. 맞으면 `openPeriodDeep(body, request.headers.get("cookie"))` 를 부른다. 단계 표지는 보지 않는다(ADR-0008 2절 · task N절).
- batch 4·5
  - `getMatchWeekView` 는 짝이 없으면 null 이다. 있으면 `week = kstWeekKey(now)` → `current = getPeriodDeepView({ product: "week-deep", subjectId: matchId, periodKey: week }, resolved)` → `pastWeeks = listBoughtPastPeriods(...)` → `selected`(A8) → `paid`(A9) 차례다. 값은 `weekRange = formatWeekRangeKo(week)` · `line = weeklyLine(computeWeeklyBasis(pair, week))` · `nextChange = nextChangeMonday(now)` · `yearMatch = { year: kstYear(now), line: yearMatchLine(pair, kstYear(now)) }` 이다.
  - `getResultYearView` 는 사람이 없으면 null 이다. 있으면 `year = kstYear(now)` · `fortune = yearFortune(person, year)` · `nextChangeYear = nextNewYear(now)` 이고 `current` 의 `periodKey` 는 `String(year)` 이며 `pastYears = pastPeriods.map(Number)` 다.
  - 두 뷰 모두 `deps` 를 한 객체로 풀어 `getPeriodDeepView`·`listBoughtPastPeriods` 에 같이 넘긴다.
- batch 6
  - 검사는 `apps/web` 아래 비테스트 `.ts`·`.tsx`(`node_modules`·`.next`·`.open-next` 제외)를 읽는다. 주석 줄(`//`·`*`·`/*` 로 시작)을 뺀 줄에서 센다. `loadPeriodDeepBody` 가 든 파일 집합이 `deep-content.ts`·`period-deep-view.ts`·`open-period-deep.ts` 이고 `weeklyDeepSections|yearDeepSections` 를 `import` 하는 줄이 든 파일이 `deep-content.ts` 하나라고 단언한다. 소스 읽기는 테스트 코드라 `node:fs` 를 써도 된다(Workers 런타임 규칙은 서버 코드 대상).
  - 마지막에 `gate_verify.sh` 한 줄이 V5 다섯 명령을 돈다. 통과 출력과 task V4 의 `rg` 두 출력(PR 본문용)은 6절에 옮긴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `integration_test/acceptance/fortune-calendar/week-content-stable.test.ts` 의 TC-015. 세 기준 시각 × 두 번 `getMatchWeekView(…, { store })` 에서 `line`·`reading`·`dateCourse.text` 가 한 가지씩이고 연 구매 `current.body` 여섯이 같다 | V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-015·020 이 통과한다. 세 기준 시각 × 두 번의 `getMatchWeekView` 와 `weeklyDeepSections` 결과가 같고 2026-12-31T14:59:59Z·15:00:00Z 의 `getResultYearView().year` 가 2026·2027 이다. |
| V1 | 5 | integration | `year-boundary.test.ts` 의 TC-020. `getResultYearView("r-x", at)` 의 `year` 가 2026·2027 | V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-015·020 이 통과한다. 세 기준 시각 × 두 번의 `getMatchWeekView` 와 `weeklyDeepSections` 결과가 같고 2026-12-31T14:59:59Z·15:00:00Z 의 `getResultYearView().year` 가 2026·2027 이다. |
| V2 | 2 | unit | `period-deep-view.test.ts` 의 `getPeriodDeepView`. 구매 없음·결제 확인 전·환불됨·열람 시각 있는 환불됨은 `not_bought`. 열기 전·환불 처리 중은 `pre_open`. 연 구매는 `opened`. `not_bought`·`pre_open` 결과의 `JSON.stringify` 에 대역 본문 조각 0건. 스냅숏이 있으면 `./deep-content` 대역이 다른 본문을 내도 스냅숏을 돌려주고 대역 호출 0회. 없으면 만들어 `getDeepSnapshot` 에 넣은 뒤 돌려준다 | V2 [static]: 새 비인수 단위 테스트가 메모리 저장소로 `getPeriodDeepView` 세 갈래(구매 없음·결제 확인 전·환불됨(열람 시각 있음 포함) → `not_bought`, 열기 전·환불 처리 중 → `pre_open`, 연 구매 → `opened`)를 확인하고 `not_bought`·`pre_open` 결과를 `JSON.stringify` 한 문자열에 본문 조각이 0건이다. 스냅숏이 있으면 사전 대신 스냅숏을 돌려주고(사전을 바꾼 대역으로 확인) 없으면 넣은 뒤 돌려준다. |
| V2 | 2 | unit | 같은 파일의 `listBoughtPastPeriods`. 지금 기간·결제 확인 전·환불됨은 제외 · 환불 처리 중은 포함 · 최근부터 · 같은 기간은 하나 · `year-deep` 도 같다 | V2 [static]: 새 비인수 단위 테스트가 메모리 저장소로 `getPeriodDeepView` 세 갈래(구매 없음·결제 확인 전·환불됨(열람 시각 있음 포함) → `not_bought`, 열기 전·환불 처리 중 → `pre_open`, 연 구매 → `opened`)를 확인하고 `not_bought`·`pre_open` 결과를 `JSON.stringify` 한 문자열에 본문 조각이 0건이다. 스냅숏이 있으면 사전 대신 스냅숏을 돌려주고(사전을 바꾼 대역으로 확인) 없으면 넣은 뒤 돌려준다. |
| V3 | 3 | unit | `open-period-deep.test.ts`. 성공 200 · 두 번째 호출 `already_opened` 200(둘째 `clock` 을 늦춰도 `snapshot(id).openedAt` 불변) · 잘못된 입력 400(상품 이상·`subjectId` 빈 값·월요일 아닌 주 키·네 자리 아닌 연도·`group-deep`) · 구매 없음 404(결제 확인 전·환불됨 포함 · 본문 대역 호출 0회) · 환불 처리 중 409 · `markOpened`·`findPeriodPurchase` 실패 500. 오류 결과의 `JSON.stringify` 에 `"body"` 가 없다 | V3 [static]: 새 비인수 단위 테스트가 `openPeriodDeep` 의 성공·`already_opened`·잘못된 입력·구매 없음·열 수 없음(환불 처리 중)·저장 실패를 200·200·400·404·409·500 으로 확인하고 오류 응답에 `body` 칸이 없음을 확인하고 통과한다. 두 번째 열어보기가 열람 시각을 바꾸지 않는다. |
| V3 | 3 | unit | `route.test.ts`. 본문이 JSON 이 아니거나 객체가 아니면 서비스 호출 0회에 400 `invalid_input`. 맞는 본문이면 쿠키 헤더를 넘기고 `httpStatusOfPeriodOpen` 의 상태로 답한다 | V3 [static]: 새 비인수 단위 테스트가 `openPeriodDeep` 의 성공·`already_opened`·잘못된 입력·구매 없음·열 수 없음(환불 처리 중)·저장 실패를 200·200·400·404·409·500 으로 확인하고 오류 응답에 `body` 칸이 없음을 확인하고 통과한다. 두 번째 열어보기가 열람 시각을 바꾸지 않는다. |
| V4 | 6 | static | `deep-content-callers.test.ts`(주석 줄을 뺀 코드 줄에서 센다)가 `loadPeriodDeepBody` 호출 위치와 `weeklyDeepSections`·`yearDeepSections` import 위치를 단언한다. 같은 패턴의 `rg` 두 출력을 PR 본문에 싣는다 | V4 [static]: `rg -n "loadPeriodDeepBody" apps/web --glob '!**/*.test.*'` 의 호출 위치가 `deep-content.ts`(정의)·`period-deep-view.ts`·`open-period-deep.ts` 뿐이고 `rg -n "weeklyDeepSections\|yearDeepSections" apps/web --glob '!**/*.test.*'` 의 import 가 `deep-content.ts` 하나뿐이다(ADR-0006 3절 리스크 첫 행). 두 출력을 PR 본문에 싣는다. |
| V5 | 6 | static | `gate_verify.sh` 한 줄이 `corepack pnpm install --frozen-lockfile --prefer-offline` · `corepack pnpm test --exclude '**/acceptance/**'` · `corepack pnpm typecheck` · `corepack pnpm --filter @crossfate/web lint` · `corepack pnpm build` 를 이 순서로 돌려 종료 코드 0 | V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline` · `corepack pnpm test --exclude '**/acceptance/**'` · `corepack pnpm typecheck` · `corepack pnpm --filter @crossfate/web lint` · `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

배정 근거: V1 은 구매·사람 저장소를 대체한 서버 모듈을 실제 협력자로 돌리는 인수 테스트라 `integration` 이다. V2·V3 는 메모리 저장소와 모듈 대역 한 개로 닿는 판정이라 `unit` 이다. 화면이 없어 `widget`·`device` 는 해당 없다. V4 는 검사가 없으면 만든다는 규칙(`verification-gates.md` static 칸)에 따라 batch 6이 검사를 만든다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in 이다. graphify skip 사유는 worktree 에 `.planning/graphify-out/graph.json` 이 없고 MCP 가 hook 으로 막힌 것이다. 대신 Grep 으로 확인했다. `getPeriodDeepView`·`listBoughtPastPeriods`·`getMatchWeekView`·`getResultYearView`·`openPeriodDeep`·`httpStatusOfPeriodOpen`·`deepOutline` 의 `apps/web` 비테스트 호출자는 위 여섯 파일 자신뿐이다. 같은 Grep 이 인수 테스트 12개 파일에서 43건을 찾았으므로 0건 결과가 검색 실패가 아니라는 대조가 된다. 인수 테스트 호출자가 다섯을 넘지만 시그니처를 바꾸지 않아 호환성 전략이 따로 필요 없다. 새로 더하는 export `isPeriodOpenInput`·`resolvePeriodBody` 의 호출자는 이 task 안뿐이다.
- 리스크: 스텁 위 통과가 실제 구현 위 통과로 바뀌며 인수 테스트 열 개 안팎이 새로 돈다. 대응은 batch 4·5 게이트 출력을 파일별로 읽는 것이다. TC-015·020 밖 실패는 원인을 6절에 적어 보고한다. 스텁에 기댄 단언을 고치려고 인수 테스트를 편집하지 않는다.
- 리스크: 본문 누출이다. `not_bought`·`pre_open` 에 본문 조각이 한 글자라도 들면 REQ-004 위반이다. 대응은 타입이 두 갈래에 본문 칸을 두지 않는 것이다. V2 가 `JSON.stringify` 로 조각 0건을 지키고 `week-leak-guard` 가 `loadPeriodDeepBody` 읽기 0회를 지킨다. 뷰·열어보기에서 본문 호출은 `opened` 확정 뒤 한 곳(`resolvePeriodBody`)에서만 한다.
- 리스크: 스냅숏과 사전의 어긋남이다. 스냅숏이 있는 구매는 사전이 바뀐 뒤에도 연 때의 문자열을 내야 한다(REQ-008·019). 대응은 V2 의 대역 시험이다. 스냅숏이 없는 옛 행은 지금 사전으로 만들어 넣고 그 뒤로 고정한다(ADR-0006 2절).
- 리스크: 시간대다. 대응은 `kstWeekKey`·`kstYear`·`nextChangeMonday`·`nextNewYear` 만 쓰는 것이다. 단위 테스트는 주 경계(일요일 23:59:59 KST 와 월요일 00:00:00 KST)와 연 경계를 UTC 기준 `Date` 로 만든다. V1 이 같은 경계를 실행기 시간대 두 개로 본다.
- 트레이드오프: 본문을 `markOpened` 뒤에 만들어 환불 기회 간극이 남는다(판정 (c)). ADR 순서와 `week-leak-guard` 를 지키는 대가다. 대상이 지워지는 일은 드물고 이때 사용자가 보는 것은 404 다.
- 트레이드오프: 스냅숏 저장 실패를 삼키면 같은 구매가 사전이 바뀐 뒤 다른 문자열을 만들 수 있다(판정 (d)). 사전은 결정론이고 이 task 범위에서 사전은 바뀌지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 이 batch 에 매핑된 V 없음(V2~V5 의 바탕). 본문 만들기·목차 판정은 게이트 `gate_verify.sh` green(test·typecheck·lint·build 5/5) | skip: export 심볼의 시그니처를 바꾸지 않았다(스텁 몸체만 채움). worktree 에서 graphify MCP 가 hook 으로 막혀 있다. 호출자는 impl 문서 5절의 Grep 확인을 따른다 | 주 키 꼴 검사 줄(`isWeekKey`)을 지우고 게이트를 돌림 → red: `deep-content.test.ts` 의 "월요일이 아닌 주 키는 사람 출처를 읽지 않고 null 이다"가 `expect(body).toBeNull()` 에서 실패(본문 객체가 나옴). 줄을 되살린 뒤 `isWeekKey(` 1건 확인 | - 테스트: apps/web/server/fortune-calendar/deep-content.test.ts ← V2·V3·V4 의 바탕(본문 길) — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 7·화면 동작 0 (null 빈값 7 = 지워짐 2 + 양성 대조 2 + 스텁이 돌려주던 빈 목차를 막는 목차 3)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 목차 셋은 상품마다 사전이 달라 나누어 둠<br>- 모킹: 사람 출처 `getPersonSource` 하나(대체 협력자 1개, 상한 안)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit apps/web/server/fortune-calendar/period-deep-view.test.ts (구매 없음·결제 확인 전·환불됨 -> not_bought, 열기 전·환불 처리 중 -> pre_open, 연 구매 -> opened, not_bought·pre_open 의 JSON 에 대역 본문 조각 0건, 스냅숏 우선과 만들어 넣기, 목록 규칙 전부). `gate_verify.sh` green(5/5) | skip: 기존 export 시그니처 변경 없음(스텁 몸체만 채움). 새 export `resolvePeriodBody` 의 호출자는 이 task 안뿐. worktree 에서 graphify MCP 가 hook 으로 막혀 호출하지 못했다 | `pre_open` 분기 조건(`openedAt === null`)을 `=== undefined` 로 되돌려 게이트를 돌림 -> red: "열기 전 구매는 열기 전이고 목차만 있고 본문 조각이 없다"와 "환불 처리 중인 구매는 열람 시각이 없으면 열기 전이다" 둘 실패(`opened` 가 나오고 본문 함수를 읽음). 조건을 되살린 뒤 `openedAt === null` 1건 확인 | - 테스트: apps/web/server/fortune-calendar/period-deep-view.test.ts ← V2 — 케이스 16개 / 경계값 6·단위 변환 0·판정 순서 5·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응. 마지막 새해 경계 케이스는 직전과 직후를 한 쌍으로 묶어 한 시나리오로 셈<br>- 모킹: `./deep-content` 의 `loadPeriodDeepBody` 하나(대체 협력자 1개, 상한 안). 구매 저장소는 메모리 구현이라 대체가 아님<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · unit apps/web/server/fortune-calendar/open-period-deep.test.ts + apps/web/app/api/fortune-calendar/open/route.test.ts (성공 200 · 두 번째 호출 200 이고 늦은 시계에도 `openedAt` 불변 · 잘못된 입력 400 넷 · 구매 없음·결제 확인 전·환불됨 404 · 환불 처리 중 409 · `markOpened`·`findPeriodPurchase` 실패 500 · 오류 응답 JSON 에 `"body"` 없음 · route 의 400 둘과 쿠키 전달과 상태 코드). `gate_verify.sh` 마지막 실행 green(5/5, 되살린 코드 기준) | skip: 기존 export 시그니처 변경 없음. 새 export `isPeriodOpenInput` 의 호출자는 `open-period-deep.ts`·`route.ts` 둘뿐. worktree 에서 graphify MCP 가 hook 으로 막혀 호출하지 못했다 | `markOpened` 뒤의 `not_openable` 분기 줄을 지우고 게이트를 돌림 -> red: "환불 처리 중인 구매는 409 이고 열람 시각을 저장하지 않고 본문 함수를 읽지 않는다"가 `expected 200 to be 409` 로 실패(타입 검사·빌드도 `openedAt` 이 없다며 실패). 줄을 되살린 뒤 `not_openable` 3건 확인하고 게이트 green 재확인 | - 테스트: apps/web/server/fortune-calendar/open-period-deep.test.ts ← V3 — 케이스 17개 / 경계값 0·단위 변환 0·판정 순서 9·null 빈값 8·화면 동작 0<br>- 테스트: apps/web/app/api/fortune-calendar/open/route.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 21개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 21개 = 케이스 21개, 모두 V·결함 종류 대응. 구매 없음·결제 확인 전·환불됨 404 셋은 저장소가 행을 거르는 조건이 달라 나눠 둠<br>- 모킹: 본문 대역 `loadPeriodDeepBody`(open-period-deep.test.ts), 서비스 `openPeriodDeep`(route.test.ts) 각 1개(상한 안)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(TC-015) 충족 · integration integration_test/acceptance/fortune-calendar/week-content-stable.test.ts 통과(인수 명령은 같은 파일 하나로 좁혀 확인. 전체 실행은 출력이 잘려 TC-015 줄이 안 보였다). `gate_verify.sh` green(5/5). V1 의 TC-020 은 batch 5 몫 | skip: 기존 export 시그니처 변경 없음(스텁 몸체만 채움). worktree 에서 graphify MCP 가 hook 으로 막혀 호출하지 못했다 | 고른 주 규칙(`pastWeeks.includes(picked)`)을 지우고 `paid` 판정의 `view.kind !== "not_bought"` 를 `true` 로 바꿔 게이트를 돌림 -> red: "이번 주를 고르면 목록에 없으므로 selected 가 null 이다"·"산 적 없는 지난 주를 고르면 selected 가 null 이다"·"표지가 가리키는 주가 구매 없음이면 paid 가 null 이다" 셋 실패. 두 줄을 되살린 뒤 grep -c 2건 확인 | - 테스트: apps/web/server/fortune-calendar/match-week-view.test.ts ← V1 — 케이스 14개 / 경계값 2·단위 변환 0·판정 순서 9·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 14개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응. 주 경계 케이스는 일요일 끝과 월요일 시작을 한 쌍으로 묶어 한 시나리오, 해 경계도 같다<br>- 모킹: `./person-source` 의 `getPersonSource`, `./products` 의 `parsePaidMarker` 둘(대체 협력자 2개, 상한 안). 구매 저장소는 메모리 구현이라 대체가 아님<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(TC-020) 충족 · integration integration_test/acceptance/fortune-calendar/year-boundary.test.ts 통과(2026-12-31T14:59:59Z -> 2026, 15:00:00Z -> 2027. 인수 명령은 TC-015·020 두 파일로 좁혀 확인). `gate_verify.sh` green(5/5) | skip: 기존 export 시그니처 변경 없음(스텁 몸체만 채움). worktree 에서 graphify MCP 가 hook 으로 막혀 호출하지 못했다 | 해 계산을 `now.getUTCFullYear()` 로, 고른 해 규칙(`pastYears.includes`)을 지우고, `paid` 판정의 `view.kind !== "not_bought"` 를 `true` 로 바꿔 게이트를 돌림 -> red 4건: "12월 31일 23시 59분 59초 KST 는 아직 올해…" 해 경계 케이스, "올해를 고르면…selected 가 null", "산 적 없는 지난해를 고르면…", "표지가 가리키는 해가 구매 없음이면 paid 가 null". 세 줄을 되살린 뒤 grep -c 3건 확인 | - 테스트: apps/web/server/fortune-calendar/result-year-view.test.ts ← V1 — 케이스 14개 / 경계값 2·단위 변환 0·판정 순서 9·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 14개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응. 해 경계는 해가 바뀌는 순간(올해 값)과 지난해 목록 편입을 따로 둠(결과가 다름)<br>- 모킹: `./person-source` 의 `getPersonSource`, `./products` 의 `parsePaidMarker` 둘(상한 안). 기본 저장소 `getPurchaseStore()` 경로(deps 없음)는 인수 TC-020 이 모듈 대체로 확인하므로 단위에서 대체하지 않음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 충족 · static apps/web/server/fortune-calendar/deep-content-callers.test.ts (주석 줄을 뺀 코드 줄에서 `loadPeriodDeepBody` 가 든 파일이 `deep-content.ts`·`period-deep-view.ts` 이고 `weeklyDeepSections`·`yearDeepSections` import 는 `deep-content.ts` 하나). Grep 도구로 같은 패턴을 확인했다(비테스트 `loadPeriodDeepBody`: deep-content.ts 정의·period-deep-view.ts import 와 호출. `open-period-deep.ts` 는 `resolvePeriodBody` 를 거치므로 직접 호출이 없다. import: deep-content.ts:19-20 한 곳). V5 충족 · static `gate_verify.sh` green(install·test·typecheck·lint·build 5/5, 마지막 줄 `GATE_VERIFY_RESULT=green`) | skip: 소스 변경 없음(테스트 파일만 추가) | 허용 목록에서 `period-deep-view.ts` 를 빼고 import 기대값에 `weekly-content.ts` 를 더해 게이트를 돌림 -> red 2건: 호출 위치 검사가 `period-deep-view.ts` 를 허용 밖으로 내고 import 검사가 기대와 다른 파일 목록으로 실패. 되살린 뒤 게이트 green 재확인 | - 테스트: apps/web/server/fortune-calendar/deep-content-callers.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 다섯에 안 들지만 task V4 가 요구한 호출 위치 검사라 쓴다. 소스를 읽어 세는 static 검사)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 호출 위치와 import 위치는 결과가 달라 나눔<br>- 모킹: 0개(`node:fs` 로 소스를 읽음)<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 근거 위치: 상세 자리 판정·스냅숏·열어보기·지난 기간 목록·고르기 규칙은 `context/TASK-0a.md` 2.2 의 같은 이름 항목이다. 시그니처는 3.2 의 `deep-content.ts` 부터 `route.ts` 까지의 블록이고 테스트 원문은 `context/TASK-0b.md` 의 TC-fortune-calendar-015·020 이다.
- 이 문서를 쓰며 읽은 선행 확인이다. `purchase-store.ts` 의 `findPeriodPurchase`·`putDeepSnapshot`·`markOpened` 는 TASK-3 이 채웠다. 메모리 구현 `memory-purchase-store.ts` 와 `purchase-rules.ts` 의 `pickPeriodPurchase` 를 읽어 결제 확인 전 행과 환불된 행이 null 임을 확인했다. `ownership.ts` 의 `getOwnershipReader` 는 아직 스텁이지만 week·year 갈래가 쓰지 않는다.
- week·year 열어보기는 요청의 `viewerResultId` 를 무시한다. 칸이 있어도 오류로 보지 않는다(`group-deep` 만 쓰는 칸).
- 이 브랜치는 미머지 선행 TASK-3 브랜치에서 잘렸고 PR base 는 `epic/fortune-calendar` 다.

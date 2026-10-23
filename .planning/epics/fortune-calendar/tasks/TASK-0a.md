<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
decided-by: [ADR-0005, ADR-0006, ADR-0007, ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related:
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/open-to-unlock/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0005~0008 6절 공개 API 와 이관 0006 을 epic root 에 스텁으로 두고 ADR N절이 맡긴 Source 배치를 확인해 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 S3 설계(ADR-0005·0006·0007·0008 6절 공개 API 시그니처, ADR-0008 6절 이관 SQL). 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b·0d)가 구현 없이 스텁만 보고 인수 테스트를 import 해 컴파일하고 assertion 으로 실패시킬 수 있다. 구현 task(TASK-1~17)는 심볼 이름·인자·반환 꼴이 고정된 자리를 채우기만 한다. ADR 네 개의 N절이 "S4a TASK-0a 가 확인해 적는다" 고 맡긴 Source 배치(기존 사주 모듈의 일주, 소유 쿠키 꼴, 결제 시작이 구매 행을 만드는지 등)가 한 곳에 적혀 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `context/TASK-0a.md` 3절(ADR 6절 원문)의 모든 심볼을 그 경로에 새로 둔다. `apps/web/server/fortune-calendar/*`(kst-period·calendar-math·person-source·now-source·weekly-basis·weekly-dictionary·lotto·weekly-content·year-content·year-dictionary·products·payment-requester·start-purchase·deep-content·period-deep-view·match-week-view·result-year-view·open-period-deep·lotto-copy·guarded-routes·ownership·release), `apps/web/server/groups/*`(group-store·d1-group-store·file-group-store·memory-group-store·result-creator·work-axes·group-deep-content·viewer·group-deep-view·group-view·kept-view·result-group-area·group-deep-open·on-result-deleted·group-actions·`__tests__/fixtures.ts`), `apps/web/server/metrics/*`(weekly-views·revisit·revisit-store·result-created-source), `apps/web/app/api/fortune-calendar/open/route.ts`, `apps/web/app/api/groups/**/route.ts` 넷, `apps/web/app/[locale]/group/[id]/{page,opengraph-image,loading}.tsx`·`join/{page,loading}.tsx`, `apps/web/components/fortune-calendar/*`(ux-key·messages·period-open-state·group-messages·group-action-state 와 컴포넌트 tsx 열여덟, `__tests__/period-screens.tsx`), `apps/web/scripts/ops/{weekly-revisit,yearly-revisit,revisit-mondays}.ts`. ADR-0006 이 기존 `PurchaseStore`·`PurchaseRecord` 에 더하는 메서드와 칸도 같은 인터페이스에 둔다.
  - 이관 `apps/web/migrations/0006_fortune_calendar.sql` 을 ADR-0008 6절 SQL 그대로 둔다(칸·표 추가만). 인수 테스트가 `sqliteD1()` 위에서 표가 없어 오류로 멈추지 않고 assertion 으로 실패하게 하려는 것이다. 상품·대상 칸 이름(`product_id`·`subject_id` 가정)은 실제 `purchases` 칸 이름으로 맞춘다.
  - 스텁 몸체는 반환 타입의 기본값을 돌려준다(빈 배열·빈 문자열·0·null·`{ kind: 'not_bought', … }`·`{ status: 'error', code: 'store_failed' }`·`{ kind: 'no_group' }` 등). React 컴포넌트는 빈 컨테이너만 낸다. 페이지 기본 export 는 그룹 페이지·들어오기 페이지면 `notFound()` 를 부른다. 시그니처가 값까지 정한 상수(`LOTTO_SEED_PREFIX`, `PERIOD_PRODUCT_PRICE`, `PERIOD_PRODUCTS`, `FORTUNE_CALENDAR_PURCHASE_COLUMNS`, `GROUP_MAX_MEMBERS`, `FORTUNE_CALENDAR_GROUP_TABLES`, `WEEKLY_VIEW_COLUMNS`, `YEARLY_REVISIT_WEEKS`, `YEARLY_REVISIT_COHORT_YEAR`, `TEN_GOD_GROUP_ORDER`, `WEEK_DEEP_SECTION_TITLES`, `YEAR_DEEP_SECTION_TITLES`, `GROUP_DEEP_SECTION_TITLES`, `GROUP_TIPS_ONLY_TOC`, `DATE_COURSE_TEMPLATE`, `DATE_COURSE_DAYS`, `DATE_COURSE_PARTS`, `WORK_AXES` 의 id·label)만 그 값을 둔다. 문장 사전(`WEEKLY_LINE_POOLS` 등)은 빈 배열이다. `server-only` 를 요구하는 모듈은 `import 'server-only'` 를 머리에 둔다.
  - 실제 값으로 채우는 것 셋: (1) `FORTUNE_CALENDAR_GUARDED_ROUTES` 를 ADR-0006 2절 응답 경로 목록대로(궁합·결과 페이지와 두 opengraph 이미지, 그룹 페이지·들어오기 페이지·그룹 opengraph 이미지, `unlockReport`·`confirmPayment`, 결제 복귀 경로, `/api/fortune-calendar/open`, 그룹 route handler 넷), (2) `WORK_AXES[i].subAxes` 를 기존 개인 소축 id 로 채우고 `ROMANCE_AXIS_LABELS_KO` 를 기존 연애 6축 이름 상수에서 다시 내보냄(ADR-0007 6절), (3) 시험 도움 모듈 `apps/web/server/groups/__tests__/fixtures.ts` 의 `ownershipCookieHeader`·`fixtureJoinForm` 을 기존 서명 함수와 기존 초대 입력 칸으로 실제 구현(테스트 계획 1절은 소유 쿠키 판정을 대체하지 않고 이 헤더를 실제 구현에 준다).
  - ADR 이 TASK-0a 에 맡긴 기존 코드 변경 둘: (1) 환불 스크립트 진입점이 상품 id 를 거르면 `week-deep`·`year-deep`·`group-deep` 셋을 더한다(ADR-0006 2절 환불), (2) 기존 luck-deep·match-deep 본문 생성이나 6축 점수가 시계(`Date.now`·`new Date()`)를 읽으면 그 기준 날짜를 상수로 박는다(ADR-0005 2절·3절 리스크).
  - Source 배치 확인 기록: `context/TASK-0a.md` 5절 표의 행마다 Source 에서 확인한 값을 PR 본문 대응표에 적고, 같은 값을 그 심볼을 둔 모듈 머리 주석에 남긴다(예: `purchase-store.ts` 에 `periodKey`·`viewerResultId` ↔ `period_key`·`viewer_result_id`, `ownership.ts` 에 쿠키 이름·꼴, `person-source.ts` 에 일간·소축의 출처 함수).
- 명시적 제외 (non-goals): 어떤 새 동작도 구현하지 않는다. 기존 페이지·opengraph·서버 액션·결제 복귀 경로·결과 지우기의 동작을 바꾸지 않는다(연결은 TASK-6·7·8·11·15·16·17). 문장 사전과 메시지 문구를 채우지 않는다(TASK-2·5·7·14). 위 두 기존 코드 변경 밖에서 `apps/web/lib/**` 를 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 이 둔 `apps/web/server/{purchases,open-step,refund,metrics}/**` 의 기존 함수와 테스트, 기존 vitest 단위 테스트 전부, `corepack pnpm build`(새 route handler·페이지가 빌드에 들어간다), 이관 0001~0005 의 칸과 값.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정:
  - 이 에픽 설계는 open-to-unlock 이 만든 ADR-0001~0004 의 심볼(`PurchaseStore`·`markOpened`·`Clock`·`GuardedRoute`·`ReportSection`·`OpenReportErrorCode`, 환불 스크립트, 결제 화면 다섯 요소, CIC-0001·0002 workflow)을 그대로 쓴다. 2026-10-23 계획 세션이 본 `epic/fortune-calendar` 에는 `apps/web/server/` 디렉터리와 이관 0005 가 없고 `.github/workflows/ci.yml` 이 옛 matrix job(`test` 가 `corepack pnpm test` 전체를 돈다) 그대로다. ADR-0008 7절 전제대로 사람이 open-to-unlock epic root 를 main 에 머지하고 그 main 을 `epic/fortune-calendar` 에 머지(또는 epic root 를 그 main 에서 다시 땀)한 뒤 이 task 를 시작한다. 그 전에는 이 task 를 claim 하지 않는다.
  - 심볼 이름·인자·반환 꼴을 실제 배치에서 그대로 둘 수 없거나 `context/TASK-0a.md` 5절 확인 결과가 ADR 결정을 바꿔야 하는 값이면(예: 기존 사주 모듈의 일주가 ADR-0005 일진식과 다름, 소유 쿠키가 브라우저마다 결과 하나만 담음, 결제 시작이 구매 행을 만들지 않고 만들게 바꿀 수 없음) 이 task 를 blocked 로 두고 해당 ADR 을 고치도록 상류로 돌린다. 일진식이 다르면 ADR-0005 3절 리스크대로 기존 모듈을 정본으로 ADR 을 고친다.

## 4. 검증 기준

- [ ] V1 [static]: 전제 확인. `epic/fortune-calendar` 의 이 task 착수 커밋에 `apps/web/server/purchases/purchase-store.ts`(`markOpened` export)와 `apps/web/migrations/0005_*.sql` 이 있고, `.github/workflows/ci.yml` 에 job `cic-0001-local-gates`(이름 `CIC-0001 local gates`, 테스트 명령 `corepack pnpm test --exclude '**/acceptance/**'`)와 job `cic-0002-acceptance`(이름 `CIC-0002 acceptance`, 명령 `corepack pnpm test test/acceptance integration_test/acceptance`)가 있으며, `ultra.config.json` `gates` 다섯 줄이 CIC-0001 다섯 명령과 글자 그대로 같다. 세 확인 출력과 이 PR 에서 두 job 이 돈 결과(CIC-0001 green)를 PR 본문에 싣는다.
- [ ] V2 [static]: `context/TASK-0a.md` 3절 심볼마다 `rg -n "export (async )?(function|const|type|interface|class|default)[^\n]*\b<심볼>\b" apps/web` 출력이 그 절의 경로(또는 PR 대응표가 적은 경로)에서 한 줄 이상 나오고 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 타입은 3절 원문과 같다. `apps/web/migrations/0006_fortune_calendar.sql` 의 문장이 3절 SQL 과 칸 이름 대응(PR 대응표)만 빼고 같다.
- [ ] V3 [static]: 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/guarded-routes.test.ts` 가 `FORTUNE_CALENDAR_GUARDED_ROUTES` 에 ADR-0006 2절 응답 경로 목록의 항목이 모두 있고(페이지 넷, opengraph 셋, 서버 액션 둘, 결제 복귀 하나, route handler 다섯), 항목마다 `module` 파일이 저장소에 있으며 그 파일 원문에 `exportName` 의 export 선언이 있음을 확인하고 통과한다. 같은 파일 또는 따로 된 단위 테스트가 `ownershipCookieHeader(['r-a'])` 로 만든 헤더를 기존 소유 쿠키 검증 함수(`apps/web/lib/ownership.ts` 등)가 `r-a` 소유로 읽는다는 것을 확인하고 통과한다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령, ADR-0008 7절). 착수 커밋 대비 기존 테스트 통과 수가 줄지 않았다(전후 vitest 요약 줄을 PR 본문에 적는다).
- [ ] V5 [static]: `git diff --stat epic/fortune-calendar` 에 `apps/web/app/[locale]/{match,result}/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**` 가 없다. 기존 파일 변경은 환불 진입점의 상품 id 거르기와 시계 고정(있을 때만) 두 가지뿐이고, 각 변경의 근거(`rg -n "luck-deep|match-deep" <환불 진입점>` 출력, `rg -n "Date\.now|new Date\(" <luck-deep·match-deep·6축 생성 경로>` 출력)가 PR 본문에 있다.
- [ ] V6 [static]: PR 본문 대응표에 `context/TASK-0a.md` 5절 표의 행마다 확인한 값과 근거(파일·줄)가 있다. 일진 대조 행은 2026-10-12~2026-10-25 열네 날마다 기존 사주 모듈 일주와 ADR-0005 `(JDN + 49) mod 60` 값을 나란히 적고 다른 날 0개다. `WORK_AXES` 의 `subAxes` 사이에 겹치는 id 가 없고 모든 id 가 기존 소축 목록에 있다는 확인 출력이 있다. 권고와 다르게 정한 행은 이유를 적는다.

## N. Notes

- 스텁 기본값은 인수 테스트가 assertion 으로 실패하게 하는 값이어야 한다. 예외(throw)를 기본값으로 두면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다. `computeWeeklyRevisit` 처럼 시그니처가 throw 를 정한 경우(월요일이 아님)도 스텁에서는 throw 하지 않는다.
- `FORTUNE_CALENDAR_GUARDED_ROUTES` 가 비면 TC-fortune-calendar-004·059 가 거짓 통과한다. 목록을 실제 값으로 채우는 것은 open-to-unlock TASK-0a 가 `OPEN_STEP_GUARDED_ROUTES` 에 한 것과 같은 몫이다.
- 이관 0006 을 이 task 가 두는 까닭: TC-fortune-calendar-030·035·084·085 는 `sqliteD1()`(0006 까지 적용)을 쓴다. 표 정의는 ADR-0008 6절이 글자로 정한 공개 꼴이고 저장소 구현은 TASK-3·9·11 이 한다. 운영 D1 적용은 ADR-0008 2절 배포 순서 1의 운영자 몫이다.
- TC-fortune-calendar-025·050 의 골든은 TASK-0b 가 이 task 가 머지된 epic root 에서 남긴다. 이 task 의 시계 고정이 기존 렌더를 바꾸면 PR 본문에 바뀐 자리를 적는다.

<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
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
evidence: verify-fortune-calendar-TASK-0a-99363172aadf
---

# TASK-0a: ADR-0005~0008 6절 공개 API 와 구매 표를 다시 만드는 이관 0006 을 epic root 에 스텁으로 두고 ADR N절이 맡긴 Source 배치를 확인해 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 S3 설계(ADR-0005·0006·0007·0008 6절 공개 API 시그니처, ADR-0008 6절 이관 SQL, Q-fortune-calendar-55 답의 `purchases` 다시 만들기). 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b·0d)가 구현 없이 스텁만 보고 인수 테스트를 import 해 컴파일하고 assertion 으로 실패시킬 수 있다. 구현 task(TASK-1~17)는 심볼 이름·인자·반환 꼴이 고정된 자리를 채우기만 한다. 구매 표가 기간·멤버마다 여러 행을 담을 수 있고 luck-deep·match-deep 의 대상마다 한 행 유일성은 그대로다. ADR 네 개의 N절이 "S4a TASK-0a 가 확인해 적는다" 고 맡긴 Source 배치(기존 사주 모듈의 일주, 소유 쿠키 꼴, 결제 시작이 구매 행을 만드는지, 결제 대행사의 주문 id 승인 성질, 구매 표의 옛 칸 정의 등)가 한 곳에 적혀 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `context/TASK-0a.md` 3절(ADR 6절 원문)의 모든 심볼을 그 경로에 새로 둔다. `apps/web/server/fortune-calendar/*`(kst-period·calendar-math·person-source·now-source·weekly-basis·weekly-dictionary·lotto·weekly-content·year-content·year-dictionary·products·payment-requester·start-purchase·deep-content·period-deep-view·match-week-view·result-year-view·open-period-deep·lotto-copy·guarded-routes·ownership·release), `apps/web/server/groups/*`(group-store·d1-group-store·file-group-store·memory-group-store·result-creator·work-axes·group-deep-content·viewer·group-deep-view·group-view·kept-view·result-group-area·group-deep-open·on-result-deleted·group-actions·`__tests__/fixtures.ts`), `apps/web/server/metrics/*`(weekly-views·revisit·revisit-store·result-created-source), `apps/web/app/api/fortune-calendar/open/route.ts`, `apps/web/app/api/groups/**/route.ts` 넷, `apps/web/app/[locale]/group/[id]/{page,opengraph-image,loading}.tsx`·`join/{page,loading}.tsx`, `apps/web/components/fortune-calendar/*`(ux-key·messages·period-open-state·group-messages·group-action-state 와 컴포넌트 tsx 열여덟, `__tests__/period-screens.tsx`), `apps/web/scripts/ops/{weekly-revisit,yearly-revisit,revisit-mondays}.ts`. ADR-0006 이 기존 `PurchaseStore`·`PurchaseRecord` 에 더하는 메서드·칸과 상수 `PURCHASES_PERIOD_UNIQUE_INDEX`, 꼴 `CreatePendingPeriodPurchaseResult`·`PeriodPaymentPrecheck`, 함수 `precheckPeriodPayment` 도 같은 인터페이스에 둔다.
  - 이관 `apps/web/migrations/0006_fortune_calendar.sql` 을 ADR-0008 6절 SQL 그대로 둔다. `purchases` 는 다시 만든다: `pragma defer_foreign_keys = true` → `purchases_new`(0001~0005 가 정한 칸 정의를 이름·꼴·기본값·null 허용·기본 키까지 그대로 옮기고 표 제약 `unique (product_id, target_id)` 만 뺀 것에 `period_key text`·`viewer_result_id text`) → 옛 칸을 이름으로 적은 `insert … select` → `drop table purchases` → `alter table purchases_new rename to purchases` → 0001~0005 가 `purchases` 에 둔 색인·트리거를 같은 정의로 다시 만듦(계획 세션이 본 것은 0003 의 `purchases_payment_id_unique`) → 유일 색인 `purchases_period_uq`(식 `coalesce`·조건 `where period_key is null or refunded_at is null`)·조회 색인 `purchases_period_idx (product_id, target_id, period_key)` → 새 표·색인. 대상 칸은 `target_id` 다(Q-fortune-calendar-55, 계획 세션이 0001 에서 확인). 인수 테스트가 `sqliteD1()` 위에서 표가 없어 오류로 멈추지 않고 assertion 으로 실패하게 하려는 것이다.
  - 스텁 몸체는 반환 타입의 기본값을 돌려준다(빈 배열·빈 문자열·0·null·`{ kind: 'not_bought', … }`·`{ status: 'error', code: 'store_failed' }`·`{ kind: 'no_group' }` 등). React 컴포넌트는 빈 컨테이너만 낸다. 페이지 기본 export 는 그룹 페이지·들어오기 페이지면 `notFound()` 를 부른다. 시그니처가 값까지 정한 상수(`LOTTO_SEED_PREFIX`, `PERIOD_PRODUCT_PRICE`, `PERIOD_PRODUCTS`, `FORTUNE_CALENDAR_PURCHASE_COLUMNS`, `PURCHASES_PERIOD_UNIQUE_INDEX`, `GROUP_MAX_MEMBERS`, `FORTUNE_CALENDAR_GROUP_TABLES`, `WEEKLY_VIEW_COLUMNS`, `YEARLY_REVISIT_WEEKS`, `YEARLY_REVISIT_COHORT_YEAR`, `TEN_GOD_GROUP_ORDER`, `WEEK_DEEP_SECTION_TITLES`, `YEAR_DEEP_SECTION_TITLES`, `GROUP_DEEP_SECTION_TITLES`, `GROUP_TIPS_ONLY_TOC`, `DATE_COURSE_TEMPLATE`, `DATE_COURSE_DAYS`, `DATE_COURSE_PARTS`, `WORK_AXES` 의 id·label)만 그 값을 둔다. 문장 사전(`WEEKLY_LINE_POOLS` 등)은 빈 배열이다. `server-only` 를 요구하는 모듈은 `import 'server-only'` 를 머리에 둔다.
  - 실제 값으로 채우는 것 셋: (1) `FORTUNE_CALENDAR_GUARDED_ROUTES` 를 ADR-0006 2절 응답 경로 목록대로(궁합·결과 페이지와 두 opengraph 이미지, 그룹 페이지·들어오기 페이지·그룹 opengraph 이미지, `unlockReport`·`confirmPayment`, 결제 복귀 경로, `/api/fortune-calendar/open`, 그룹 route handler 넷), (2) `WORK_AXES[i].subAxes` 를 기존 개인 소축 id 로 채우고 `ROMANCE_AXIS_LABELS_KO` 를 기존 연애 6축 이름 상수에서 다시 내보냄(ADR-0007 6절), (3) 시험 도움 모듈 `apps/web/server/groups/__tests__/fixtures.ts` 의 `ownershipCookieHeader`·`fixtureJoinForm` 을 기존 서명 함수와 기존 초대 입력 칸으로 실제 구현(테스트 계획 1절은 소유 쿠키 판정을 대체하지 않고 이 헤더를 실제 구현에 준다).
  - ADR 이 TASK-0a 에 맡긴 기존 코드 변경 넷:
    1. 환불 스크립트 진입점이 상품 id 를 거르면 `week-deep`·`year-deep`·`group-deep` 셋을 더한다(ADR-0006 2절 환불).
    2. 기존 luck-deep·match-deep 본문 생성이나 6축 점수가 시계(`Date.now`·`new Date()`)를 읽으면 그 기준 날짜를 상수로 박는다(ADR-0005 2절·3절 리스크).
    3. 배포 순서 0(ADR-0008 2절, ADR-0006 3절 리스크 넷째 행): 구매 표를 쓰는 기존 SQL 가운데 `on conflict (product_id, target_id)` 를 쓰는 것을 옛 표와 다시 만든 표 모두에서 도는 꼴(같은 대상 행을 먼저 읽고 없을 때 넣기, 또는 충돌 대상을 적지 않는 `insert or ignore`)로 고친다. 계획 세션은 `apps/web/lib/db/d1.ts` `recordPurchase` 의 `insert … on conflict(product_id, target_id) do update … where purchases.payment_id is null returning *` 를 보았다. 갱신 뜻(결제 아이디가 비어 있던 행만 결제 기록으로 올리고 이미 결제가 붙은 행은 덮지 않으며 남은 행을 돌려줌, 다른 대상에 붙은 결제 아이디면 null)은 그대로 둔다. 이 고침은 운영에 이관보다 먼저 나가야 하므로 이관·스텁과 다른 커밋 하나로 두어 따로 main 에 올릴 수 있게 한다.
    4. 0006 의 두 칸 때문에 깨지는 기존 비인수 칸 비교 시험 둘의 "이관을 모두 적용한 DB" 를 `sqliteD1UpTo(5)` 로 묶는다(ADR-0008 7절·N절, 테스트 계획 5절): `apps/web/lib/__tests__/sqliteD1UpTo.test.ts` 첫 시험, `apps/web/server/purchases/__tests__/consent-record.test.ts`. 둘 다 CIC-0001 에서 돌아 이관과 같은 PR 에서 고쳐야 한다. 시험의 뜻(문구 판 칸을 더하지 않음, 0005 가 더하는 칸 셋)은 바꾸지 않는다. 같은 까닭으로 깨지는 open-to-unlock 인수 시험 `integration_test/acceptance/open-to-unlock/consent-record.test.ts`(TC-open-to-unlock-058, AC-open-to-unlock-040)는 QA 경로라 TASK-0d 가 고친다(N절).
  - 새 비인수 저장소 시험(ADR-0008 3절 리스크 첫 행·7절, `acceptance` 디렉터리 밖이라 CIC-0001 에서 돈다): 0001~0005 를 적용한 시험 DB 와 0006 까지 적용한 DB 의 `pragma table_info(purchases)`·`sqlite_master` 의 `purchases` 색인·트리거 목록을 견준다. 차이는 새 두 칸과 새 색인 둘(`purchases_period_uq`·`purchases_period_idx`), 빠진 표 제약뿐이다. 0005 까지 적용한 DB 에 luck-deep·match-deep 행을 넣고 0006 을 적용하면 행 수·칸 값이 그대로이고, 그 뒤 같은 상품·대상의 luck-deep 행을 하나 더 넣으면 유일성 오류다.
  - Source 배치 확인 기록: `context/TASK-0a.md` 5절 표의 행마다 Source 에서 확인한 값을 PR 본문 대응표에 적고, 같은 값을 그 심볼을 둔 모듈 머리 주석에 남긴다(예: `purchase-store.ts` 에 `periodKey`·`viewerResultId` ↔ `period_key`·`viewer_result_id` 와 유일 색인 이름, `ownership.ts` 에 쿠키 이름·꼴, `person-source.ts` 에 일간·소축의 출처 함수, `payment-requester.ts` 에 결제 대행사의 주문 id 승인 성질).
- 명시적 제외 (non-goals): 어떤 새 동작도 구현하지 않는다. 기존 페이지·opengraph·서버 액션·결제 복귀 경로·결과 지우기의 동작을 바꾸지 않는다(연결은 TASK-6·7·8·11·15·16·17). 세 상품 구매 행을 쓰는 저장소 구현(TASK-3)과 문장 사전·메시지 문구(TASK-2·5·7·14)를 채우지 않는다. 위 기존 코드 변경 넷 밖에서 `apps/web/lib/**` 와 다른 에픽의 시험을 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 이 둔 `apps/web/server/{purchases,open-step,refund,metrics}/**` 의 기존 함수와 테스트, `apps/web/lib/__tests__/db.test.ts` 의 D1·파일 저장소 `recordPurchase` 기대값(같은 대상 두 번 사기·결제 아이디 덮지 않기·다른 대상의 결제 아이디), 기존 vitest 단위 테스트 전부, `corepack pnpm build`(새 route handler·페이지가 빌드에 들어간다), 이관 0001~0005 의 칸과 값.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정:
  - 이 에픽 설계는 open-to-unlock 이 만든 ADR-0001~0004 의 심볼(`PurchaseStore`·`markOpened`·`Clock`·`GuardedRoute`·`ReportSection`·`OpenReportErrorCode`, 환불 스크립트, 결제 화면 다섯 요소, CIC-0001·0002 workflow)을 그대로 쓴다. 2026-10-23 계획 세션이 본 `epic/fortune-calendar`(4c52d73, open-to-unlock 이 든 main 0b079c8 을 머지함)에는 `apps/web/server/purchases/`, 이관 `0005_open_step_columns.sql`, `.github/workflows/ci.yml` 의 job `cic-0001-local-gates`·`cic-0002-acceptance` 가 있다. 착수 커밋에서 V1 로 다시 확인한다.
  - 심볼 이름·인자·반환 꼴을 실제 배치에서 그대로 둘 수 없거나 `context/TASK-0a.md` 5절 확인 결과가 ADR 결정을 바꿔야 하는 값이면(예: 기존 사주 모듈의 일주가 ADR-0005 일진식과 다름, 소유 쿠키가 브라우저마다 결과 하나만 담음, 결제 시작이 구매 행을 만들지 않고 만들게 바꿀 수 없음, 결제 대행사가 한 주문 id 를 두 번 승인하거나 승인하지 않은 주문 id 로 결제 요청을 다시 받지 않음, D1 이 이관 파일을 한 트랜잭션으로 적용하지 않음) 이 task 를 blocked 로 두고 해당 ADR 을 고치도록 상류로 돌린다. 일진식이 다르면 ADR-0005 3절 리스크대로 기존 모듈을 정본으로 ADR 을 고친다.

## 4. 검증 기준

- [ ] V1 [static]: 전제 확인. `epic/fortune-calendar` 의 이 task 착수 커밋에 `apps/web/server/purchases/purchase-store.ts`(`markOpened` export)와 `apps/web/migrations/0005_*.sql` 이 있고, `.github/workflows/ci.yml` 에 job `cic-0001-local-gates`(이름 `CIC-0001 local gates`, 테스트 명령 `corepack pnpm test --exclude '**/acceptance/**'`)와 job `cic-0002-acceptance`(이름 `CIC-0002 acceptance`, 명령 `corepack pnpm test test/acceptance integration_test/acceptance`)가 있으며, 로컬 `ultra.config.json`(저장소에 올리지 않는 파일) `gates` 다섯 줄이 CIC-0001 다섯 명령과 글자 그대로 같다. 세 확인 출력과 이 PR 에서 두 job 이 돈 결과(CIC-0001 green)를 PR 본문에 싣는다.
- [ ] V2 [static]: `context/TASK-0a.md` 3절 심볼마다 `rg -n "export (async )?(function|const|type|interface|class|default)[^\n]*\b<심볼>\b" apps/web` 출력이 그 절의 경로(또는 PR 대응표가 적은 경로)에서 한 줄 이상 나오고 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 타입은 3절 원문과 같다. `apps/web/migrations/0006_fortune_calendar.sql` 의 문장이 3.4절 SQL 과 같고 `<옛 칸 정의>`·`<옛 칸 목록>`·`<옛 색인·트리거>` 자리가 0001~0005 의 해당 문장을 글자 그대로 옮긴 것이라는 대응표(이관 파일·줄)가 PR 본문에 있다. `rg -n "on conflict\s*\(\s*product_id\s*,\s*target_id\s*\)" -i apps/web --glob '!**/*.test.*'` 출력이 0줄이다.
- [ ] V3 [static]: 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/guarded-routes.test.ts` 가 `FORTUNE_CALENDAR_GUARDED_ROUTES` 에 ADR-0006 2절 응답 경로 목록의 항목이 모두 있고(페이지 넷, opengraph 셋, 서버 액션 둘, 결제 복귀 하나, route handler 다섯), 항목마다 `module` 파일이 저장소에 있으며 그 파일 원문에 `exportName` 의 export 선언이 있음을 확인하고 통과한다. 같은 파일 또는 따로 된 단위 테스트가 `ownershipCookieHeader(['r-a'])` 로 만든 헤더를 기존 소유 쿠키 검증 함수(`apps/web/lib/ownership.ts` 등)가 `r-a` 소유로 읽는다는 것을 확인하고 통과한다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령, ADR-0008 7절). 착수 커밋 대비 기존 테스트 통과 수가 줄지 않았다(전후 vitest 요약 줄을 PR 본문에 적는다).
- [ ] V5 [static]: `git diff --stat epic/fortune-calendar` 에 `apps/web/app/[locale]/{match,result}/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**` 가 없다. 기존 파일 변경은 2절 기존 코드 변경 넷(환불 진입점의 상품 id 거르기, 시계 고정(있을 때만), 충돌 대상 SQL 고침, 비인수 칸 비교 시험 둘의 `sqliteD1UpTo(5)` 묶기)뿐이고 `test/acceptance/**`·`integration_test/acceptance/**` 변경이 없으며, 각 변경의 근거(`rg -n "luck-deep|match-deep" <환불 진입점>` 출력, `rg -n "Date\.now|new Date\(" <luck-deep·match-deep·6축 생성 경로>` 출력, 고치기 전 `rg -n -i "on conflict" apps/web --glob '!**/*.test.*'` 출력)가 PR 본문에 있다. 충돌 대상 SQL 고침은 따로 된 커밋 하나이고 그 sha 를 PR 본문에 적는다.
- [ ] V6 [static]: `purchases` 다시 만들기 저장소 시험(2절)이 CIC-0001 테스트 명령에서 통과한다: `pragma table_info(purchases)` 차이가 `period_key`·`viewer_result_id` 둘뿐이고 나머지 칸의 이름·꼴·기본값·notnull·pk 가 같으며, 색인 차이가 `purchases_period_uq`·`purchases_period_idx` 둘뿐이고 트리거 목록이 같으며, 옮긴 luck-deep·match-deep 행의 수·값이 같고 같은 상품·대상의 두 번째 luck-deep 행이 거절된다. 같은 실행에서 `apps/web/lib/__tests__/db.test.ts` 의 D1 저장소 `recordPurchase` 시험을 `sqliteD1UpTo(5)`(옛 표)와 `sqliteD1()`(0006) 두 DB 로 돌려 기대값이 같다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 open-to-unlock 인수 테스트가 TC-open-to-unlock-058(TASK-0d 가 고침) 하나를 빼고 착수 커밋과 같은 수로 통과하고, 058 의 실패 사유가 0006 의 두 칸(`period_key`·`viewer_result_id`)뿐이라는 출력이 PR 본문에 있다.
- [ ] V7 [static]: PR 본문 대응표에 `context/TASK-0a.md` 5절 표의 행마다 확인한 값과 근거(파일·줄 또는 결제 대행사 연동 문서 구절·시험 결제 기록)가 있다. 일진 대조 행은 2026-10-12~2026-10-25 열네 날마다 기존 사주 모듈 일주와 ADR-0005 `(JDN + 49) mod 60` 값을 나란히 적고 다른 날 0개다. `WORK_AXES` 의 `subAxes` 사이에 겹치는 id 가 없고 모든 id 가 기존 소축 목록에 있다는 확인 출력이 있다. 결제 대행사의 한 주문 id 한 번 승인과 승인하지 않은 주문 id 재요청 행이 둘 다 "예" 다. 권고와 다르게 정한 행은 이유를 적는다.

## N. Notes

- 스텁 기본값은 인수 테스트가 assertion 으로 실패하게 하는 값이어야 한다. 예외(throw)를 기본값으로 두면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다. `computeWeeklyRevisit` 처럼 시그니처가 throw 를 정한 경우(월요일이 아님)도 스텁에서는 throw 하지 않는다.
- `FORTUNE_CALENDAR_GUARDED_ROUTES` 가 비면 TC-fortune-calendar-004·059 가 거짓 통과한다. 목록을 실제 값으로 채우는 것은 open-to-unlock TASK-0a 가 `OPEN_STEP_GUARDED_ROUTES` 에 한 것과 같은 몫이다.
- 이관 0006 을 이 task 가 두는 까닭: TC-fortune-calendar-008·017·030·035·084·085 는 `sqliteD1()`(0006 까지 적용)을 쓴다. 표 정의는 ADR-0008 6절이 글자로 정한 공개 꼴이고 저장소 구현은 TASK-3·9·11 이 한다. 운영 D1 적용은 ADR-0008 2절 배포 순서 1의 운영자 몫이고, 그 전에 배포 순서 0(2절 기존 코드 변경 3의 커밋)이 운영에 나가 있어야 한다(TASK-10 체크리스트, 사람 대기).
- 2절 기존 코드 변경 3 과 이관 0006 은 같은 PR 에 든다. 이관만 들면 `sqliteD1()` 위의 기존 `recordPurchase` 시험이 SQL 오류로 CIC-0001 을 막고, 고침만 먼저 들면 문제는 없지만 V6 의 두 DB 비교를 할 수 없다.
- ADR-0008 7절은 open-to-unlock 인수 시험 TC-open-to-unlock-058 의 `sqliteD1UpTo(5)` 묶기를 TASK-0a 의 같은 PR 에 담으라고 적었다. 그 파일은 `integration_test/acceptance/**` 라 QA 쓰기 범위이고 엔지니어 task 가 고치면 S4b 소유 범위 검증에 걸리므로 QA task TASK-0d(이 task 에 의존, TASK-0m 전)로 옮겼다. 그 사이 red 는 비필수 CIC-0002 의 그 TC 하나뿐이라 머지를 막지 않고, ADR 이 걱정한 S5 의 open-to-unlock 회귀는 TASK-0m 전에 닫힌다. ADR-0008 7절의 비인수 시험 쪽(CIC-0001 을 막는 것)은 이 task 가 같은 PR 에서 고친다.
- TC-fortune-calendar-025·050 의 골든은 TASK-0b 가 이 task 가 머지된 epic root 에서 남긴다. 이 task 의 시계 고정이 기존 렌더를 바꾸면 PR 본문에 바뀐 자리를 적는다.
- 이 task 는 2026-10-23 S4b 에서 두 번 멈췄다. (1) `needs_human`: open-to-unlock 이 epic root 에 없었다. 사람이 open-to-unlock 이 든 main(0b079c8)을 epic root 에 머지했다(4c52d73). (2) `spec_gap`: 구매 표의 `unique (product_id, target_id)` 가 기간·멤버별 행을 막았다. `[S3]` 질문 Q-fortune-calendar-55 의 답(0006 에서 표를 다시 만들어 유일 색인으로 바꿈)으로 ADR-0006·0008·테스트 계획이 고쳐졌고 이 판이 그 설계를 따른다. 그래서 `todo` 로 되돌렸다.

# TASK-1 설계 사본 (scripts-smoke-mjs-db-i2)

TASK-1 이 따르는 ADR-0038 2.1·2.4·2.5·2.6·2.7절 원문과 이 task 의 TC 원문(TC-scripts-smoke-mjs-db-i2-001·006·007·008·009·010)이다. 인용 줄(`> `)은 원문 그대로다. 6절 시그니처 전부와 S4a 가 Source 에서 본 값은 [TASK-0a.md](./TASK-0a.md) 1·3절, 테스트 계획 공통 규칙은 [TASK-0d.md](./TASK-0d.md) 1절이다. 「그대로」 라고 가리킨 ADR-0031 2.4·2.6 원문은 1증분 사본 `.planning/epics/scripts-smoke-mjs-db/context/TASK-2.md` 1·3절에 있다.

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0038-smoke-marker-finish.md | fb54273c43ec6b9a1aa9929f850e26b37cded223 |
| epics/scripts-smoke-mjs-db-i2/test-plan.md | 7f86a76127e794d6dbc4caaf942f9276f8218f41 |
| epics/scripts-smoke-mjs-db-i2/analytics-spec.md | 8e9910b0b78b08a0c9f260be00667e4dfa6ef34a |

## 1. ADR-0038 2.1 결과 수 스크립트(REQ-scripts-smoke-mjs-db-i2-001)

> - ADR-0031 2.4 그대로 구현한다. `RESULT_COUNT_SCRIPTS` 는 `conversion-rate`·`yearly-revisit` 이고 `computeConversionExcludingMarked`·`formatMarkedConversion`·`computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit` 의 시그니처·출력 꼴(`뺀 표지 결과 수: <n>` 한 줄, 끝 JSON `excludedMarked`)·종료 코드를 바꾸지 않는다.
> - 「S3 가 더한 결과 수 스크립트」(PRD REQ-001): 이 세션은 Source 를 읽지 못했다. 1증분 TASK-0a 는 `apps/web/scripts/ops/`·`apps/web/server/metrics/` 를 보고 목록을 늘리지 않았다(1증분 발견 목록에 더한 스크립트가 없다). 이 증분 TASK-0a 가 같은 두 디렉터리에서 개인 결과 행 수를 분모나 분자로 쓰는 스크립트를 다시 찾는다. 찾으면 같은 꼴(`computeXExcludingMarked`·`formatMarkedX`, 줄 하나와 JSON 칸 하나)로 더하고 `RESULT_COUNT_SCRIPTS` 에 이름을 넣고 이 ADR N절에 적는다. 못 찾으면 목록은 둘이고 그 사실을 N절에 적는다.
> - 궁합·그룹 행(PRD N절, hypothesis N절): 결과 수 스크립트 둘은 개인 결과 목록(ADR-0018 `listPersonalResults`, ADR-0008 `ResultCreatedSource`)만 센다. 궁합·그룹 표 행은 어느 결과 수에도 들지 않아 표지하지 않는다(ADR-0031 N절). TASK-0a 가 두 목록의 SQL 이 개인 결과 표만 읽는지 다시 보고 N절에 적는다. 다른 표 행이 섞이면 그 행 아이디도 같은 `smoke_markers` 로 빼고(표지 표는 결과 아이디만 담아 표 종류와 상관없다) 그 행을 쓰는 호출부를 `RESULT_ROW_WRITERS` 에 더한다.
> - `weekly-revisit`(열람 기록을 셈)은 ADR-0031 N절대로 목록 밖이다.

S4a 의 읽기: S4a 가 본 값(TASK-0a.md 3절)으로는 다른 결과 수 스크립트가 없고 두 목록 SQL 이 `readings` 만 읽는다. TASK-0a 대응표가 다른 스크립트를 찾았으면 그 스크립트도 이 task 범위다(같은 꼴, TC-001 단언은 TASK-0d 가 더한다).

ADR-0031 2.4 요지(원문은 1증분 사본 1절): `excludedMarked` 는 기간 안 표지 결과 수, `conversion` 은 표지 결과를 뺀 결과로 ADR-0018 정의 그대로 세고 `orphanPaid` 는 전체 결과 목록으로 센다. `computeConversion`·`ConversionResult`·`formatConversion`·`CONVERSION_READ_COLUMNS` 는 바꾸지 않는다. `conversion-rate` 출력은 `formatMarkedConversion`, `yearly-revisit` 출력은 `formatMarkedYearlyRevisit` 이고 `--record` 가 쓰는 `revisit_reports` 행은 뺀 뒤 수다. `yearly-revisit` 은 `revisit-cli.ts` 의 저장소 묶음에 표지 저장소를 더해 시험 deps 로 넘길 수 있게 한다(wrangler 길 `revisit-wrangler.ts` 에도 표지 읽기를 더한다).

## 2. ADR-0038 2.4 과거분 후보·적용(REQ-scripts-smoke-mjs-db-i2-005)

> - ADR-0031 2.6 그대로 구현한다. 후보 = 기간 `[S, E)` 에 만든 개인 결과 가운데 어느 배포 창(`t <= createdAt < t + 30분`) 안이고 결제 확인 구매(`purchases.settled = 1` 이고 `target_id` 가 그 결과)가 없고 표지가 없는 결과다. `unmarkedResults`(기간 안 표지 없는 결과 수)·`unmarkedInWindow`(그 가운데 창 안)·`windowSharePercent` 는 후보와 상관없이 표지 없는 결과 전부로 센다. AC-scripts-smoke-mjs-db-i2-006 의 저장소(창 안 표지됨 하나 포함 여섯)에서 5·3·후보 둘이다.
> - 결과마다 `{"record":"unmarked_result","resultId":…,"window":"in"|"out"}` 한 줄(EVT-scripts-smoke-mjs-db-i2-01), 마지막에 `unmarked_result_summary` 한 줄이다(ADR-0031 2.6). 적용은 `applyBackfill(listText, deps, now)` 하나가 하고 실행 아이디는 `backfill-<YYYYMMDDTHHmmssZ>` 다.
> - 후보 내기는 저장소에 쓰지 않는다. 적용은 `smoke_markers` 에만 한 `db.batch` 로 쓴다(`on conflict (result_id) do nothing`).

## 3. ADR-0038 2.5 표지 빼기(REQ-scripts-smoke-mjs-db-i2-006)

> - 명령: `backfill-smoke-markers --remove <목록 파일>`. 목록 파일 꼴은 후보 목록과 같다(`parseCandidateList`, `#` 줄·빈 줄 무시, 한 줄에 아이디 하나). 과거분 표지를 다는 명령과 빼는 명령을 한 스크립트에 두어 운영자가 같은 목록 파일을 오가게 한다. `--remove` 를 다른 모드 인자(`--apply`·`--from`·`--to`·`--deploys`·`--out`)와 섞으면 종료 1.
> - 함수 `removeBackfill(listText, markers)` 의 순서:
>   1. 목록 아이디를 읽고 같은 아이디가 여럿이면 하나로 센다.
>   2. `markers.listMarkers(ids)` 로 표지 행의 실행 아이디를 읽는다.
>   3. 실행 아이디가 `backfill-`(`BACKFILL_RUN_ID_PREFIX`)로 시작하는 아이디만 `markers.removeBackfillMarkers(그 아이디들)` 로 지운다. 이 메서드는 한 `db.batch` 에 아이디마다 `delete from smoke_markers where result_id = ?1 and substr(run_id, 1, 9) = 'backfill-'` 를 낸다. 조건을 SQL 에도 걸어 2와 3 사이에 표지가 바뀌어도 연기 테스트 표지는 지워지지 않는다. `like` 대신 `substr` 을 쓰는 것은 `like` 가 대소문자를 가리지 않아서다.
>   4. 연기 테스트 실행 표지가 달린 아이디는 `skippedSmokeRun`, 표지가 없는 아이디는 `skippedUnmarked` 로 낸다. 결과 표에 없는 아이디도 표지가 없으면 `skippedUnmarked` 다(결과 표는 읽지 않는다).
> - 출력: 목록 수·지운 수·건너뛴 수(두 갈래)와 아이디 줄, 끝 JSON 한 줄 `{"record":"smoke_marker_removed","listed":n,"removed":n,"removedResultIds":[…],"skippedSmokeRun":[…],"skippedUnmarked":[…]}`. 종료 코드 0 성공(지운 것이 0 이어도), 1 실패. 이 기록은 지표 이벤트가 아니다.
> - 결과 표와 다른 표는 읽지도 쓰지도 않는다. 지운 과거분 표지는 같은 목록으로 `--apply` 하면 다시 생긴다(PRD N절).
> - 실행 아이디 접두 보호: 연기 테스트 표지가 `backfill-` 로 시작하는 실행 아이디를 가지면 빼기 명령이 그것을 과거분으로 읽는다. 그래서 `resolveSmokeMarker` 는 실행 아이디 헤더가 `backfill-` 로 시작하면 꼴 오류와 같이 거부한다(`smoke_marker_rejected reason=run_id`, 결과는 표지 없이 만들어진다). 연기 테스트가 만드는 아이디(`smoke-…`)는 걸리지 않는다. 1증분 TC-scripts-smoke-mjs-db-002 의 경우는 모두 그대로다.
> - ADR-0031 과 다른 점: ADR-0031 2.6 은 잘못 단 표지를 운영자가 SQL 로 지운다고 적었다. 이 명령이 그것을 대신한다. 연기 테스트 표지를 빼야 할 일은 다음 증분이다(PRD N절).

## 4. ADR-0038 2.6 1증분 결정 대기 항목(원문)

> - `RESULT_ROW_WRITERS` 의 `경로#함수` 꼴: 받는다. 한 파일에 결과를 쓰는 호출부가 둘이라 경로만으로는 가르지 못한다. 꼴은 `<apps/web 기준 모듈 경로>#<export 이름>` 이고 ADR-0031 6절의 「모듈 경로」 를 이 꼴로 읽는다.
> - `countingD1` 포장 위 batch 원자성: 받는다. 시험 대역 `sqliteD1()` 는 고치지 않는다. 모든 에픽 시험이 쓰는 공유 대역이라 batch 를 트랜잭션으로 바꾸면 다른 시험의 실패 모양이 바뀔 수 있어서다. 이 증분 시험 가운데 batch 원자성에 기대는 것(적용·빼기 batch)은 `countingD1(sqliteD1())` 위에서 돈다.
> - `saveFileDb` 임시 파일 rename: 받는다. 같은 파일을 여러 시험이 읽고 쓸 때 반쯤 쓴 JSON 을 읽지 않게 한다. 운영 저장소(D1)와 무관하다.
> - 대상 origin 밖 요청에서 표지 헤더를 빼는 route 와 표지 읽기 실패 때 표지 없음으로 물러나기: 받는다. 토큰이 외부(글꼴·분석·결제 SDK)로 새지 않게 하고 이용자 결과 만들기를 지킨다. 물러날 때 남기는 로그는 ADR-0031 2.1 거부 로그와 같이 값 없이 한 줄이다.
> - 흐름 통과 실행의 결과 아이디 0개 = 확인 실패와 종료 1(이제 중단 표시도 붙는다), 확인 요청은 리다이렉트를 따르지 않음: 받는다(2.2).
> - 영어판 모드의 끝 확인 제외: 이번 증분도 둔다(2.2, PRD 6절).

S4a 의 읽기: 이 절은 1증분에서 이미 머지된 동작을 받아들인다는 결정이라 이 task 가 새로 짓는 것은 없다. 시험 대역 `sqliteD1()` 를 고치지 않는다.

## 5. ADR-0038 2.7 배포(원문)

> 배포 체크리스트는 Source `.planning/epics/scripts-smoke-mjs-db-i2/deploy-checklist.md` 다(경로는 ADR-0031 2.7 과 같은 가정). 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거를 적는다.
>
> - 배포 전 확인.
>   1. 1증분 운영 반영(A-scripts-smoke-mjs-db-i2-01): 1증분 release-report 는 `target: none` 이라 운영 반영을 적지 않았다. 운영자가 `wrangler d1 execute <운영 DB> --remote --command "select count(*) from smoke_markers"` 로 표가 있는지 보고 결과와 1증분 코드가 운영에 나간 배포 시각을 적는다. 표가 없으면 ADR-0031 2.7 순서 ①(이관)·②(시크릿 `SMOKE_MARKER_TOKEN`)를 먼저 하고 이 증분 코드와 함께 배포한다. 그 경우 판정 기간 시작은 이 증분 배포 시각이다.
>   2. 지난 4주 배포 수(A-scripts-smoke-mjs-db-i2-10): `wrangler deployments list` 에서 배포 전 28일의 운영 배포 수를 적는다. 6번 미만이면 42일 안에 실행 10번이 어려우니 PO 에게 알린다. 배포를 막지는 않는다.
>   3. 배포할 커밋의 시험 근거: 배포 커밋에서 CIC-0001 이 green 이고, 이 증분 자동 TC(AC-scripts-smoke-mjs-db-i2-001~008)와 1증분 TC-scripts-smoke-mjs-db-001~008, result-expectation-gap 전환 대조 TC(AC-result-expectation-gap-017~019)가 CIC-0002 리포트나 같은 커밋 로컬 실행에서 green 이다.
> - 순서: ① 코드를 배포하고 배포가 끝난 시각 D 를 적는다. 이관과 새 시크릿이 없다. ② 같은 배포의 연기 테스트를 `SMOKE_MARKER_TOKEN` 을 둔 터미널에서 출력을 저장하며 돌리고(`node scripts/smoke.mjs <운영 주소> | tee <파일>`) `smoke-marker-check --summary <파일>` 출력을 「실행 1」 로 적는다. 요약이 없으면 시작 줄의 `startedAt` 과 터미널 끝 시각으로 `--window` 를 돌려 적는다. 같은 배포에서 돈 영어판 모드도 `--window` 로 센다. ③ `backfill-smoke-markers --from 2026-10-17T00:00:00+09:00 --to <D> --deploys <파일> --out <파일>` 로 후보를 내 훑어보고 `--apply` 한다. 이어 같은 기간·배포 파일로 후보 내기를 다시 돌려 그 출력의 `unmarked_result` 줄로 MET-scripts-smoke-mjs-db-i2-01 (가) 값을 적는다. 잘못 단 아이디를 찾으면 `--remove` 로 빼고 그 목록을 적는다.
> - 판정 기간 중: 운영 배포마다 ②를 한 번 하고 실행 아이디·종료 코드·`smoke_run_checked` 줄을 「실행 N」 으로 적는다. 시각 창으로 센 실행은 운영자가 이용자 결과로 판단한 아이디를 그 줄에 함께 적는다. 판정 기간 동안 과거분 적용은 하지 않는다. (나) 값은 판정 기간 끝에 `backfill-smoke-markers` 를 적용 없이 판정 기간에 대고 돌려 읽는다. 한 실행이 표지 없는 결과를 3건 이상 남기면 원인을 고친 뒤 그 실행부터 다시 센다(hypothesis 3절 조기 중단). 과거분 표지에 이용자 결과(결제 확인 구매가 딸린 결과 등)를 찾으면 `--remove` 로 빼고 후보 기준을 다시 본다.
> - 롤백: 코드를 되돌리면 결과 수 스크립트가 지금처럼 모두 세고 표지 점검·과거분 명령이 사라진다. 표와 표지 행은 그대로다(이 증분은 표를 바꾸지 않는다). 과거분 표지를 되돌리려면 같은 목록으로 `--remove` 한다.
> - 실패 관측: 연기 테스트 종료 코드(1 표지 누락·확인 실패·중단, 2 토큰 없음)와 표준 오류의 `smoke_run_aborted` 줄, `smoke-marker-check` 종료 코드 2, `backfill-smoke-markers` 종료 코드 1, 서버 로그의 `smoke_marker_rejected` 줄 수.
> - 실행 환경: 웹은 기존 Cloudflare Workers 위 Next.js(OpenNext)와 D1 그대로다(integrations.md 2절 「Cloudflare(Workers·Pages·도메인)」·「Cloudflare D1」 줄을 따른다. 새 외부 도구가 없다). 운영 스크립트는 운영자 터미널에서 운영 저장소 자격으로 돈다(ADR-0003). GA4·동의 배너(ADR-0024)는 바꾸지 않는다.
> - 배포 명세(`epics/scripts-smoke-mjs-db-i2/release.json`): `target` 은 `none` 이다. 기존 앱이고 Product 에 `release.enabled` 가 없어 S6 가 열리지 않는다. 이관이 없어 `db_migrations` 는 빈 목록이다. 바뀌는 공개 페이지가 없어(PRD 5절) design-infra-06~09 의 검색 노출 항목은 해당 없다.

S4a 의 읽기: 체크리스트 꼴은 1증분 계획이 가리킨 앞 에픽 체크리스트를 따른다. 에이전트는 운영 D1 에 `--remote` 로 돌리지 않는다.

## 6. 이 task 의 TC 원문(테스트 계획 2절)

### TC-scripts-smoke-mjs-db-i2-001 결과 수 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 낸다
verifies: AC-scripts-smoke-mjs-db-i2-001; oracle: integration

- 전제: `RESULT_COUNT_SCRIPTS` 에 `conversion-rate`·`yearly-revisit` 이 있는지 먼저 본다. 기간 S = `2026-11-02T00:00:00+09:00`, E = `2026-11-09T00:00:00+09:00`. `sqliteD1()` 에 결과 c01~c10 을 `2026-11-03T12:00:00+09:00` 부터 한 시간 간격으로 넣는다(모두 기간 안이고 KST 2026년 안이다). c08·c09·c10 에 `addMarkers(['c08','c09','c10'], RUN_A, 2026-11-03T23:00:00+09:00)`. 결제 확인 luck-deep 구매를 c01(표지 없음)과 c10(표지됨)에 하나씩 단다. 나머지 결과에는 구매가 없다. 재열람 행(`WeeklyViewRow`)은 빈 목록이다.
- 동작: `marked = await createD1SmokeMarkerStore(db).listMarkedResultIds()`. 전환 대조: `src = createD1ConversionSource(db)` 로 `m = computeConversionExcludingMarked(await src.listPersonalResults(), await src.listLuckDeepPurchases(), parsePeriod(S, E), marked)` 와 `formatMarkedConversion(m)` 을 부른다. 해 단위 재열람: `ResultCreatedSource` 의 결과 목록으로 `y = computeYearlyRevisitExcludingMarked(results, [], marked)` 와 `formatMarkedYearlyRevisit(y, 2026-11-15T21:00:00+09:00)` 을 부른다. 대조로 `smoke_markers` 를 비운 같은 db 에서 두 계산을 다시 하고 `computeConversion` 도 부른다.
- 관측 결과: `marked` 가 `{c08, c09, c10}` 이다. 전환 대조는 `m.conversion.results` 7(분모), `convertedResults` 1(분자), `ratePercent` 가 `ratePercent(1, 7)` 과 같고 `m.excludedMarked` 3 이다. 출력 줄에 `뺀 표지 결과 수: 3` 이 정확히 한 줄 있고 마지막 줄 JSON 의 `results` 7, `convertedResults` 1, `excludedMarked` 3 이다. 해 단위 재열람은 결과 수(ADR-0008 `YearlyRevisitResult` 의 분모 칸)가 7, `y.excludedMarked` 3 이고 출력 줄에 `뺀 표지 결과 수: 3` 이, 마지막 줄 JSON 에 `excludedMarked` 3 이 있다. 대조(표지 표 빔)는 전환 대조 `results` 10, `convertedResults` 2, `excludedMarked` 0 이고 `conversion` 이 `computeConversion(…같은 입력…)` 과 깊게 같으며 해 단위 재열람 분모가 10, `excludedMarked` 0 이다. `RESULT_COUNT_SCRIPTS` 에 둘 밖의 이름이 있으면(ADR-0038 2.1 의 TASK-0a 재확인으로 더한 스크립트) 그 스크립트마다 같은 저장소에서 결과 수 7·뺀 표지 결과 수 3 단언을 이 TC 에 더한다.

### TC-scripts-smoke-mjs-db-i2-006 과거분 후보는 배포 창 안이고 구매 없는 표지 없는 결과만 담고 수는 표지 뺀 결과로 세며 아무것도 쓰지 않는다
verifies: AC-scripts-smoke-mjs-db-i2-006; oracle: integration; observes: EVT-scripts-smoke-mjs-db-i2-01

- 전제: `DEPLOY_WINDOW_MS` 가 1800000 인지 먼저 본다. 배포 시각 T1 = `2026-11-05T10:00:00+09:00`, T2 = `2026-11-06T15:00:00+09:00`. 배포 파일 글은 `# 운영 배포` 줄, 빈 줄, T1 줄, T2 줄이다. 기간 S = `2026-11-01T00:00:00+09:00`, E = `2026-11-10T00:00:00+09:00`. 테스트 파일 안 도우미 `seedBackfillStore(db)` 가 `db = countingD1(sqliteD1())` 에 결과 여섯을 넣는다: `w1` = T1 + 5분, `w2` = T2 + 29분 59초, `w3` = T1 + 10분(결제 확인 luck-deep 구매를 단다), `o1` = T1 + 30분 정각(창 끝은 제외), `o2` = T1 − 1분, `m1` = T2 + 3분(`addMarkers(['m1'], RUN_A, T2 + 3분)` 로 연기 테스트 표지). TC-007·008 도 이 도우미를 쓴다.
- 동작: 결과 표·`purchases`·`smoke_markers` 스냅숏과 `countingD1` 의 batch·run 호출 수를 적는다. `deploys = parseDeployTimes(글)`, `c = selectBackfillCandidates(<ResultCreatedSource 결과 목록>, await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(), await createD1SmokeMarkerStore(db).listMarkedResultIds(), deploys, parsePeriod(S, E))`, `lines = formatBackfillCandidates(c)`, `list = formatCandidateList(c)` 를 부른다. 다시 스냅숏을 읽는다.
- 관측 결과: `c.resultIds` 가 `['w1', 'w2']`(만든 시각 순)이고 `c.deployCount` 2 다. `c.unmarkedResults` 5, `c.unmarkedInWindow` 3, `c.windowSharePercent` 가 `ratePercent(3, 5)` 와 같다. `c.unmarked` 가 `m1` 을 빼고 다섯 결과를 만든 시각 순으로 담고 `w1`·`w2`·`w3` 이 `in`, `o1`·`o2` 가 `out` 이다. `lines` 가운데 JSON 줄은 `record` `unmarked_result` 줄 다섯(결과마다 하나, 키는 `record`·`resultId`·`window` 셋뿐이고 `m1` 줄이 없다)과 마지막 줄 `record` `unmarked_result_summary` 하나이고 요약 줄의 `candidates` 2, `unmarkedResults` 5, `unmarkedInWindow` 3 이다(EVT-scripts-smoke-mjs-db-i2-01 의 기록이다). `parseCandidateList(list)` 가 `['w1', 'w2']` 다. 부른 뒤 스냅숏 셋이 부르기 전과 같고 그 동안 쓰기(insert·update·delete 를 담은 batch·run) 호출이 0 이다.

### TC-scripts-smoke-mjs-db-i2-007 과거분 적용은 목록의 두 아이디에만 과거분 표지 행을 더하고 결과 표를 바꾸지 않는다
verifies: AC-scripts-smoke-mjs-db-i2-007; oracle: integration

- 전제: `seedBackfillStore(db)` 로 TC-scripts-smoke-mjs-db-i2-006 의 저장소를 만들고 그 TC 와 같이 `list` 글(아이디 `w1`·`w2`)을 만든다. 적용 시각 `now` = `2026-11-15T22:00:00+09:00`. `BACKFILL_RUN_ID_PREFIX` 가 `backfill-` 인지 먼저 본다. `deps` = `{ results: <ResultCreatedSource 의 D1 구현(db)>, markers: createD1SmokeMarkerStore(db) }`.
- 동작: 결과 표·`purchases`·`smoke_markers` 스냅숏과 `batchCalls()` 를 적는다. `r1 = await applyBackfill(list, deps, now)` 를 부르고 `formatBackfillApply(r1)` 을 부른다. 다시 스냅숏을 읽는다.
- 관측 결과: `r1` 이 `runId` = `backfillRunId(now)` = `backfill-20261115T130000Z`, `listed` 2, `skippedMissing` 0, `added` 2 다. 적용 동안 insert 를 담은 batch 호출이 정확히 1 이고 insert 를 담은 run 호출이 0 이다(목록 하나를 한 batch 로 쓴다). `smoke_markers` 가 적용 전보다 정확히 두 행 늘고 늘어난 행이 `w1`·`w2` 이며 `run_id` 가 `backfill-20261115T130000Z`, `marked_at` 이 `now` 와 같은 시각이다. 적용 전부터 있던 `m1` 행(`run_id` `RUN_A`)은 값 그대로다. `w3`·`o1`·`o2` 의 표지 행은 없다. 결과 표와 `purchases` 의 행 수와 각 행 값이 적용 전 스냅숏과 같다. `formatBackfillApply(r1)` 마지막 줄이 JSON 한 줄이고 `added` 2 를 담는다.

### TC-scripts-smoke-mjs-db-i2-008 표지 빼기는 과거분 표지 하나만 지우고 연기 테스트 표지와 표지 없는 아이디는 건너뛴다
verifies: AC-scripts-smoke-mjs-db-i2-008; oracle: integration

- 전제: `seedBackfillStore(db)` 뒤 TC-scripts-smoke-mjs-db-i2-007 과 같이 `w1`·`w2` 를 `applyBackfill` 로 적용한 저장소다(`db = countingD1(sqliteD1())`, `markers = createD1SmokeMarkerStore(db)`). 빼기 목록 글 `rm` 은 `# 뺄 표지` 줄, 빈 줄, `w1`, `m1`, `o1`, `w1`(같은 아이디를 한 번 더) 줄이다.
- 동작: 결과 표·`purchases`·`smoke_markers` 스냅숏과 `batchCalls()` 를 적는다. `x = await removeBackfill(rm, markers)` 와 `out = formatBackfillRemove(x)` 를 부른다. 다시 스냅숏을 읽는다. 따로 같은 저장소에서 `await markers.removeBackfillMarkers(['m1'])`(SQL 쪽 조건만으로 연기 테스트 표지를 지키는지), `await markers.removeBackfillMarkers([])`(그 동안 batch·run 호출 수), `await markers.listMarkers(['o1', 'w2', 'm1'])` 를 부른다.
- 관측 결과: `x.listed` 3(중복을 뺀 수), `x.removed` 1, `x.removedResultIds` `['w1']`, `x.skippedSmokeRun` `['m1']`, `x.skippedUnmarked` `['o1']` 이다. 빼기 동안 delete 를 담은 batch 호출이 정확히 1 이고 delete 를 담은 run 호출과 insert·update 를 담은 호출이 0 이다(읽기 호출 수는 묻지 않는다). `smoke_markers` 가 정확히 두 행이고 `w2`(`run_id` `backfill-20261115T130000Z`)와 `m1`(`run_id` `RUN_A`)이며 값이 빼기 전과 같다. 결과 표와 `purchases` 의 행 수와 각 행 값이 빼기 전 스냅숏과 같다. `out` 마지막 줄이 JSON 한 줄이고 키가 `record`·`listed`·`removed`·`removedResultIds`·`skippedSmokeRun`·`skippedUnmarked` 이며 `record` 가 `smoke_marker_removed`, 값이 `x` 와 같다. `removeBackfillMarkers(['m1'])` 은 `{ removed: [] }` 이고 `m1` 행이 그대로다. `removeBackfillMarkers([])` 는 `{ removed: [] }` 이고 batch·run 호출이 0 이다. `listMarkers(['o1', 'w2', 'm1'])` 는 `[{ resultId: 'w2', runId: 'backfill-20261115T130000Z' }, { resultId: 'm1', runId: RUN_A }]`(받은 순서, 표지 없는 `o1` 은 없음)이다.

### TC-scripts-smoke-mjs-db-i2-009 표지 2증분 판에서도 결과 화면·결제 구획의 기존 GA4 이벤트가 앞 에픽 정의 그대로 나간다
verifies: AC-scripts-smoke-mjs-db-i2-001; oracle: widget; observes: EVT-scripts-smoke-mjs-db-i2-03, EVT-scripts-smoke-mjs-db-i2-04; baseline: green

- 전제: AC-scripts-smoke-mjs-db-i2-001 의 결과 수를 견주는 참고 지표 MET-scripts-smoke-mjs-db-i2-03 의 분모(`result_view`)와 보조 값(`checkout_view`)이 이 증분 뒤에도 그대로 나는지 보는 회귀다. criteria.json 의 MET-scripts-smoke-mjs-db-i2-03 이 `result_view` 를 읽는다(design-qa-06). 이 증분은 GA4 이벤트를 바꾸지 않으므로 쓰자마자 green 이다. GA4 대역, 유형 키 K, `TypeSeenStore` 대역, `now`, jsdom 주소는 e2-e3-54-23 테스트 계획 TC-e2-e3-54-23-022 와 같다. 결제 진입은 TC-e2-e3-54-23-018 의 진입점 `followLuckDeepEntryForTest` 를 국내 판매 갈래(`KR`, 판매 열림, 구매 없음)로 쓴다.
- 동작: `<ResultViewTracker typeKey={K} store={store} now={now} />` 를 한 번 렌더한다. GA4 대역을 다시 놓고 `obs.anchor` 가 `checkout_section` 인 결과 하나로 `followLuckDeepEntryForTest` 를 부른다.
- 관측 결과: 첫 렌더 뒤 `result_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ type_key: K, type_changed: 'false' }` 다(EVT-scripts-smoke-mjs-db-i2-03). 진입을 따라간 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-scripts-smoke-mjs-db-i2-04). 두 경우 모두 이벤트 이름·매개변수 어디에도 `smoke`·`backfill` 문자열이 없다(표지는 이용자 화면에 드러나지 않는다, PRD 5절).

### TC-scripts-smoke-mjs-db-i2-010 연기 테스트 표지는 backfill- 로 시작하는 실행 아이디를 받지 않는다
verifies: AC-scripts-smoke-mjs-db-i2-008; oracle: integration

- 전제: 빼기 명령은 실행 아이디 접두로 과거분 표지를 가른다(ADR-0038 2.5). 연기 테스트 요청이 `backfill-` 로 시작하는 실행 아이디로 표지를 남기면 그 표지가 빼기 대상이 되므로 이 TC 가 그 전제를 본다. `BACKFILL_RUN_ID_PREFIX` 를 `apps/web/server/smoke-marker/marker.ts` 에서 import 해 `backfill-` 인지 먼저 본다. 서버 로그(`console.log`·`console.warn`·`console.error`)를 대역으로 모은다. 헤더는 `{ [SMOKE_TOKEN_HEADER]: TEST_SECRET, [SMOKE_RUN_HEADER]: <실행 아이디> }` 로 만든다.
- 동작: `resolveSmokeMarker(new Headers(헤더), TEST_SECRET)` 를 실행 아이디 넷으로 부른다: (가) `backfill-20261115T130000Z`, (나) `backfill-x`, (다) 대조 `RUN_A`, (라) 대조 `Backfill-20261115T130000Z`(대문자로 시작).
- 관측 결과: (가)·(나) 는 null 이고 경우마다 거부 로그 한 줄에 `smoke_marker_rejected` 와 `reason=run_id` 가 있으며 로그 어디에도 `TEST_SECRET` 이 없다. (다) 는 `{ runId: RUN_A }` 다. (라) 는 `{ runId: 'Backfill-20261115T130000Z' }` 다(빼기의 SQL 조건 `substr(run_id, 1, 9) = 'backfill-'` 과 같이 소문자 접두만 막는다). `smoke-backfill.ts` 의 `BACKFILL_RUN_ID_PREFIX` 도 같은 값이다.

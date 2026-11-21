# TASK-2 설계 사본 (scripts-smoke-mjs-db)

TASK-2 가 따르는 ADR-0031 2.4·2.5·2.6·2.7절 원문 사본이다. 인용 줄(`> `)은 원문 그대로다. 6절 시그니처 전부, S4a 가 Source 에서 본 값, 테스트 계획 1·4절과 TC 원문은 같은 디렉터리 [TASK-0a.md](./TASK-0a.md) 2.3·3·4절에 있다. 이 task 의 TC 는 그 4.3절의 TC-scripts-smoke-mjs-db-005·006·007·008 이다.

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0031-smoke-test-markers.md | 262413e7d4656c0cd3669abef97b51504aa48c01 |
| epics/scripts-smoke-mjs-db/test-plan.md | 51e6444e3343ebe3697c11cc65504d41cf2ad02f |
| epics/scripts-smoke-mjs-db/analytics-spec.md | 4400000ff2d21eea40bd213fb0f8ef4c52676fe4 |

## 1. ADR-0031 2.4 결과 수 운영 스크립트(REQ-scripts-smoke-mjs-db-004)

> - 목록(`RESULT_COUNT_SCRIPTS`): `conversion-rate`(ADR-0018), `yearly-revisit`(ADR-0008). TASK-0a 가 `apps/web/scripts/ops/` 와 `apps/web/server/metrics/` 에서 결과 표 행을 세는 다른 스크립트를 찾으면 같은 꼴로 더하고 N절에 적는다(REQ-scripts-smoke-mjs-db-004 의 「S3 가 목록으로 정한」 은 이 규칙이다).
> - 표지 목록은 `SmokeMarkerStore.listMarkedResultIds()` 로 읽는다. 읽는 칸은 `smoke_markers.result_id` 하나다(`SMOKE_MARKER_READ_COLUMNS`).
> - 전환 대조: `computeConversionExcludingMarked(results, purchases, period, marked)` 가 `{ conversion: ConversionResult; excludedMarked: number }` 를 낸다.
>   - `excludedMarked` = 기간 안(`from <= createdAt < to`)에 만든 개인 결과 가운데 표지된 결과 수.
>   - `conversion.results`·`convertedResults`·`ratePercent` 는 표지된 결과를 뺀 결과로 ADR-0018 2절 정의 그대로 센다. 표지된 결과에 딸린 구매는 분자에 들지 않는다.
>   - `conversion.orphanPaid` 정의는 그대로다(결과 행이 없는 구매). 표지된 결과는 행이 있으므로 그 구매가 orphan 으로 바뀌지 않는다. 그래서 표지 결과를 걸러 낸 결과 목록을 `computeConversion` 에 그대로 넘기지 않고 orphan 은 전체 결과 목록으로 센다.
>   - AC-scripts-smoke-mjs-db-005 의 저장소에서 결과 수 7, 결제 확인 결과 수 1, `excludedMarked` 3 이다.
>   - ADR-0018 의 `computeConversion`·`ConversionResult`·`formatConversion`·`CONVERSION_READ_COLUMNS` 는 바꾸지 않는다. 표지를 빼는 것은 새 함수다. 그래서 그 에픽의 시험(통째 비교 포함)은 그대로 green 이다. ADR-0018 2절 「전환 대조는 기존 결과·구매 칸만 읽는다」 는 이 ADR 로 「`conversion-rate` 스크립트는 그 칸과 `smoke_markers.result_id` 를 읽는다」 로 바뀐다. 표지 표가 비면 수가 이 에픽 전과 같아 AC-result-expectation-gap-019 는 그대로 선다(A-scripts-smoke-mjs-db-07). ADR-0018 파일은 고치지 않는다(끝난 에픽의 승인 묶음이다).
>   - `conversion-rate` 출력은 `formatMarkedConversion` 이다. ADR-0018 의 줄 뒤(JSON 줄 앞)에 `뺀 표지 결과 수: <n>` 한 줄이 늘고 끝 JSON 에 `excludedMarked` 칸이 는다. CLI 인자·종료 코드는 그대로다.
>   - 인수 시험 영향(design-engineer-03): 응답 타입 `ConversionResult` 에는 칸을 더하지 않으므로 그것을 통째로 견주는 시험은 그대로다. 늘어나는 것은 스크립트 출력의 줄 하나와 끝 JSON 칸 하나뿐이다. 앞 에픽 시험 가운데 `conversion-rate`·`yearly-revisit` CLI 의 출력 전체나 끝 JSON 을 통째로 견주는 것(`toEqual` 류)이 있으면 그 스크립트 출력을 바꾸는 구현 task 가 같은 task 에서 그 기대값에 `뺀 표지 결과 수: 0` 줄과 `excludedMarked: 0` 을 더한다(표지 표가 빈 저장소라 다른 값은 그대로다). 수를 바꾸지 않는 기대값 갱신이라 AC-result-expectation-gap-017~019 의 판정 내용은 바뀌지 않는다. TASK-0a 가 그런 시험이 있는지 찾아 그 task 의 범위에 적는다.
> - 해 단위 재열람: `computeYearlyRevisitExcludingMarked(results, rows, marked)` 가 `{ revisit: YearlyRevisitResult; excludedMarked }` 를 낸다. 분모·분자는 표지된 결과를 뺀 결과로 ADR-0008 정의 그대로 세고 `excludedMarked` 는 `kstYear(createdAt) === 2026` 인 표지 결과 수다. `yearly-revisit` 출력은 `formatMarkedYearlyRevisit`(`뺀 표지 결과 수` 한 줄, JSON 칸 `excludedMarked`)이고 `--record` 가 쓰는 `revisit_reports` 행은 뺀 뒤 수다.
> - AC-scripts-smoke-mjs-db-005 의 「다른 결과 수 스크립트」 는 `yearly-revisit` 이다. 이 스크립트는 기간 인자 없이 KST 2026년에 만든 결과를 세므로 그 TC 의 저장소는 결과 열 개를 모두 KST 2026년 안(그리고 `conversion-rate` 의 기간 안)에 둔다. 그러면 두 스크립트가 같은 저장소에서 결과 수 7 과 `excludedMarked` 3 을 낸다.

S4a 가 본 앞 에픽 시험(TASK-0a.md 3절): `apps/web/scripts/ops/__tests__/conversion-rate.test.ts` 와 `integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts` 는 끝 JSON 을 `toMatchObject`·존재 확인으로만 본다. 통째 비교는 보지 못했다. TASK-0a 대응표가 다르게 적었으면 그 표를 따른다. QA 소유 인수 시험(`integration_test/acceptance/**`)을 고쳐야 하면 이 task 에서 고치지 않고 멈춘다(N절).

`yearly-revisit` 은 `revisit-cli.ts` 의 `runRevisit(…, deps, (args, stores, ranAt) => …)` 로 저장소 묶음(`results`·`views`·`reports`)을 받는다. 표지 저장소를 이 묶음에 더해 시험 deps 로 넘길 수 있게 한다. `conversion-rate` 는 `runPeriodOps` 가 연 `db` 로 `createD1SmokeMarkerStore(db)` 를 만든다.

## 2. ADR-0031 2.5 표지 점검 스크립트(REQ-scripts-smoke-mjs-db-005, MET-scripts-smoke-mjs-db-01)

> - `apps/web/scripts/ops/smoke-marker-check.ts --summary <파일>`. 파일은 연기 테스트 출력을 그대로 저장한 것(`node scripts/smoke.mjs … | tee <파일>`)이고 `parseSmokeRunSummary` 가 마지막 `smoke_run_summary` 줄을 읽는다.
> - `checkSmokeRun(summary, existingResultIds, marked)`: 요약의 아이디 가운데 결과 표에 있고(`ResultCreatedSource.listResultsCreated()` 의 아이디) 표지 표에 없는 아이디를 `unmarkedResultIds` 로, 그 수를 `unmarked` 로 낸다. 결과 표에 없는 아이디 수는 `missingFromResults` 로 따로 낸다(AC-scripts-smoke-mjs-db-006: 표지 없는 수 1, 그 아이디 하나).
> - 출력: 실행 아이디·점검 시각(`formatKst`)·확인한 수·표지 없는 수·아이디 줄 뒤 JSON 한 줄 `{"record":"smoke_run_checked","runId":…,"checked":n,"missingFromResults":n,"unmarked":n,"unmarkedResultIds":[…],"leak":"none" | "1_2" | "3_or_more"}`. `leak` 은 `unmarked` 가 0·1~2·3 이상이다(hypothesis 3절 조기 중단의 3건). 이 줄이 analytics-spec EVT-scripts-smoke-mjs-db-01 기록이다.
> - 종료 코드: 0 표지 없는 결과 0, 2 하나 이상(ADR-0008 `revisit-mondays` 와 같은 꼴), 1 실패(요약 줄 없음·꼴 오류 포함). 읽기만 한다.

## 3. ADR-0031 2.6 과거분 표지 스크립트(REQ-scripts-smoke-mjs-db-006, MET-scripts-smoke-mjs-db-02)

> - 후보 내기(적용 없이): `backfill-smoke-markers --from <S> --to <E> --deploys <파일> [--out <파일>]`.
>   - 배포 시각 파일은 한 줄에 오프셋이 붙은 ISO 8601 하나다(`#` 줄·빈 줄 무시, `parseDeployTimes`). 운영자가 Cloudflare 배포 목록에서 옮긴다. 꼴이 틀린 줄이 있으면 종료 코드 1.
>   - 배포 창은 배포 시각 `t` 에 대해 `t <= createdAt < t + 30분`(`DEPLOY_WINDOW_MS`, hypothesis MET-scripts-smoke-mjs-db-02 정의).
>   - 후보 = `[S, E)` 에 만든 개인 결과 가운데 어느 배포 창 안에 들고, 결제 확인 구매(`purchases` 의 `settled = 1` 이고 `target_id` 가 그 결과 아이디인 행, 상품·환불 여부와 상관없이)가 딸리지 않고, 아직 표지가 없는 결과다(`selectBackfillCandidates`). 결제 확인 구매가 딸린 결과는 실제 이용자로 보고 뺀다(A-scripts-smoke-mjs-db-09). 읽는 칸은 결과의 아이디·만든 시각, `purchases.target_id`·`settled`, `smoke_markers.result_id` 뿐이다. 개인정보 열을 읽지 않는다.
>   - 출력: 기간·배포 수·후보 수·후보 아이디 줄과 MET-scripts-smoke-mjs-db-02 값(기간 안 표지 없는 결과 수 `unmarkedResults`, 그 가운데 배포 창 안 `unmarkedInWindow`, 비율 `windowSharePercent` = `ratePercent`) 줄을 낸다. 그 뒤에 기간 안 표지 없는 개인 결과 하나마다 JSON 한 줄 `{"record":"unmarked_result","resultId":…,"window":"in" | "out"}`(결과 만든 시각 순)을 내고 마지막에 요약 JSON 한 줄 `{"record":"unmarked_result_summary","from":…,"to":…,"deploys":n,"candidates":n,"unmarkedResults":n,"unmarkedInWindow":n,"windowSharePercent":…}` 을 낸다. 결과마다 한 줄인 것은 MET-scripts-smoke-mjs-db-02 의 세는 단위가 결과 행이라 기록 수가 곧 분모(전체 줄)·분자(`window` = `in` 줄)가 되게 하려는 것이다(analytics-spec EVT-scripts-smoke-mjs-db-02, criteria.json). 결과 아이디 밖의 값은 싣지 않는다. 마지막 줄이 요약이라 「사람이 읽는 줄 뒤 끝 JSON 한 줄」(ADR-0003) 꼴은 그대로다. `--out` 을 주면 후보 목록 파일(머리 `#` 줄에 기간·배포 수, 이어 한 줄에 아이디 하나, `formatCandidateList`)을 쓴다. 저장소에는 아무것도 쓰지 않는다(AC-scripts-smoke-mjs-db-007).
> - 적용: `backfill-smoke-markers --apply <목록 파일>`.
>   - 목록 파일은 위 꼴이다(`parseCandidateList`, 운영자가 의심스러운 줄을 지울 수 있다). 결과 표에 없는 아이디는 건너뛰고 그 수를 낸다.
>   - 남은 아이디마다 표지 행을 한 `db.batch` 에 `insert into smoke_markers (result_id, marked_at, run_id) values (?1, ?2, ?3) on conflict (result_id) do nothing` 으로 쓴다. 실행 아이디는 `backfillRunId(now)` = `backfill-<YYYYMMDDTHHmmssZ>`(과거분 표지를 나타내는 실행 아이디, PRD 용어집 run_id)이고 `marked_at` 은 적용 시각이다. 결과 표와 다른 표는 읽기만 한다(AC-scripts-smoke-mjs-db-008).
>   - 이 갈래(목록 글 읽기 → 결과 표에 없는 아이디 건너뛰기 → `addMarkers`)는 저장소를 인자로 받는 함수 `applyBackfill(listText, deps, now)` 하나가 한다. CLI 는 운영 저장소 기본값(`get*`)을 넘겨 부르기만 하고, 시험은 `sqliteD1()` 위 D1 구현을 넘긴다(6절).
>   - 출력: 실행 아이디·적용 시각·목록 수·건너뛴 수·더한 수 뒤 JSON 한 줄. 종료 코드 0 성공, 1 실패.
> - 잘못 단 표지는 운영자가 `delete from smoke_markers where result_id = …` 로 지운다(PRD 6절, 명령은 다음 증분).

S4a 의 읽기: 기존 운영 스크립트는 `ops-readonly-d1.ts` 로 D1 을 읽기 전용으로 연다. `--apply` 는 표지 표에 써야 하므로 쓰기 길은 기존 쓰기 스크립트 `apps/web/scripts/ops/backfill-opened-at.ts` 의 길을 따른다. 에이전트는 `--remote` 로 돌리지 않는다(기존 스크립트 머리 주석과 같다).

## 4. ADR-0031 2.7 배포(체크리스트 원문)

> 배포 체크리스트는 Source `.planning/epics/scripts-smoke-mjs-db/deploy-checklist.md`(경로는 ADR-0020·0030 과 같은 가정)이고 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거를 적는다.
>
> - 배포 전 확인.
>   1. 지난 4주 배포 수: 운영자가 Cloudflare 배포 목록(`wrangler deployments list`)에서 배포 전 28일 동안의 운영 배포 수를 적는다(A-scripts-smoke-mjs-db-08). 6번 미만이면 42일 안에 실행 10번이 어려우니 PO 에게 알린다. 배포를 막지는 않는다.
>   2. 미리보기 바인딩: 미리보기 판이 운영 D1 을 쓰는지 적는다(TASK-0a 확인 값). 쓰면 미리보기 Worker 에도 4의 시크릿을 둔다.
>   3. 배포할 커밋의 시험 근거: 배포 커밋에서 CIC-0001 이 green 이고 이 에픽 자동 TC(AC-scripts-smoke-mjs-db-001~008)와 result-expectation-gap 전환 대조 TC(AC-result-expectation-gap-017~019)가 CIC-0002 리포트나 같은 커밋 로컬 실행에서 green 이다.
>   4. 토큰: 운영자가 32자 이상 무작위 값(`openssl rand -hex 32`)을 만들어 운영자 터미널의 비밀 저장소에만 두고 `wrangler secret put SMOKE_MARKER_TOKEN` 으로 운영 Worker(2에 따라 미리보기도)에 둔다. 값은 문서·체크리스트·저장소에 적지 않고 「설정함」 과 시각만 적는다.
> - 순서: ① 이관을 운영 D1 에 적용하고 적용 시각과 `select count(*) from smoke_markers`(0)를 적는다. 옛 코드는 새 표를 읽지 않는다. ② 시크릿을 둔다(배포 전 확인 4). 옛 코드는 이 값을 읽지 않는다. ③ 코드를 배포하고 배포가 끝난 시각 D 를 운영 배포 기록에서 읽어 적는다. D 가 판정 기간의 시작이다(hypothesis 3절). ④ 같은 배포의 연기 테스트를 `SMOKE_MARKER_TOKEN` 을 둔 터미널에서 돌려 출력을 저장하고 종료 코드와 `smoke-marker-check` 출력을 「실행 1」 로 적는다. ⑤ `backfill-smoke-markers --from 2026-10-17T00:00:00+09:00 --to <D> --deploys <파일> --out <파일>` 로 후보를 내 운영자가 훑어보고(결제 확인 구매가 딸린 결과는 이미 빠졌다) `--apply` 한다. 후보 수·적용 수와 그때 출력의 MET-scripts-smoke-mjs-db-02 (가) 값을 적는다.
> - 판정 기간 중: 운영 배포마다 ④를 한 번 하고 실행 아이디·종료 코드·`smoke-marker-check` JSON 줄을 「실행 N」 으로 적는다. 판정 기간 동안 과거분 표지 적용은 하지 않는다(판정 값 (나)는 `backfill-smoke-markers` 를 적용 없이 판정 기간에 대고 돌려 읽는다). 한 실행이 표지 없는 결과를 3건 이상 남기면 원인을 고친 뒤 그 실행부터 다시 센다(hypothesis 3절 조기 중단).
> - 롤백: 코드를 되돌리면 표지 쓰기와 표지 빼기가 함께 멈추고 결과 수 스크립트가 지금처럼 모두 센다. 표와 표지 행은 지우지 않는다(표 추가만 하는 이관이라 옛 코드와 함께 선다). 시크릿은 `wrangler secret delete SMOKE_MARKER_TOKEN` 으로 지울 수 있다.
> - 토큰이 샜을 때: 새 값으로 `wrangler secret put` 하고 터미널 값을 바꾼다. 샌 기간에 체크리스트에 없는 실행 아이디로 쓰인 표지 행을 운영자가 지운다(결과 행은 그대로).
> - 실패 관측: 연기 테스트 종료 코드(1 표지 누락·확인 실패, 2 토큰 없음), `smoke-marker-check` 종료 코드 2, 서버 로그의 `smoke_marker_rejected` 줄 수, 결과 만들기 경로의 5xx(표지 batch 실패는 결과 행도 쓰지 않으므로 기존 오류와 같은 꼴로 보인다).

체크리스트 꼴은 앞 에픽 체크리스트(`.planning/epics/result-expectation-gap/` 아래 deploy-checklist)를 따른다. 마이그레이션 번호는 TASK-0a 가 정한 값(S4a 가 본 값 `0009`)을 쓴다.

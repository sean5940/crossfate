# TASK-2 설계 사본 (scripts-smoke-mjs-db-i2)

TASK-2 가 따르는 ADR-0038 2.2·2.3절과 7절 「이 증분이 지킬 전제」 원문, 이 task 의 TC 원문(TC-scripts-smoke-mjs-db-i2-002·003·004·005)이다. 인용 줄(`> `)은 원문 그대로다. 6절 시그니처 전부와 S4a 가 Source 에서 본 값(`smoke.mjs` 의 종료·아이디 자리, 배선 시험)은 [TASK-0a.md](./TASK-0a.md) 1·3절, 테스트 계획 공통 규칙은 [TASK-0d.md](./TASK-0d.md) 1절이다. 「그대로」 라고 가리킨 ADR-0031 2.5 원문은 1증분 사본 `.planning/epics/scripts-smoke-mjs-db/context/TASK-2.md` 2절에 있다.

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0038-smoke-marker-finish.md | fb54273c43ec6b9a1aa9929f850e26b37cded223 |
| epics/scripts-smoke-mjs-db-i2/test-plan.md | 7f86a76127e794d6dbc4caaf942f9276f8218f41 |
| epics/scripts-smoke-mjs-db-i2/analytics-spec.md | 8e9910b0b78b08a0c9f260be00667e4dfa6ef34a |

## 1. ADR-0038 2.2 연기 테스트 부분 요약(REQ-scripts-smoke-mjs-db-i2-003)

> - 가드: `scripts/smoke-lib.mjs` 에 `runGuardedSmoke(options)` 를 더한다. `smoke.mjs` 는 `guardSmokeTarget` 통과 뒤의 흐름 전체(영어판 모드 분기 뒤 기존 모드의 `launch()` 부터 브라우저 닫기까지)를 `body(recorder)` 비동기 함수로 옮겨 이 가드에 넘긴다. 가드가 하는 일:
>   1. 시작 줄을 낸다(아래).
>   2. `body` 를 부른다. `body` 는 결과를 만든 뒤 아이디를 읽을 때마다 `recorder.addResultId(id)` 를 부르고(ADR-0031 2.2 의 `resultIdFromUrl` 자리), 흐름 끝에 닿으면 기존 `summarizeResults` 의 종료 코드(0·1)를 돌려준다. 1 은 단계 하나 이상이 실패로 기록됐다는 뜻이다(ADR-0015 의 「실패를 기록하고 다음 단계로 간다」 그대로).
>   3. 흐름 실패(`flowFailed`)를 정한다: `body` 가 throw 했거나 1 을 돌려줬으면 참, 0 을 돌려줬으면 거짓이다.
>   4. `finishSmokeRun({ …, stepsExitCode: flowFailed ? 1 : 0, aborted: flowFailed, abortOnCheckFailure: true })` 를 부른다. 이 함수가 끝 확인·요약 줄·종료 코드를 정한다(아래 「중단 표시」).
>   5. 요약에 중단 표시가 붙었으면 표준 오류에 한 줄 `smoke_run_aborted reason=<error|step_failed|marker_check_failed>` 를 쓴다. 갈래는 throw → `error`(뒤에 ` error=<오류 이름>: <메시지 첫 줄>` 를 붙인다), 1 을 돌려줌 → `step_failed`, 흐름은 통과했고 끝 확인이 실패 → `marker_check_failed` 다. 브라우저 닫기는 `body` 의 `finally` 몫이다(가드는 브라우저를 모른다).
>   6. `finishSmokeRun` 의 `exitCode` 를 돌려준다. `smoke.mjs` 는 그 값으로 `process.exit` 한다.
> - 「중간에 실패」 의 뜻(REQ-scripts-smoke-mjs-db-i2-003, PRD N절 「단계 오류·응답 오류·확인 실패」): 아래 셋 가운데 하나로 1 로 끝나는 실행이다. 셋 모두 요약에 `"aborted": true` 가 붙는다.
>   1. 단계 오류: `body` 가 throw 해 흐름이 끊겼다.
>   2. 응답 오류와 단계의 확인 실패: 단계 하나가 실패로 기록되고 흐름이 이어졌다(`body` 가 1 을 돌려줌). 결과 만들기 요청이 500 을 받은 경우가 여기나 1에 든다. `smoke.mjs` 가 그 응답을 throw 로 다루든 실패 기록으로 다루든 가드가 같은 중단 요약을 내므로 AC-scripts-smoke-mjs-db-i2-003 이 `smoke.mjs` 의 단계별 처리 방식에 기대지 않는다.
>   3. 끝 표지 확인 실패: 흐름은 통과했지만 `markerCheck` 가 `failed` 다(확인 경로 오류, 토큰을 주고 아이디 0 — 1증분 TASK-1 PR #571 이 정한 확인 실패).
> - 중단 표시가 붙지 않는 1 종료는 하나뿐이다: 흐름이 모두 통과하고 끝 확인이 성공했는데(`markerCheck` `ok`) 표지 없는 아이디가 있는 실행이다. 이것은 단계도 확인도 실패하지 않고 끝까지 간 실행이 누락을 찾은 것이라 1증분 AC-scripts-smoke-mjs-db-003 과 같은 완료 요약이다(PRD AC-scripts-smoke-mjs-db-i2-002 의 「끝까지 간 실행 요약」). 그 누락은 요약의 `unmarkedResultIds` 와 표지 점검 스크립트가 센다.
> - 「결과 만들기 요청을 하나 이상 보낸 뒤」 조건: 가드는 시작 줄을 낸 뒤의 모든 실패에 요약을 낸다. 결과 만들기 요청 전에 실패한 실행도 `resultIds: []` 인 중단 요약을 내므로 REQ 가 요구하는 경우를 모두 덮는다(더 넓다).
> - `body` 안에 `process.exit` 호출과 잡지 않은 거부를 남기지 않는다. 그 길로 끝나면 가드가 요약을 내지 못한다. TASK-0a 가 `smoke.mjs` 의 `launch()` 뒤 `process.exit`·`process.exitCode` 자리를 모두 찾아 throw 로 바꿀 자리로 task 범위에 적는다. 결과 만들기 단계가 2xx 가 아닌 응답이나 결과 페이지 도달 실패를 실패로 기록하는지(통과로 남는 길이 없는지)도 TASK-0a 가 확인한다.
> - 요약 꼴: 1증분 `smoke_run_summary` 줄에 칸 `"aborted": true` 를 중단된 실행에만 더한다. 중단 표시가 없는 실행(흐름 통과·끝 확인 `ok`·`skipped`)의 줄은 1증분과 글자까지 같다(칸이 없다). `finishSmokeRun` 을 새 인자 없이 부르면 1증분 동작·출력 그대로라 1증분 TC-scripts-smoke-mjs-db-003 의 네 경우(직접 호출)가 기대값 그대로 서고 이미 저장한 1증분 요약 파일도 그대로 읽힌다. 읽는 쪽(`parseSmokeRunSummary`)은 칸이 없으면 `false` 로 본다.
> - 중단 표시: `finishSmokeRun` 의 요약 `aborted` 는 `options.aborted === true` 이거나 `options.abortOnCheckFailure === true` 이고 끝 확인 결과가 `failed` 일 때 참이다. 둘 다 기본값이 거짓이다.
> - 흐름 실패 실행의 끝 확인: 모은 아이디가 하나 이상이고 토큰이 있으면 흐름 통과 실행과 같은 확인 요청을 한 번 보낸다(`markerCheck` `ok`·`failed`). 확인 경로가 응답하지 않아도 요약 줄은 낸다. 모은 아이디가 0 이면 확인 요청을 보내지 않고 `markerCheck` 는 `skipped`, `resultIds` 는 `[]` 다(PRD N절: 결과를 만들기 전에 멈춘 실행은 남은 결과가 없다). 종료 코드는 중단이면 늘 1 이다.
> - 흐름 통과 실행에서 토큰을 주고 아이디가 0 이면 `markerCheck` `failed`·종료 1(1증분 TASK-1 PR #571 이 정한 것)을 그대로 두고 위 3 에 따라 중단 표시를 단다. 흐름이 결과를 만드는 단계를 통과했으므로 아이디 0 은 아이디 모으기 결함이다.
> - 시작 줄(PRD N절의 S3 결정): 가드가 `body` 를 부르기 전에 JSON 한 줄 `{"kind":"smoke_run_start","runId":…,"baseUrl":<origin>,"startedAt":<UTC Z ISO>}` 을 표준 출력에 낸다(`formatSmokeRunStart`). 강제 종료로 요약이 없는 실행도 운영자가 이 줄에서 시작 시각을 옮겨 `--window` 에 넣는다. `guardSmokeTarget` 이 막은 실행은 시작 줄을 내지 않는다(1증분 TC-scripts-smoke-mjs-db-004 의 「표준 출력에 첫 단계 줄이 없다」 와 어긋나지 않는다).
> - 영어판 모드: 이번 증분도 끝 확인과 요약을 붙이지 않는다(PRD 6절). 끝 두 줄 꼴(ADR-0015)을 지키려고 시작 줄도 영어판 모드에는 내지 않는다. 영어판 모드 결과는 운영자가 터미널 시각으로 `--window` 에 센다(hypothesis MET-scripts-smoke-mjs-db-i2-02).
> - 강제 종료 신호(SIGTERM·SIGINT)를 받은 실행은 다음 증분이다(PRD 6절). 가드는 신호 처리기를 걸지 않는다.
> - ADR-0031 과 다른 점: ADR-0031 2.2 는 `smoke.mjs` 가 브라우저를 닫은 뒤 `finishSmokeRun` 을 직접 부른다고 적었다. 이제는 `runGuardedSmoke` 가 부른다. `finishSmokeRun` 은 선택 인자 `aborted`·`abortOnCheckFailure` 를 더할 뿐 기존 호출(두 인자 없음)의 동작과 출력이 같다. ADR-0031 2.2 의 「다른 단계가 실패해도 끝까지 간 실행이면 완료 요약을 낸다」 는 가드를 거친 실행에서는 「단계가 실패한 실행은 중단 요약을 낸다」 로 바뀐다(REQ-scripts-smoke-mjs-db-i2-003).

S4a 의 읽기(TASK-0a.md 3절): 지금 `smoke.mjs` 에서 `launch()`(398행)·`newMarkedContext`(399행)·`newPage`(400행)는 `try` 밖이다. `body` 로 옮기면 이 셋의 throw 가 가드의 `reason=error` 로 잡힌다. 흐름 안의 `catch (e) { check("흐름이 끝까지 진행된다", false, …) }`(978행)는 throw 를 실패 기록으로 바꾸므로 그 갈래는 `step_failed` 가 된다. 둘 다 ADR 이 받아들인 길이다. `noteResult`·`noteMatchResults` 가 모듈 전역 `resultIds` 대신 `recorder.addResultId` 를 부른다. `launch()` 앞의 `process.exit` 셋(182·190·195행)은 가드 밖이라 그대로다. `scripts/smoke-marker-wiring.test.mjs` 70~77행의 「`finishSmokeRun(` 한 번」·「`process.exit(finished.exitCode)`」 단언은 새 배선(「`runGuardedSmoke(` 한 번」·그 반환 종료 코드로 끝냄)으로 이 task 가 고친다(엔지니어 시험).

## 2. ADR-0038 2.3 표지 점검 스크립트(REQ-scripts-smoke-mjs-db-i2-002·004)

> - 요약 모드 `smoke-marker-check --summary <파일>`: ADR-0031 2.5 그대로다. `checkSmokeRun` 이 요약의 중단 표시를 결과 칸 `aborted` 로 옮기고 사람이 읽는 줄에 `중단된 실행: 예|아니오` 한 줄을 더한다. 요약 줄이 여럿이면 마지막 `smoke_run_summary` 줄을 읽는다(ADR-0031 그대로). 시작 줄(`smoke_run_start`)은 읽지 않는다.
> - 시각 창 모드 `smoke-marker-check --window --from <S> --to <E>`: 둘 다 오프셋이 붙은 ISO 8601(`parseIsoWithOffset`)이고 `S <= E` 가 아니면 종료 1. `checkSmokeWindow(results, marked, window)` 가 `S <= createdAt < E + 15분`(`RUN_WINDOW_TAIL_MS` = 900000)인 개인 결과 가운데 표지 표에 없는 것을 만든 시각 순으로 낸다. 결과 목록은 ADR-0008 `ResultCreatedSource.listResultsCreated()`(아이디·만든 시각만), 표지는 `listMarkedResultIds()` 다. 창 끝은 배포 창(ADR-0031 2.6)과 같이 반열린 구간이다. AC-scripts-smoke-mjs-db-i2-005 의 E 뒤 10분은 들고 20분은 빠진다.
> - `--summary` 와 `--window` 를 함께 주거나 둘 다 없으면 종료 1. 실행 아이디를 아는 요약 없는 실행이면 `--run-id <아이디>` 를 함께 줄 수 있고(꼴은 `SMOKE_RUN_ID_PATTERN`), 주지 않으면 기록의 `runId` 는 null 이다.
> - 끝 JSON(EVT-scripts-smoke-mjs-db-i2-02 기록) 칸: `record`(`smoke_run_checked`), `mode`(`summary`·`window`), `runId`, `aborted`(요약 모드는 참·거짓, 시각 창 모드는 null: 중단 여부를 모른다), `window`(시각 창 모드는 `{"from":…,"to":…}` UTC Z ISO, 요약 모드는 null), `checked`(요약 모드는 요약 아이디 수, 시각 창 모드는 창 안 개인 결과 수), `missingFromResults`(시각 창 모드는 0), `unmarked`, `unmarkedResultIds`, `leak`. 칸은 이 열 개다. 결과 아이디 밖의 개인을 알아볼 값은 싣지 않는다.
> - 시각 창 모드의 `unmarkedResultIds` 에는 그 사이 실제 이용자 결과가 들 수 있다(PRD N절). 스크립트는 판단하지 않고 아이디를 낸다. 운영자가 보고 이용자 결과로 판단한 아이디는 배포 체크리스트의 그 실행 줄에 적고 잔여에서 뺀다(hypothesis MET-scripts-smoke-mjs-db-i2-02). 그 판단은 이 스크립트의 출력과 기록을 바꾸지 않는다.
> - 종료 코드: ADR-0031 그대로 0(표지 없는 결과 0), 2(하나 이상), 1(실패·인자 오류). 두 모드 모두 읽기만 한다.
> - ADR-0031 과 다른 점: `smoke_run_checked` 줄의 칸이 일곱에서 열로 는다(`mode`·`aborted`·`window`). 1증분 TC-scripts-smoke-mjs-db-006 이 「JSON 키가 일곱 개뿐」 을 단언하므로 `formatSmokeRunCheck` 를 구현하는 task 가 같은 task 에서 그 단언의 키 목록을 열 개로 바꾼다. 나머지 일곱 칸의 값 단언은 그대로다(design-engineer-03). `SmokeRunCheckResult` 에 칸을 더하는 것이라 `checkSmokeRun` 반환을 통째로 견주는 시험이 있으면 같은 task 가 `mode: 'summary'`·`aborted: false`·`window: null` 을 기대값에 더한다.

S4a 의 읽기: 위 마지막 불릿의 1증분 TC-006 기대값 갱신은 QA 소유 경로(`integration_test/acceptance/**`)라 이 엔지니어 task 가 고치면 `scope_violation` 이다. 그래서 그 갱신은 진입 웨이브 QA task TASK-0d 가 먼저 하고 이 task 는 그 TC 를 green 으로 만든다(sdlc-plan 처리 절차 4 「기존 인수 시험의 글을 고쳐야 하는 엔지니어 task 는 그 시험을 고치는 QA task 를 앞에 둔다」, INDEX N절).

## 3. ADR-0038 7절 「이 증분이 지킬 전제」 가운데 부분 요약 시험(원문)

> - 시험은 네트워크·운영 저장소·운영 시크릿을 쓰지 않는다. 부분 요약 TC(AC-scripts-smoke-mjs-db-i2-003)는 `runGuardedSmoke` 에 시험 `body` 와 확인 경로 `fetch` 대역을 넣어 돈다. 시험 `body` 는 「첫 결과 만들기 요청에는 아이디, 둘째부터 500」 을 돌려주는 결과 만들기 대역에 요청을 보내고 받은 아이디를 `recorder.addResultId` 로 넣는다. 둘째 요청의 500 을 다루는 길을 둘 다 돌린다: (i) throw, (ii) 실패를 기록하고 나머지 단계를 이어 간 뒤 1 을 돌려줌. 두 길 모두 요약이 실행 아이디·첫 아이디 하나·`"aborted":true` 이고 종료 1 이어야 한다. 대조로 (iii) 흐름 통과·확인 경로 404 는 `aborted:true`·종료 1, (iv) 흐름 통과·확인 `ok`·누락 하나는 `aborted` 칸 없음·종료 1, (v) 흐름 통과·누락 없음은 칸 없음·종료 0 이다. 브라우저 흐름 전체를 시험 서버에 돌리는 시험은 두지 않는다(ADR-0031 7절과 같은 까닭: CI 에 브라우저와 앱 서버 기동이 없다). 중단 판정이 `body` 의 반환과 throw 두 길을 모두 덮으므로 `smoke.mjs` 의 단계 처리 방식은 판정을 바꾸지 않는다. `smoke.mjs` 가 흐름을 `body` 로 넘기고 `body` 안에 `process.exit` 가 없는지는 S4b 구현 PR 검토와 운영 실행이 본다.

## 4. 이 task 의 TC 원문(테스트 계획 2절)

### TC-scripts-smoke-mjs-db-i2-002 끝까지 간 실행 요약을 넣으면 표지 점검이 결과 표에 있고 표지 없는 아이디만 세고 중단 표시를 내지 않는다
verifies: AC-scripts-smoke-mjs-db-i2-002; oracle: integration; observes: EVT-scripts-smoke-mjs-db-i2-02

- 전제: `sqliteD1()` 에 결과 `r-a`·`r-b` 를 넣고 `r-a` 에만 표지(`RUN_A`)를 단다. `r-x` 는 결과 표에 없다. 요약 글 `text` 는 연기 테스트 출력처럼 시작 줄 `{"kind":"smoke_run_start","runId":"<RUN_A>","baseUrl":"https://smoke-target.test","startedAt":"2026-11-15T12:00:00.000Z"}` 한 줄, 사람이 읽는 줄 둘, 요약 줄 `{"kind":"smoke_run_summary","runId":"<RUN_A>","baseUrl":"https://smoke-target.test","resultIds":["r-a","r-b","r-x"],"unmarkedResultIds":["r-b"],"markerCheck":"ok"}` 한 줄을 차례로 둔 것이다(`aborted` 칸이 없는 1증분 꼴 완료 요약, ADR-0038 2.2).
- 동작: `summary = parseSmokeRunSummary(text)`, `existing` = `ResultCreatedSource` 결과 아이디 집합, `marked = listMarkedResultIds()` 로 `r = checkSmokeRun(summary, existing, marked)` 와 `lines = formatSmokeRunCheck(r, 2026-11-15T21:30:00+09:00)` 을 부른다.
- 관측 결과: `summary.runId` 가 `RUN_A` 이고 `summary.aborted` 가 없다(시작 줄을 요약으로 읽지 않았다). `r.mode` `summary`, `r.aborted` false, `r.window` null, `r.runId` `RUN_A`, `r.checked` 3, `r.missingFromResults` 1, `r.unmarked` 1, `r.unmarkedResultIds` `['r-b']`, `r.leak` `1_2` 다. `lines` 에 `중단된 실행: 아니오` 가 정확히 한 줄 있고 `중단된 실행: 예` 는 없다. 마지막 줄이 JSON 한 줄이고 `record` 가 `smoke_run_checked` 이며(EVT-scripts-smoke-mjs-db-i2-02 의 기록이다) 키가 정확히 `record`·`mode`·`runId`·`aborted`·`window`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak` 열 개이고 값이 `mode` `summary`, `aborted` false, `window` null, 나머지가 `r` 과 같다. 결과 아이디 밖의 값(생년월일 등 결과 표의 다른 열)이 출력 어디에도 없다.

### TC-scripts-smoke-mjs-db-i2-003 결과 하나를 만든 뒤 둘째 결과 만들기가 500 이면 연기 테스트 가드가 그 아이디와 중단 표시로 요약을 내고 1 로 끝난다
verifies: AC-scripts-smoke-mjs-db-i2-003; oracle: integration

- 전제: 실제 `scripts/smoke-lib.mjs` 를 import 한다(`scripts/smoke.mjs` 는 import 하지 않는다. 4절). `runId = newSmokeRunId(new Date('2026-11-15T21:00:00+09:00'), 'a1b2c3')`, `now = () => new Date('2026-11-15T21:00:00+09:00')`, `baseUrl` `https://smoke-target.test`, `token` `TEST_SECRET`. `log`·`logError` 는 줄을 모으는 대역이다. 시험 `body(recorder)` 는 `resultCreateDouble` 에 결과 만들기 요청을 차례로 둘 보내고 200 응답의 `id` 를 `recorder.addResultId` 로 넣는다. 둘째 요청의 500 을 다루는 길이 다른 `body` 둘과 대조 `body` 넷을 둔다.
  - (i) throw 길: 둘째 응답이 500 이면 `new Error('result create 500')` 을 throw 한다. 확인 경로는 `unmarked: []`.
  - (ii) 실패 기록 길: 둘째 응답이 500 이면 실패를 기록하고 남은 단계(요청 없음)를 이어 간 뒤 1 을 돌려준다. 확인 경로는 `unmarked: []`.
  - (iii) 대조: 결과 하나를 만들고 0 을 돌려준다. 확인 경로가 404.
  - (iv) 대조: 결과 하나를 만들고 0 을 돌려준다. 확인 경로가 `unmarked: ['r-smoke-1']`.
  - (v) 대조: 결과 하나를 만들고 0 을 돌려준다. 확인 경로가 `unmarked: []`.
  - (vi) 대조: 결과 만들기 요청을 보내기 전에 `new Error('landing failed')` 를 throw 한다.
- 동작: 경우마다 새 대역으로 `res = await runGuardedSmoke({ baseUrl, token, runId, now, fetch: markerCheckDouble, log, logError, body })` 를 부른다. `runGuardedSmoke` 가 throw 하면 그 자체로 실패다.
- 관측 결과:
  - 모든 경우: `log` 첫 줄이 `formatSmokeRunStart({ runId, baseUrl, startedAt: now() })` 와 글자 그대로 같고 JSON 으로 `kind` `smoke_run_start`, `runId` 가 `runId`, `baseUrl` `https://smoke-target.test`, `startedAt` `2026-11-15T12:00:00.000Z` 다. `log` 마지막 줄이 `formatSmokeRunSummary(res.summary)` 와 글자 그대로 같고 JSON 으로 `kind` `smoke_run_summary`, `runId` 가 `runId` 다.
  - (i)·(ii): `res.exitCode` 1, `res.aborted` true, 요약의 `resultIds` `['r-smoke-1']`, `aborted` true, `markerCheck` `ok`, `unmarkedResultIds` `[]` 다. 요약 줄의 키 순서가 `kind`·`runId`·`baseUrl`·`resultIds`·`unmarkedResultIds`·`markerCheck`·`aborted` 다(ADR-0038 6절 `formatSmokeRunSummary`, TC-scripts-smoke-mjs-db-i2-004 가 같은 꼴의 줄을 읽는다). 확인 경로 요청이 정확히 하나이고 본문 `resultIds` 가 `['r-smoke-1']`, 반환 `requests` 1 이다. `resultCreateDouble` 이 받은 요청이 둘이다. `logError` 가 정확히 한 줄이고 (i) 은 `smoke_run_aborted reason=error error=Error: result create 500`, (ii) 는 `smoke_run_aborted reason=step_failed` 다. 두 길의 요약 JSON 이 서로 깊게 같다(중단 판정이 `smoke.mjs` 의 단계 처리 방식에 기대지 않는다).
  - (iii): `exitCode` 1, `aborted` true, 요약 `markerCheck` `failed`, `logError` 가 `smoke_run_aborted reason=marker_check_failed` 한 줄이다.
  - (iv): `exitCode` 1, `res.aborted` false, 요약에 `aborted` 키가 없고 `unmarkedResultIds` `['r-smoke-1']`, `markerCheck` `ok` 이며 `logError` 가 비었다(누락을 찾은 완료 요약).
  - (v): `exitCode` 0, `res.aborted` false, 요약에 `aborted` 키가 없고 키가 1증분 꼴 여섯(`kind`·`runId`·`baseUrl`·`resultIds`·`unmarkedResultIds`·`markerCheck`)뿐이며 `logError` 가 비었다.
  - (vi): `exitCode` 1, `aborted` true, 요약 `resultIds` `[]`, `markerCheck` `skipped`, 확인 경로 요청 0(`requests` 0), `logError` 가 `smoke_run_aborted reason=error error=Error: landing failed` 한 줄이다.

### TC-scripts-smoke-mjs-db-i2-004 부분 요약을 넣으면 표지 점검이 표지 없는 아이디를 세고 중단된 실행이라고 표시한다
verifies: AC-scripts-smoke-mjs-db-i2-004; oracle: integration; observes: EVT-scripts-smoke-mjs-db-i2-02

- 전제: `sqliteD1()` 에 결과 `r-a`·`r-b` 를 넣고 `r-a` 에만 표지(`RUN_A`)를 단다. 부분 요약 글 `text` 는 사람이 읽는 줄 하나 뒤에 `{"kind":"smoke_run_summary","runId":"<RUN_A>","baseUrl":"https://smoke-target.test","resultIds":["r-a","r-b"],"unmarkedResultIds":null,"markerCheck":"failed","aborted":true}` 한 줄을 둔 것이다. 요약 줄은 테스트 파일에 글자로 적고 `scripts/smoke-lib.mjs` 로 만들지 않는다(연기 테스트 쪽 task 와 나눈다. 두 쪽이 같은 꼴을 쓰는지는 TC-scripts-smoke-mjs-db-i2-003 의 키 순서 단언과 이 줄이 함께 본다).
- 동작: `summary = parseSmokeRunSummary(text)`, `r = checkSmokeRun(summary, existing, marked)`, `lines = formatSmokeRunCheck(r, 2026-11-15T21:30:00+09:00)`. 따로 `parseSmokeRunSummary` 를 같은 줄의 `"aborted":true` 를 `"aborted":false` 로 바꾼 글과 `"aborted":"yes"` 로 바꾼 글로 부른다.
- 관측 결과: `summary.aborted` true 다. `r.mode` `summary`, `r.aborted` true, `r.window` null, `r.checked` 2, `r.missingFromResults` 0, `r.unmarked` 1, `r.unmarkedResultIds` `['r-b']`, `r.leak` `1_2` 다. `lines` 에 `중단된 실행: 예` 가 정확히 한 줄 있다. 마지막 줄 JSON 이 `record` `smoke_run_checked`, `mode` `summary`, `aborted` true, `unmarked` 1, `unmarkedResultIds` `['r-b']` 이고 키가 TC-scripts-smoke-mjs-db-i2-002 와 같은 열 개다. 바꾼 두 글은 `parseSmokeRunSummary` 가 throw 한다(ADR-0038 6절: `aborted` 가 true 가 아닌 값이면 꼴 오류).

### TC-scripts-smoke-mjs-db-i2-005 시각 창 모드는 시작부터 끝 뒤 15분 미만의 표지 없는 결과만 센다
verifies: AC-scripts-smoke-mjs-db-i2-005; oracle: integration; observes: EVT-scripts-smoke-mjs-db-i2-02

- 전제: `RUN_WINDOW_TAIL_MS` 가 900000 인지 먼저 본다. S = `2026-11-15T10:00:00+09:00`, E = `2026-11-15T10:20:00+09:00`. `sqliteD1()` 에 결과 다섯: `p0` = S − 1분(표지 없음), `p1` = S + 5분(`RUN_A` 표지), `p2` = S + 10분(표지 없음), `p3` = E + 10분(표지 없음), `p4` = E + 20분(표지 없음).
- 동작: `results` = `ResultCreatedSource` 의 결과 목록, `marked = listMarkedResultIds()` 로 `r = checkSmokeWindow(results, marked, { from: S, to: E })` 와 `lines = formatSmokeRunCheck(r, 2026-11-15T11:00:00+09:00)` 을 부른다. `rid = checkSmokeWindow(results, marked, { from: S, to: E }, RUN_A)` 도 부른다. 경계: `inRunWindow` 를 S 정각, E + 15분 − 1밀리초, E + 15분 정각, S − 1밀리초로 부른다. 오류: `checkSmokeWindow(results, marked, { from: E, to: S })`.
- 관측 결과: `r.mode` `window`, `r.aborted` null, `r.runId` null, `r.window` 의 `from`·`to` 가 S·E 와 같은 시각, `r.checked` 3(창 안 `p1`·`p2`·`p3`), `r.missingFromResults` 0, `r.unmarked` 2, `r.unmarkedResultIds` `['p2', 'p3']`(만든 시각 순), `r.leak` `1_2` 다. `rid.runId` 가 `RUN_A` 이고 나머지 칸은 `r` 과 같다. `lines` 에 `점검 창:` 으로 시작하는 줄이 정확히 하나 있고 `중단된 실행:` 줄은 없다. 마지막 줄 JSON 이 `record` `smoke_run_checked`, `mode` `window`, `runId` null, `aborted` null, `window` `{"from":"2026-11-15T01:00:00.000Z","to":"2026-11-15T01:20:00.000Z"}`, `checked` 3, `missingFromResults` 0, `unmarked` 2, `unmarkedResultIds` `["p2","p3"]` 이고 키가 TC-scripts-smoke-mjs-db-i2-002 와 같은 열 개다. 경계는 차례로 true·true·false·false 다. `from > to` 는 throw 한다.

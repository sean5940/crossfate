# TASK-0d 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 테스트 계획 원문 가운데 다른 사본에 없는 것을 옮겼다. TC 원문은 `context/TASK-1.md` 3절(TC-001)과 `context/TASK-2.md` 3절(TC-002~009), 1절 공통 규칙은 `context/TASK-0a.md` 4절, 6절 시그니처는 같은 파일 2절이다.

| 원본(Product) | git_blob |
|---|---|
| epics/epic-20261115/test-plan.md | 1818edaa9cbb5cf6df2c1a66df14fec23f050c39 |

## 1. 테스트 계획 머리말 (코드 앵커와 baseline)

원본: test-plan.md 머리말 (git_blob `1818edaa9cbb5cf6df2c1a66df14fec23f050c39`)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261115-001 절입 앞뒤와 자시 출생의 기둥이 골든과 같다', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획에는 device_manual TC 가 없다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 동작을 바꾸는 TC 에는 붙이지 않는다.

`baseline: green` 은 TC-005·006·007·008·009 다. TC-001~004 는 red-first 다.

## 2. 테스트 계획 4절 실행 환경

원본: test-plan.md 4절 (같은 git_blob)

> - 테스트 루트: golden·widget TC 는 `test/acceptance/epic-20261115/`, integration TC 는 `integration_test/acceptance/epic-20261115/` 에 둔다. Product `pipeline.yaml` `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0033 7절대로 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 이 계획이 만드는 골든 `axes-keys.json` 은 `test/acceptance/epic-20261115/__golden__/` 에 두고 머리 칸 `source_commit`·`extracted_by` 를 둔다. 대조 task 의 골든과 회귀 기준은 ADR-0033 6절 경로(`apps/web/test-support/__fixtures__/`)를 읽는다.
> - 순서: 대조 task 가 `JUDGMENT_AUDIT`·`SOLAR_TERM_TABLE`·`ZI_HOUR_RULE`·`pillar-golden.json`·`judgment-golden.json` 을 커밋한 뒤 시험 작성 task 가 base 커밋에서 회귀 기준·`axes-keys.json`·L 덤프를 뽑고 인수 시험을 쓴다(ADR-0033 N절). 골든은 코드를 돌려 만들지 않는다.
> - 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 서버 렌더는 `react-dom/server` 다.
> - 시험 시간: TC-epic-20261115-005 는 604명 표본을 여러 번 계산한다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
> - 환경 값: `KASI_SERVICE_KEY`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다(ADR-0033 7절). 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: KASI API·GA4·결제 대행사·운영 D1 에 닿지 않는다. 시험 DB 는 `sqliteD1()`, 결제창은 대역이다.
> - 도구 판: Node·vitest·React Testing Library·`@testing-library/user-event`·jsdom 은 Source lockfile 의 기존 고정 판을 따른다.

S4a 주(이 계획의 배정):

- 「대조 task」 는 TASK-0a 다. 단 `SOLAR_TERM_TABLE` 과 `pillar-golden.json` 은 KASI 키 때문에 TASK-1 이 채운다(INDEX N절). 이 task 시점에 둘은 빈 값이고 TC-001 은 머리 단언 (가)에서 assertion 으로 red 다.
- 「시험 작성 task」 는 이 task 다. 회귀 기준 `judgment-regression-base.json` 은 6절 경로가 엔지니어 소유라 TASK-0a 가 뽑았다. 이 task 는 `axes-keys.json` 과 L 덤프(`legacy-judgment-results.json`)를 뽑는다.
- base 커밋은 epic root 가 갈라진 main 커밋 `bf5ee444` 다. TASK-0a 는 판정 코드를 바꾸지 않으므로 TASK-0a 머지 뒤 epic root 에서 뽑아도 그 커밋의 판정과 같다. `source_commit` 에는 `bf5ee444` 의 전체 sha 를 적는다.
- L 덤프의 행 꼴은 `apps/web/test-support/legacy-results.ts` 가 읽는 꼴(`{ rows: [{ id, input, createdAt }] }`)에 `goldenCaseId`·`system`·`beforeValue` 를 더한 것이다.

## 3. TC 와 파일 배치

| task(`tested-by`) | TC | oracle | 파일 | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001 | golden | `test/acceptance/epic-20261115/pillars.test.ts` | 없음(TC 머리 단언 (가)~(마)는 TASK-1 값) |
| TASK-2 | 002·003 | golden | `test/acceptance/epic-20261115/judgments.test.ts` | 대조표 상수 일치(`FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS`), 기둥 행 하나 |
| TASK-2 | 004 | integration | `integration_test/acceptance/epic-20261115/result-screen.test.ts` | 대조표 상수 일치, `fixedJudgmentUxKey` 셋, L 꼴 |
| TASK-1·2 | 005 | integration | `integration_test/acceptance/epic-20261115/structure.test.ts` | 없음 |
| TASK-1·2 | 006 | golden | `test/acceptance/epic-20261115/regression.test.ts` | 대조표 상수 일치 |
| TASK-2 | 007·008·009 | widget | `test/acceptance/epic-20261115/events.test.tsx` | GA4 대역 1건 확인 |
| (env) | 없음 | - | `integration_test/acceptance/epic-20261115/env.test.ts`·`test/acceptance/epic-20261115/env.test.tsx` | 없음 |

파일 머리 공통 단언은 TASK-0a 가 실제 값으로 채운 것만 견준다(`plan-qa-07`). `fixedJudgmentUxKey` 는 TASK-0a 가 실제 값으로 두었으나 테스트 계획 1절대로 TC-004 파일에만 둔다.

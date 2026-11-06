# context TASK-10 — 새 판 TC-034·035 원문과 시험 환경 줄

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-10 이 따르는 테스트 계획·설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 공통 규칙(픽스처·기준 시각·`server-only`·시계)과 지원 모듈은 `context/TASK-0d.md` 2·3절, 시험 도움 심볼 시그니처 새 판은 `context/TASK-9.md` 3절, ADR-0026 2.10 은 `context/TASK-9.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | fd4f7fa030a0b01b8fa106c9b3802a929986fbe2 | 2절(TC 원문), 3절(4절 일부), 4절(N절 12) |
| decisions/adr/0028-deployment.md | 622a3fe99a7bf90040ef6a89a485dcd028620a90 | 3절 끝(7절 기록 줄의 자리는 `context/TASK-9.md` 4절) |

2026-11-06 S4a 재계획에서 새로 썼다. 테스트 계획의 이 판은 Q-e2-e3-54-23-02 답 「조건 낮추기」 를 받아 TC-034 를 고치고 TC-035 를 더한 판이다. `context/TASK-2.md` 4절의 TC-034 는 앞 판이라 이 파일의 것을 따른다. TC-033 은 두 판의 글자가 같다.

## 2. TC 원문 (테스트 계획 3절)

### TC-e2-e3-54-23-034 성별을 넣은 집단과 두 집단을 합친 표본에서 각각 유형 키 32개가 나온다
verifies: AC-e2-e3-54-23-028, NFR-e2-e3-54-23-02; oracle: integration

- 측정 방법: `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다른지, 모든 입력에 성별이 있는지, `withoutGender` 를 거친 입력에 성별이 없고 생년월일·출생 시각·출생지가 그대로인지 먼저 단언한다. `coverage = typeKeyCoverage(sample)` 를 부른다. 단언보다 먼저 `console.log(formatTypeCoverageRecord(coverage))` 로 기록 줄을 내고 `writeTypeCoverageRecord(coverage)` 를 기다린다(ADR-0026 2.10). 그래서 아래 단언이 실패해도 기록 줄이 시험 출력에 남는다. 유형 키별 인원(세 묶음)도 같은 자리에서 시험 출력에 남긴다(PRD 5절, 쏠림은 기준이 아니다). 셈이 운영 경로와 같은지 보려고 `coverage.withGender` 가 `distinctTypeKeys(sample)` 와, `coverage.withoutGender` 가 `distinctTypeKeys(sample.map(s => ({ input: withoutGender(s.input) })))` 와 같은 집합인지 본다. 이 파일은 `integration_test/acceptance/` 아래라 CIC-0002 에서 돈다.
- 기준값: `coverage.withGender` 와 `coverage.combined` 가 각각 크기 32 이고 `TYPE_KEYS` 와 같은 집합이다. `coverage.combined` 가 `withGender ∪ withoutGender` 와 같다. `typeCoveragePasses(coverage)` 가 true 다. 하나라도 31 이하면 실패이고 실패 메시지에 그 묶음에서 빠진 유형 키를 싣는다. `coverage.withoutGender` 의 크기는 단언하지 않는다(AC-e2-e3-54-23-029, TC-e2-e3-54-23-035).

### TC-e2-e3-54-23-035 성별을 지운 집단의 유형 키 수와 빠진 유형 키가 시험 결과에 남고 그 수만 모자라도 통과한다
verifies: AC-e2-e3-54-23-029, NFR-e2-e3-54-23-02; oracle: integration

- 측정 방법:
  - 판정 규칙: `TYPE_KEYS` 로 만든 `TypeKeyCoverage` 넷을 테스트 안에서 만들어 `typeCoveragePasses` 와 `formatTypeCoverageRecord` 를 부른다. (가) withGender 32·withoutGender 31(`TYPE_KEYS` 가운데 마지막 키 k 하나 없음)·combined 32·missingWithoutGender `[k]` (나) withGender 32·withoutGender 29(`TYPE_KEYS[3]`·`TYPE_KEYS[0]`·`TYPE_KEYS[7]` 을 이 순서로 빼서 만든다)·combined 32 (다) withGender 31(k 없음)·withoutGender 32·combined 32 (라) withGender 31(k 없음)·withoutGender 31(k 없음)·combined 31. 모두 `scale` 은 `E2_E3_SCALE` 이다.
  - 실제 표본: `coverage = typeKeyCoverage(syntheticSample604())` 를 부른다. `formatTypeCoverageRecord(coverage)` 를 `/^TIMING_TYPE_COVERAGE withGender=(\d+) combined=(\d+) withoutGender=(\d+) missingWithoutGender=(\S+)$/` 로 읽는다.
  - 기록 파일: 임시 디렉터리 안 경로로 `writeTypeCoverageRecord(coverage, path)` 를 부르고 JSON 을 읽는다. 따로 쓸 수 없는 경로(있는 파일 아래 하위 경로)로 부르며 표준 오류 쓰기를 센다. `TIMING_COVERAGE_RECORD_PATH` 를 읽는다.
- 기준값:
  - 판정 규칙: `typeCoveragePasses` 가 (가)·(나) true, (다)·(라) false 다. 기록 줄이 (가) `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=31 missingWithoutGender=<k>`, (나) `missingWithoutGender=<TYPE_KEYS[0]>,<TYPE_KEYS[3]>,<TYPE_KEYS[7]>`(`TYPE_KEYS` 순서), 빠진 키가 없는 (다) `missingWithoutGender=-` 다.
  - 실제 표본: 읽은 네 칸이 `coverage.withGender.size`·`coverage.combined.size`·`coverage.withoutGender.size`·`coverage.missingWithoutGender`(쉼표로 이음, 없으면 `-`)와 같다. `coverage.missingWithoutGender` 가 `TYPE_KEYS` 가운데 `coverage.withoutGender` 에 없는 키를 `TYPE_KEYS` 순서로 늘어놓은 것과 같고 `withoutGender.size + missingWithoutGender.length` 가 32 다. `coverage.scale` 이 `E2_E3_SCALE` 이다. 이 단언들은 `withoutGender.size` 가 몇이든 같다(31 이하여도 이 TC 는 통과한다).
  - 기록 파일: JSON 의 `withGender`·`withoutGender`·`combined` 가 세 묶음의 수, `missingWithoutGender` 가 `coverage.missingWithoutGender`, `scale` 이 `E2_E3_SCALE` 이다. 쓸 수 없는 경로 호출은 throw 하지 않고 표준 오류에 한 줄을 남긴다. `TIMING_COVERAGE_RECORD_PATH` 가 `apps/web/test-results/timing-type-coverage.json` 이다.

## 3. 테스트 계획 4절 가운데 이 task 에 닿는 줄 (원문)

- 테스트 루트: widget·golden TC 는 `test/acceptance/e2-e3-54-23/`, integration TC 는 `integration_test/acceptance/e2-e3-54-23/` 에 둔다. 골든 파일은 `test/acceptance/e2-e3-54-23/__golden__/`, `tz-probe` 는 `integration_test/acceptance/e2-e3-54-23/` 아래에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0028 7절이 가리키는 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance …`)이 돈다. CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 배포 전제 TC(TC-e2-e3-54-23-033·034·035)도 이 루트라 CIC-0002 의 `ultra-acceptance-report` 에 남는다(ADR-0028 2절 배포 전 확인 1). TC-e2-e3-54-23-034 가 내는 기록 줄 `TIMING_TYPE_COVERAGE …` 는 JSON 리포트에 담기지 않고 CIC-0002 job 로그(`--reporter=default`)나 같은 커밋의 로컬 실행 출력에 남는다(ADR-0028 7절). 뿌리 vitest 설정이 표준 출력을 거르지 않는지는 TASK-0a 가 본다. 기록 파일 `apps/web/test-results/timing-type-coverage.json` 은 생성물이라 커밋하지 않는다.
- 시험 시간: TC-e2-e3-54-23-001·004·033·034·035 는 표본·후보를 여러 번 계산한다. vitest 기본 제한(5초)을 넘으면 그 파일 안에서 시간 제한을 정한다(ADR-0028 7절 전제). job 명령에 인자를 더하지 않는다. 실행기 속도로 흔들리면 기준을 늘리지 않고 S5 가 flaky 로 판정한다.

(뿌리 vitest 설정 확인은 이 계획에서 TASK-9 V4 가 맡는다.)

## 4. 테스트 계획 N절 12 (원문 발췌)

- TC-e2-e3-54-23-034: 기준을 「성별을 넣은 집단과 지운 집단 각 32」 에서 「성별을 넣은 집단과 두 집단을 합친 표본 각 32」 로 바꾸고 셈을 ADR-0026 `typeKeyCoverage`·`typeCoveragePasses` 로 옮겼다. 성별을 지운 집단의 크기는 단언하지 않는다. 기록 줄과 기록 파일을 단언보다 먼저 내 실패해도 남게 했다. 제목도 같은 뜻으로 바꿨다. TC-ID 와 덮는 AC·NFR 은 그대로다.
- TC-e2-e3-54-23-035 를 새로 두어 AC-e2-e3-54-23-029 를 덮었다. 판정 규칙(성별을 지운 집단만 31 이하면 통과, 성별을 넣은 집단이나 합친 표본이 31 이하면 실패)은 만든 `TypeKeyCoverage` 로, 시험 결과에 남는 값(세 묶음 수, 빠진 유형 키 목록과 순서)은 실제 표본의 기록 줄과 기록 파일로 본다. 실제 표본의 성별을 지운 집단 수(Q-e2-e3-54-23-02 의 31)는 기준값으로 박지 않는다. 박으면 수가 바뀔 때 배포 기준이 아닌 값으로 시험이 빨개진다. 그 수를 S3 표본 값과 견주는 일은 ADR-0028 2절 배포 전 확인 1 의 사람 기록이다.
- `baseline: green` 과 `phase: post_deploy` 는 새 TC 에 달지 않는다(새 시험 도움 심볼에 기대어 작성 직후 red 이고 배포 전에 볼 수 있다).

## 5. S4a 가 본 Source 값 (epic root)

- `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts` 에 TC-033·034 테스트가 있다. 머리 `// @vitest-environment node`, `vi.mock("server-only", …)`, `vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 })`, 공통 단언 `once(assertBoundaryReferenceTimes)` 다. 옛 TC-034 는 `distinctTypeKeys` 두 집단을 각각 32 로 단언하고 `typeSnapshot` 으로 유형 키별 인원을 `console.info` 로 낸다. 독립 `withoutGender` 대조는 `./support/fixtures` 의 것을 쓴다.

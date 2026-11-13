<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: done
epic-key: e2-e3-54-23
task-id: TASK-11
deps: [TASK-0m, TASK-1, TASK-10]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-001, REQ-e2-e3-54-23-002, REQ-e2-e3-54-23-003, REQ-e2-e3-54-23-004, REQ-e2-e3-54-23-005, REQ-e2-e3-54-23-009, NFR-e2-e3-54-23-01, NFR-e2-e3-54-23-02]
tested-by: [TC-e2-e3-54-23-001, TC-e2-e3-54-23-002, TC-e2-e3-54-23-003, TC-e2-e3-54-23-004, TC-e2-e3-54-23-005, TC-e2-e3-54-23-006, TC-e2-e3-54-23-007, TC-e2-e3-54-23-013, TC-e2-e3-54-23-033, TC-e2-e3-54-23-034, TC-e2-e3-54-23-035]
decided-by: [ADR-0026]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-11.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-2.md
supersedes: TASK-2
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-11-9c91cf309881
---

# TASK-11: E2·E3 를 출생 입력에서 나온 시기 지표만 받는 순수 판정으로 다시 정의하고 604명 표본 절차로 경계 상수를 정해 코드와 설계 스펙 문서에 박으며 유형 분포를 성별을 넣은 집단과 합친 표본 기준으로 셈하고 기록한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0026 새 판의 2.1(시기 지표)·2.2(E2)·2.3(E3)·2.6(경계 상수 정하기, 고르는 조건이 「성별을 넣은 집단과 합친 표본 각 32」 로 바뀜)·2.8 첫 줄(문장 고르기 골든 다시 뽑기)·2.10(유형 분포 배포 전제와 기록)과 6절의 `packages/axes/src/timing/**`·`computeAxes`·`apps/web/test-support/{timing-sample,timing-spec-doc}.ts`·`apps/web/scripts/calibrate-timing.ts`(바뀐 원문 사본 `context/TASK-11.md`, 바뀌지 않은 원문 사본 `context/TASK-2.md` 2.1~2.3·2.8·3절과 TC-001~007·013·033). dropped 된 TASK-2 를 대신한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 같은 출생 입력이면 기준 시각이 어느 날이든 같은 유형 이름·유형 키가 나온다. 성별을 넣은 입력의 E2·E3 는 대운 시작 나이 구간·순역행·좋은 대운 자리·생애 주기 수로, 넣지 않은 입력은 생애 주기 수만으로 정해진다. 604명 표본에서 세 기준 시각 사이 유형이 바뀐 사람이 0명이고, 성별을 넣은 집단과 두 집단을 합친 표본에서 각각 32 유형이 나온다. 성별을 지운 집단의 유형 키 수와 나오지 않은 유형 키는 배포를 막지 않고 기록 줄 `TIMING_TYPE_COVERAGE …` 와 기록 파일로 남는다. 설계 스펙 문서의 E2·E3 절이 코드와 같은 표를 담는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/axes/src/timing/indicators.ts`: `luckStartBandOf`, `lifeCyclesOf`, `computeTimingIndicators`(엔진의 대운수·순역행·대운 기둥 여덟을 기준 시각 없이 읽는다. 지금 `saju.ts` E2 규칙의 대운 점수 식 — 상승 십신 +2, 지킴 십신 −2, 그 밖 0 — 을 여덟 대운에 그대로 매긴다. 성별이 있으면 출생 시각·출생지가 없어도 `saju` 가 null 이 아니다).
  - `packages/axes/src/timing/judge.ts`: `timingScore`·`judgeE2`·`judgeE3`(ADR-0026 2.2·2.3 식 그대로).
  - `packages/axes/src/timing/spec.ts`: `TIMING_BAND_CUTS`·`E2_E3_SCALE`·`TIMING_AXIS_SPEC` 에 2.6 절차로 나온 값.
  - `packages/axes/src/index.ts`·`packages/axes/src/rules/{saju,numerology,thai}.ts`: `computeAxes(input)` 를 두고 유형 키·소축 값의 E2·E3 를 `judgeE2`·`judgeE3` 의 `value` 로 바꾼다. 지금 세 규칙(사주 세운·지금 대운, 수비학 개인년, 타이 데차·깔라끼니·웃사하)이 내던 E2·E3 를 E2·E3 판정에서 뺀다. 다른 소축 규칙과 유형을 짜는 기존 경계는 건드리지 않는다. 유형 계산 경로(`crossRead` 와 유형 키·`typeNameFor` 를 부르는 곳)가 E2·E3 를 `computeAxes` 에서 읽게 한다.
  - `packages/narrate/src/typeNames.ts`: `typeName(typeKey, locale)`(결과 화면이 보이는 이름과 같은 값. 앞말 규칙과의 관계는 TASK-0a 대응표대로).
  - `apps/web/test-support/timing-sample.ts`: `syntheticSample604`(표본 파일이 없으면 2.6 절차 1 고정 규칙), `withoutGender`, `typeSnapshot`(운영 `buildResultReading` 경로), `countTypeChanges`, `distinctTypeKeys`, 그리고 TASK-9 가 스텁으로 둔 `typeKeyCoverage`(세 묶음 집합·`TYPE_KEYS` 순서의 `missingWithoutGender`·`scale`), `typeCoveragePasses`(`withGender.size === 32 && combined.size === 32`, `withoutGender` 는 보지 않는다), `formatTypeCoverageRecord`(`TIMING_TYPE_COVERAGE withGender=<n> combined=<n> withoutGender=<n> missingWithoutGender=<키,키…|->`), `writeTypeCoverageRecord`(JSON `{ withGender, withoutGender, combined, missingWithoutGender, scale }`, 디렉터리를 만들어 쓰고 쓰기 실패는 삼키며 표준 오류에 한 줄). `apps/web/test-support/timing-spec-doc.ts`: `readTimingSpecBlock`.
  - `apps/web/scripts/calibrate-timing.ts`: 2.6 절차 2·3 을 도는 CLI(`--out <json 경로>`). 출력은 `{ bandCutsWithGender, scale, coverage: { withGender, combined, withoutGender, missingWithoutGender }, typeCounts: { withGender, withoutGender } }` 이고 고르는 조건은 `typeCoveragePasses` 다. 종료 코드는 0 성공, 1 다섯 후보 모두 그 조건 실패다. 성별을 지운 집단 수는 종료 코드에 닿지 않는다. 셈은 `typeKeyCoverage` 하나를 함께 쓴다(ADR-0026 2.10).
  - `apps/web/.gitignore`: 기록 파일 디렉터리 `test-results/` 를 무시 목록에 더한다(ADR-0028 7절, 기록 파일은 커밋하지 않는 생성물).
  - 설계 스펙 문서(`TIMING_SPEC_DOC_PATH`, Source 저장소 상대 경로. S4a 가 본 후보는 `docs/superpowers/specs/2026-09-06-crossfate-design.md`): E2·E3 절에 `<!-- timing-axis-spec:begin -->`·`<!-- timing-axis-spec:end -->` 표지 사이 JSON 블록을 두고 그 절의 현재 국면·세운·개인년·지금 대운 입력 문장을 지운다.
  - 정의 변경 PR 묶음(ADR-0028 7절): ① ADR-0019 `apps/web/server/results/__fixtures__/selection-base.json` 을 이 PR 의 커밋에서 `dump-selection` 으로 다시 뽑고 `baseCommit` 을 적는다. ② 고른 E2·E3 문장이 바뀌어 문체 시험이 red 가 되면 이 PR 안에서 그 문장의 다시 쓰기를 담는다(문장 뜻의 다시 쓰기는 TASK-3). ③ 옛 E2·E3 규칙에 기대던 단위 시험(`packages/axes/src/__tests__/axes.test.ts` 등)을 새 정의로 고친다.
- 명시적 제외 (non-goals): E2·E3 특징 문장·유형 이름·시기 문장 사전의 뜻 다시 쓰기(TASK-3), 엔진 기준 시각 인자·고정 상수 삭제·`kstYear`(TASK-4), 결과 화면·반응 항목·이벤트(TASK-5~7), 만세력·절기·대운수 계산법 변경, 소축 ID·유형 키 집합 변경, 유형 구조 변경(성별을 지운 집단에서 빠지는 유형을 억지로 나오게 하는 규칙, ADR-0026 2.10), 앞 에픽 인수 시험과 이 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): E2·E3 밖 소축 17개의 값, 올해 운세 문장·운세 달력(같은 기준 시각이면 같다, REQ-e2-e3-54-23-008), luck-deep·match-deep 본문의 대운표, 궁합·그룹 계산(E2·E3 를 쓰지 않는 한), 출생 시각이 없는 입력과 성별이 없는 입력의 지금 처리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(앞 에픽 인수 시험이 옛 E2·E3 기대값을 박은 곳을 먼저 고쳤다), TASK-10(새 판 TC-034·035 인수 시험. 그 앞의 TASK-9 가 새 시험 도움 심볼 스텁을 둔다)
- 외부 자원·결정: 2.6 절차 4 새 판 — 다섯 `E2_E3_SCALE` 후보 모두 성별을 넣은 집단이나 합친 표본에서 32 유형이 안 나올 때만 구현을 멈추고 blocked 로 두어 PO 범위 질문으로 올린다(ADR-0026 N절 상류 확인 요청 셋째). 성별을 지운 집단만 31 이하인 것은 멈출 사유가 아니다. 대운 점수 함수가 기준 시각이나 현재 나이를 읽으면 그 부분을 뗀 점수 함수를 새로 둔다(ADR-0026 3절 리스크).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-001·002·003·004·005·013 의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 배포 전제 TC-e2-e3-54-23-033(두 집단 모두 `changed` 0명)·034(성별을 넣은 집단과 합친 표본 각 유형 키 32개)·035(판정 규칙·기록 줄·기록 파일)의 테스트가 통과한다. 그 실행 출력의 `TIMING_TYPE_COVERAGE …` 한 줄과 유형 키별 인원 표가 PR 본문과 구현 문서에 있다. `corepack pnpm exec tsx apps/web/scripts/calibrate-timing.ts --out <임시 경로>` 류로 CLI 를 돌려 종료 코드 0 이고, 그 출력(`bandCutsWithGender`·`scale`·`coverage`·`typeCounts`)이 PR 본문과 구현 문서에 있으며 `bandCutsWithGender`·`scale` 이 `TIMING_AXIS_SPEC` 와 같고 `coverage` 세 수가 기록 줄과 같다(TS 실행 도구 이름은 TASK-0d 가 고른 것을 쓴다).
- [ ] V3 [golden]: `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-006(출생 시각 기본 처리 값이 골든과 같다)과 007(소축 19·유형 키 32 가 골든과 같다)의 테스트가 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 그 안에 ADR-0019 골든 시험과 문체 시험이 있고, `selection-base.json` 의 `baseCommit` 이 이 PR 안의 커밋이다. 인수 테스트를 돌린 뒤 `git status --porcelain apps/web/test-results` 가 0줄이다(기록 파일이 무시된다).
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(앞 에픽 인수 시험 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- 2026-11-06 재계획에서 TASK-2 를 대신해 새로 두었다(INDEX N절). TASK-2 는 옛 2.6 절차 4(두 집단 모두 32)로 「다섯 배율 후보 모두 성별을 지운 집단 31 유형, `축적-축적-속전-심화-만기` 0명」 에서 막혔고 Q-e2-e3-54-23-02 답 「조건 낮추기」 로 기준이 바뀌었다. 검증 기준이 바뀌어 박제된 TASK-2 본문을 고치지 않고 dropped 로 두었다. 범위와 V1·V3·V5 는 TASK-2 와 같고 V2·V4 와 2절의 시험 도움 셈·CLI 꼴·`.gitignore`, 3절 멈춤 조건이 새 판이다.
- TASK-2 워커가 남긴 열린 PR 의 가지(`feat/e2-e3-54-23-TASK-2` 류)에 지표·판정·CLI 의 앞선 작업이 있다. 이 task 워커는 그 가지를 참고로 읽을 수 있지만 PR base·브랜치는 이 task 이름으로 새로 연다. 옛 PR 을 닫는 일은 사람 몫이다.
- ADR-0026 N절이 구현 첫 task 에 맡긴 기록(경계 상수 값, 고른 배율에서 세 묶음의 유형 키 수와 빠진 유형 키, 유형 키별 인원 표)은 Product 에 쓰지 못하므로 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1). 그 값은 TASK-8 배포 체크리스트 「경계 상수 기록」·「배포 전제 시험」 이 다시 읽는다.
- 이 task 머지 뒤에도 E2·E3 특징 문장은 옛 「현재 국면」 뜻의 글이다. 고르는 판정만 바뀌고 글은 TASK-3 이 바꾼다. 그 사이 커밋은 배포하지 않는다(배포는 TASK-8 체크리스트 뒤 한 번이다).
- `typeSnapshot` 은 운영 결과 읽기 경로를 거치므로 TASK-5 가 `ResultReading` 에 `typeKey` 칸을 채우기 전에는 지금 결과 읽기의 유형 칸에서 키를 꺼낸다. TASK-5 가 칸을 채우면 그 칸을 읽게 바꾼다.
- 남은 위험: TC-e2-e3-54-23-004 의 쌍(구간만 다른 두 입력)이 후보 집합에 없으면 TC 가 실패한다. 그때는 구현으로 풀지 않고 테스트 계획 N절 5 대로 PO 질문으로 올린다. 성별을 지운 집단의 유형 키 수가 S3 표본 값(31)보다 줄어도 시험은 통과한다. 그 비교는 TASK-8 체크리스트의 사람 기록이다.

### blocked 사유 (2026-11-06)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현은 끝났고 앞 에픽 QA 소유 렌더 골든 4건만 E2·E3 재정의에 맞춰 다시 뽑으면 된다(PR https://github.com/sean5940/crossfate/pull/403) · 세션 c157ec95-1c0c-4df3-b3e8-fdec68c99117 · 기록: ultra_run_one (2026-11-06)

### 시험 수정 요청 (2026-11-06)

QA 시험 수정 task TASK-12 를 만들었다. 대상: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`. 그 PR 은 이 task PR 가지 `feat/e2-e3-54-23-TASK-11` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-06, TASK-12)

QA 시험 수정 task TASK-12 PR #405 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### blocked 사유 (2026-11-06)

멈춘 이유: PR head 가 worktree HEAD 와 다르다(push 안 한 커밋이 있거나 PR 이 다른 커밋을 가리킨다) (`head_mismatch`)
재개 조건: PR head 와 worktree HEAD 를 맞춘 뒤 todo 로 되돌린다
근거: PR #403 (https://github.com/sean5940/crossfate/pull/403) · PR head 3bd459e · worktree HEAD 9c91cf3 · 검증: ultra_verify (2026-11-06)

### blocked 사유 (2026-11-06)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #403 · head 9c91cf3 · scope: {"git_only": [], "own": [".planning/epics/e2-e3-54-23/impl/TASK-11.md"], "partial": true, "paths": 56, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "test/acceptance/fortune-calendar/__golden__/ar.match.html", "repo": "source"}, {"kind": "foreign_owned", "path": "test/acceptance/fortune-calendar/__golden__/ar.result.html", "repo": "source"}, {"kind": "foreign_owned", "path":… · 검증: sdlc_task_verify (2026-11-06)

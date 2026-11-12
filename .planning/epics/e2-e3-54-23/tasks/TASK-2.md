<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: dropped
epic-key: e2-e3-54-23
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-001, REQ-e2-e3-54-23-002, REQ-e2-e3-54-23-003, REQ-e2-e3-54-23-004, REQ-e2-e3-54-23-005, REQ-e2-e3-54-23-009, NFR-e2-e3-54-23-01, NFR-e2-e3-54-23-02]
tested-by: [TC-e2-e3-54-23-001, TC-e2-e3-54-23-002, TC-e2-e3-54-23-003, TC-e2-e3-54-23-004, TC-e2-e3-54-23-005, TC-e2-e3-54-23-006, TC-e2-e3-54-23-007, TC-e2-e3-54-23-013, TC-e2-e3-54-23-033, TC-e2-e3-54-23-034]
decided-by: [ADR-0026]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: E2·E3 를 출생 입력에서 나온 시기 지표만 받는 순수 판정으로 다시 정의하고 604명 표본 절차로 경계 상수를 정해 코드와 설계 스펙 문서에 박으며 유형 계산이 기준 시각을 읽지 않게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0026 2.1(시기 지표)·2.2(E2)·2.3(E3)·2.6(경계 상수 정하기)·2.8 첫 줄(문장 고르기 골든 다시 뽑기)과 6절의 `packages/axes/src/timing/**`·`computeAxes`·`apps/web/test-support/{timing-sample,timing-spec-doc}.ts`·`apps/web/scripts/calibrate-timing.ts`(원문 사본 `context/TASK-2.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 같은 출생 입력이면 기준 시각이 어느 날이든 같은 유형 이름·유형 키가 나온다. 성별을 넣은 입력의 E2·E3 는 대운 시작 나이 구간·순역행·좋은 대운 자리·생애 주기 수로, 넣지 않은 입력은 생애 주기 수만으로 정해진다. 604명 표본에서 세 기준 시각 사이 유형이 바뀐 사람이 0명이고 성별 두 집단 모두 32 유형이 나온다. 설계 스펙 문서의 E2·E3 절이 코드와 같은 표를 담는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/axes/src/timing/indicators.ts`: `luckStartBandOf`, `lifeCyclesOf`, `computeTimingIndicators`(엔진의 대운수·순역행·대운 기둥 여덟을 기준 시각 없이 읽는다. 지금 `saju.ts` E2 규칙의 대운 점수 식 — 상승 십신 +2, 지킴 십신 −2, 그 밖 0 — 을 여덟 대운에 그대로 매긴다).
  - `packages/axes/src/timing/judge.ts`: `timingScore`·`judgeE2`·`judgeE3`(ADR-0026 2.2·2.3 식 그대로).
  - `packages/axes/src/timing/spec.ts`: `TIMING_BAND_CUTS`·`E2_E3_SCALE`·`TIMING_AXIS_SPEC` 에 2.6 절차로 나온 값.
  - `packages/axes/src/index.ts`·`packages/axes/src/rules/{saju,numerology,thai}.ts`: `computeAxes(input)` 를 두고 유형 키·소축 값의 E2·E3 를 `judgeE2`·`judgeE3` 의 `value` 로 바꾼다. 지금 세 규칙(사주 세운·지금 대운, 수비학 개인년, 타이 데차·깔라끼니·웃사하)이 내던 E2·E3 를 E2·E3 판정에서 뺀다. 다른 소축 규칙과 유형을 짜는 기존 경계는 건드리지 않는다. 유형 계산 경로(`crossRead` 와 유형 키·`typeNameFor` 를 부르는 곳)가 E2·E3 를 `computeAxes` 에서 읽게 한다.
  - `packages/narrate/src/typeNames.ts`: `typeName(typeKey, locale)`(결과 화면이 보이는 이름과 같은 값. 앞말 규칙과의 관계는 TASK-0a 대응표대로).
  - `apps/web/test-support/timing-sample.ts`: `syntheticSample604`(표본 파일이 없으면 2.6 절차 1 고정 규칙), `withoutGender`, `typeSnapshot`(운영 `buildResultReading` 경로), `countTypeChanges`, `distinctTypeKeys`. `apps/web/test-support/timing-spec-doc.ts`: `readTimingSpecBlock`.
  - `apps/web/scripts/calibrate-timing.ts`: 2.6 절차 2·3 을 도는 CLI(`--out <json 경로>`, 종료 코드 0·1).
  - 설계 스펙 문서(`TIMING_SPEC_DOC_PATH`, Source 저장소 상대 경로. S4a 가 본 후보는 `docs/superpowers/specs/2026-09-06-crossfate-design.md`): E2·E3 절에 `<!-- timing-axis-spec:begin -->`·`<!-- timing-axis-spec:end -->` 표지 사이 JSON 블록을 두고 그 절의 현재 국면·세운·개인년·지금 대운 입력 문장을 지운다.
  - 정의 변경 PR 묶음(ADR-0028 7절): ① ADR-0019 `apps/web/server/results/__fixtures__/selection-base.json` 을 이 PR 의 커밋에서 `dump-selection` 으로 다시 뽑고 `baseCommit` 을 적는다. ② 고른 E2·E3 문장이 바뀌어 문체 시험이 red 가 되면 이 PR 안에서 그 문장의 다시 쓰기를 담는다(문장 뜻의 다시 쓰기는 TASK-3). ③ 옛 E2·E3 규칙에 기대던 단위 시험(`packages/axes/src/__tests__/axes.test.ts` 등)을 새 정의로 고친다.
- 명시적 제외 (non-goals): E2·E3 특징 문장·유형 이름·시기 문장 사전의 뜻 다시 쓰기(TASK-3), 엔진 기준 시각 인자·고정 상수 삭제·`kstYear`(TASK-4), 결과 화면·반응 항목·이벤트(TASK-5~7), 만세력·절기·대운수 계산법 변경, 소축 ID·유형 키 집합 변경, 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): E2·E3 밖 소축 17개의 값, 올해 운세 문장·운세 달력(같은 기준 시각이면 같다, REQ-e2-e3-54-23-008), luck-deep·match-deep 본문의 대운표, 궁합·그룹 계산(E2·E3 를 쓰지 않는 한), 출생 시각이 없는 입력과 성별이 없는 입력의 지금 처리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(앞 에픽 인수 시험이 옛 E2·E3 기대값을 박은 곳을 먼저 고친다)
- 외부 자원·결정: 2.6 절차 4 — 다섯 `E2_E3_SCALE` 후보 모두 어느 집단에서 32 유형이 안 나오면 구현을 멈추고 이 task 를 blocked 로 두어 PO 범위 질문으로 올린다(ADR-0026 N절 상류 확인 요청 둘째). 대운 점수 함수가 기준 시각이나 현재 나이를 읽으면 그 부분을 뗀 점수 함수를 새로 둔다(ADR-0026 3절 리스크).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-001·002·003·004·005·013 의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 배포 전제 TC-e2-e3-54-23-033(두 집단 모두 `changed` 0명)과 034(두 집단 모두 유형 키 32개)의 테스트가 통과한다. `corepack pnpm exec tsx apps/web/scripts/calibrate-timing.ts --out <임시 경로>` 류로 CLI 를 돌린 출력(`bandCutsWithGender`·`scale`·두 집단 유형 키별 인원 표)이 PR 본문과 구현 문서에 있고 그 값이 `TIMING_AXIS_SPEC` 와 같다(TS 실행 도구 이름은 TASK-0d 가 고른 것을 쓴다).
- [ ] V3 [golden]: `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-006(출생 시각 기본 처리 값이 골든과 같다)과 007(소축 19·유형 키 32 가 골든과 같다)의 테스트가 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 그 안에 ADR-0019 골든 시험과 문체 시험이 있고, `selection-base.json` 의 `baseCommit` 이 이 PR 안의 커밋이다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(앞 에픽 인수 시험 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- ADR-0026 N절이 구현 첫 task 에 맡긴 기록(경계 상수 값, 유형 키별 인원 표)은 Product 에 쓰지 못하므로 PR 본문과 구현 문서에 남기고 ADR N절로 옮기는 일은 PO·사람 몫이다(INDEX N절 상류 확인 요청 1). 그 값은 TASK-8 배포 체크리스트 「경계 상수 기록」 이 다시 읽는다.
- 이 task 머지 뒤에도 E2·E3 특징 문장은 옛 「현재 국면」 뜻의 글이다. 고르는 판정만 바뀌고 글은 TASK-3 이 바꾼다. 그 사이 커밋은 배포하지 않는다(배포는 TASK-8 체크리스트 뒤 한 번이다).
- `typeSnapshot` 은 운영 결과 읽기 경로를 거치므로 TASK-5 가 `ResultReading` 에 `typeKey` 칸을 더하기 전에는 지금 결과 읽기의 유형 칸에서 키를 꺼낸다. TASK-5 가 칸을 더하면 그 칸을 읽게 바꾼다.
- 남은 위험: TC-e2-e3-54-23-004 의 쌍(구간만 다른 두 입력)이 후보 집합에 없으면 TC 가 실패한다. 그때는 구현으로 풀지 않고 테스트 계획 N절 5 대로 PO 질문으로 올린다.

### blocked 사유 (2026-11-06)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 배율 후보 다섯(1·1.25·1.5·0.75·0.5) 모두 두 집단에서 32 유형을 채우지 못함(성별 없는 집단 31개, `축적-축적-속전-심화-만기` 0명). PO 범위 질문이 필요함 · 세션 e4034214-776b-4277-a0d2-2b84f8d3bb8b · 기록: ultra_run_one (2026-11-06)

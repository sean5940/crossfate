<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-11
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-11.md
  - .planning/epics/e2-e3-54-23/context/TASK-11.md
  - .planning/epics/e2-e3-54-23/context/TASK-9.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
related:
  - .planning/epics/e2-e3-54-23/impl/TASK-2.md (원격 가지 feat/e2-e3-54-23-TASK-2 에만 있다)
supersedes: null
superseded-by: null
---

# Impl: TASK-11 E2·E3 를 출생 입력만 읽는 판정으로 다시 정의하고 604명 표본으로 경계 상수를 박으며 유형 분포를 기록한다

## 판정 요약

- 만드는 것: 막힌 TASK-2 가지(`origin/feat/e2-e3-54-23-TASK-2`, head `a504e784`)가 batch 1~7 에서 만든 시기 지표·E2·E3 판정·`crossRead`/`computeAxes`/`typeKeyOf`·유형 이름·604명 표본·보정 CLI·스펙 블록 읽기를 이 가지로 옮긴다. 그 위에 TASK-9 가 스텁으로 둔 유형 분포 심볼 여섯을 채우고, 보정 CLI 의 고르는 조건과 출력 꼴을 새 판(성별을 넣은 집단·합친 표본 각 32)으로 바꾸며, 경계 상수를 박고 설계 스펙 문서 블록과 문장 고르기 골든을 다시 뽑는다.
- TASK-2 가지에서 옮기는 파일은 TASK-2 분기점(`caa97b6e`) 뒤 에픽 루트가 건드리지 않은 파일이라 그대로 옮긴다. 겹치는 것은 `apps/web/test-support/timing-sample.ts` 하나다(TASK-9 스텁 여섯). TASK-2 몸체 위에 TASK-9 심볼을 채워 합친다.
- 지금 판정할 것:
  1. 설계 스펙 문서. `AGENTS.md` 는 이 문서를 시점 박제라 고치지 않는다고 적었다. task 2절·ADR-0026 2.6 절차 5·TC-013 은 E2·E3 절에 표지 블록을 넣고 현재 국면 문장을 지우라고 한다. ADR 쪽을 따라 고치고 `AGENTS.md` 의 그 문장에 이 에픽 예외를 적는다(TASK-2 판정 요약 1번을 그대로 이어 받았다).
  2. E2·E3 는 더 이상 네 체계 교차 축이 아니다. 규칙 여섯을 지워 규칙 개수가 70 에서 64 가 된다. `AGENTS.md`·`docs/conventions.md` 의 개수 줄을 같이 고친다(TASK-2 판정 요약 2번).
  3. 보정 CLI 의 셈 공유. ADR-0026 2.10 은 CLI 와 시험이 `typeKeyCoverage` 하나를 함께 쓰라고 한다. `typeKeyCoverage(sample)` 시그니처는 고정이라 그 안의 「키 목록 둘 → coverage」 단계를 `coverageFromKeys(withGenderKeys, withoutGenderKeys, scale)` 로 떼어 내보내고 CLI 는 후보 척도마다 이것과 `typeCoveragePasses` 를 부른다.
  4. 유형 이름은 앞말 없는 기본 이름이다. E2 양수(이른)가 유형 키 시기 조각에서는 「만기」 쪽으로 합산되는 방향 차이를 TASK-3 에 넘긴다(TASK-2 판정 요약 4·5번).
- 남은 위험: TASK-2 기록으로는 척도 0.5 에서만 성별을 넣은 집단이 32 다. 합친 표본은 성별을 지운 집단이 그 키를 가지면 32 가 된다. 새 판 CLI 결과로 확정한다. 다섯 후보 모두 실패하면 상수를 박지 않고 blocked 로 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 렌더 골든 넷(TC-fortune-calendar-025·050·051, TC-seo-geo-aeo-010)이 옛 유형 이름·문장을 박고 있다 | QA 시험 수정 task | 이 가지 위에서 `__golden__` 20개를 다시 뽑는다(6절 4-b 행) |

### 경계 상수 기록

2026-11-06 보정 CLI(`apps/web/scripts/calibrate-timing.ts --out /tmp/crossfate-calibrate-TASK-11.json`, 종료 코드 0)의 결과다.

| 항목 | 값 |
|---|---|
| bandCutsWithGender | [0.2, 0.356] |
| scale | 0.5 |
| coverage withGender | 32 |
| coverage combined | 32 |
| coverage withoutGender | 31 |
| missingWithoutGender | 축적-축적-속전-심화-만기 |

| 후보 척도 | 성별 있음 | 합친 표본 | 성별 없음 |
|---|---|---|---|
| 1 | 31 | 32 | 31 |
| 1.25 | 31 | 32 | 31 |
| 1.5 | 31 | 32 | 31 |
| 0.75 | 31 | 32 | 31 |
| 0.5 | 32 | 32 | 31 |

TC-034 실행 출력(`corepack pnpm test integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts -t 034`)의 기록 줄:

`TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=31 missingWithoutGender=축적-축적-속전-심화-만기`

유형 키별 인원(같은 실행 출력. CLI 의 두 집단 표와 같다):

| 유형 키 | 성별 있음 | 성별 없음 | 합친 표본 |
|---|---|---|---|
| 발산-순환-만전-심화-만기 | 8 | 6 | 14 |
| 발산-순환-만전-심화-조기 | 2 | 4 | 6 |
| 발산-순환-만전-확장-만기 | 41 | 33 | 74 |
| 발산-순환-만전-확장-조기 | 6 | 14 | 20 |
| 발산-순환-속전-심화-만기 | 15 | 8 | 23 |
| 발산-순환-속전-심화-조기 | 3 | 10 | 13 |
| 발산-순환-속전-확장-만기 | 178 | 139 | 317 |
| 발산-순환-속전-확장-조기 | 92 | 131 | 223 |
| 발산-축적-만전-심화-만기 | 3 | 4 | 7 |
| 발산-축적-만전-심화-조기 | 6 | 5 | 11 |
| 발산-축적-만전-확장-만기 | 24 | 22 | 46 |
| 발산-축적-만전-확장-조기 | 13 | 15 | 28 |
| 발산-축적-속전-심화-만기 | 2 | 1 | 3 |
| 발산-축적-속전-심화-조기 | 4 | 5 | 9 |
| 발산-축적-속전-확장-만기 | 34 | 22 | 56 |
| 발산-축적-속전-확장-조기 | 16 | 28 | 44 |
| 축적-순환-만전-심화-만기 | 8 | 6 | 14 |
| 축적-순환-만전-심화-조기 | 1 | 3 | 4 |
| 축적-순환-만전-확장-만기 | 27 | 27 | 54 |
| 축적-순환-만전-확장-조기 | 4 | 4 | 8 |
| 축적-순환-속전-심화-만기 | 5 | 4 | 9 |
| 축적-순환-속전-심화-조기 | 2 | 3 | 5 |
| 축적-순환-속전-확장-만기 | 21 | 17 | 38 |
| 축적-순환-속전-확장-조기 | 7 | 11 | 18 |
| 축적-축적-만전-심화-만기 | 14 | 13 | 27 |
| 축적-축적-만전-심화-조기 | 8 | 9 | 17 |
| 축적-축적-만전-확장-만기 | 39 | 32 | 71 |
| 축적-축적-만전-확장-조기 | 9 | 16 | 25 |
| 축적-축적-속전-심화-만기 | 2 | 0 | 2 |
| 축적-축적-속전-심화-조기 | 1 | 3 | 4 |
| 축적-축적-속전-확장-만기 | 4 | 2 | 6 |
| 축적-축적-속전-확장-조기 | 5 | 7 | 12 |

리뷰가 남긴 확인 사항: E2 양수(이른)가 유형 키 시기 조각에서는 「만기」 쪽으로 합산된다(판정 요약 4번). ADR-0026 2.2 식과 유형 키 규칙을 둘 다 그대로 따른 결과라 고치지 않았고 PO 확인 거리로 남긴다. `definitions.ts` 의 E2·E3 라벨(현재 국면 등)도 옛 뜻 그대로이며 문장·이름 다시 쓰기(TASK-3) 몫이다.

## 1. 가정·전제

- A1: E2·E3 식·지표·대운 점수·표본 규칙·`typeSnapshot` 키 꺼내기는 TASK-2 구현 문서 A1~A10 그대로다(그 문서는 원격 TASK-2 가지에 있다).
- A2: `typeKeyCoverage(sample)` 는 `computeAxes(input).typeKey` 로 세고 척도는 `E2_E3_SCALE` 이다. `missingWithoutGender` 는 `TYPE_KEYS`(narrate, 한국어 키) 순서다.
- A3: `writeTypeCoverageRecord(coverage, path = TIMING_COVERAGE_RECORD_PATH)` 는 디렉터리를 만들어 JSON `{ withGender, withoutGender, combined, missingWithoutGender, scale }`(앞 셋은 수)을 쓴다. 실패하면 던지지 않고 `console.error` 한 줄만 남긴다. 상대 경로는 실행 cwd(저장소 루트) 기준이다.
- A4: CLI 출력은 `{ bandCutsWithGender, scale, coverage: { withGender, combined, withoutGender, missingWithoutGender }, typeCounts: { withGender, withoutGender } }` 이고 고르는 조건은 `typeCoveragePasses` 다. 다섯 모두 실패면 종료 코드 1 이고 `scale`·`coverage`·`typeCounts` 는 null 이며 후보별 수는 표준 출력 표에만 남긴다.
- A5: CLI 실행은 TASK-2 처럼 `node apps/web/scripts/calibrate-timing.ts --out <경로>` 다(루트에 tsx 가 없다). 워커가 node 를 직접 부르지 못하면 시험 안 자식 프로세스로 돌린다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `packages/engines/src/{saju/index.ts,numerology/index.ts,index.ts}`, `packages/engines/src/__tests__/timing-raw.test.ts` | 옮김 | raw 에 대운 순역행·생애 주기 수 칸 |
| `packages/axes/src/timing/{indicators.ts,judge.ts}`, `packages/axes/src/__tests__/timing.test.ts` | 옮김 | 시기 지표와 E2·E3 판정 |
| `packages/axes/src/{definitions.ts,keys.ts,index.ts}`, `packages/axes/src/rules/{saju,numerology,thai}.ts`, `packages/axes/src/__tests__/{axes,keys,compute-axes}.test.ts` | 옮김 | 옛 규칙 여섯 퇴역, `crossRead`·`computeAxes`·`typeKeyOf` |
| `packages/narrate/src/{profile.ts,typeNames.ts}`, `packages/narrate/src/__tests__/type-name.test.ts` | 옮김 | 유형 키 계산과 `typeName` |
| `apps/web/components/NarrativeCard.tsx`, `apps/web/components/__tests__/narrative-card.test.tsx` | 옮김 | 참여 체계 0개 축에 「0개 체계」 문구가 안 나오게 |
| `apps/web/test-support/timing-sample.ts`, `apps/web/test-support/timing-sample.test.ts` | 합침 + 수정 | TASK-2 몸체 + TASK-9 심볼 여섯 + `coverageFromKeys` |
| `apps/web/test-support/{timing-spec-doc.ts,timing-spec-doc.test.ts}` | 옮김 | 표지 블록 읽기 |
| `apps/web/scripts/calibrate-timing.ts`, `apps/web/scripts/ops/__tests__/calibrate-timing.test.ts` | 옮김 + 수정 | 새 판 고르는 조건·출력 꼴 |
| `apps/web/.gitignore` | 수정 | `test-results/` |
| `packages/axes/src/timing/spec.ts` | 수정 | CLI 값 |
| `docs/superpowers/specs/2026-09-06-crossfate-design.md` | 수정 | 표지 블록과 E2·E3 줄 |
| `AGENTS.md`, `docs/conventions.md` | 수정 | 설계 스펙 문서 예외와 규칙 개수 줄 |
| `apps/web/server/results/__fixtures__/selection-base.json` (+ 조건부 `selection-snapshot.ts`·`locales/*/axes.json`) | 다시 뽑기 | ADR-0019 골든 |

손대지 말 것: QA 경로(`test/acceptance/**`·`integration_test/acceptance/**`), 엔진 함수 인자·`COMPUTE_ALL_REFERENCE_NOW_ISO`(TASK-4), 결과 화면(TASK-5~7), 문장 뜻(TASK-3).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TASK-2 가지의 엔진·축·문장·카드 변경 옮기기 | 2절 「옮김」 중 engines·axes·narrate·NarrativeCard 행 | 래퍼 `--only` 로 옮긴 시험 파일 전부 |
| 2 | 시험 도움 모듈·유형 분포 셈·보정 CLI 새 판 | `timing-sample.ts`·`timing-sample.test.ts`·`timing-spec-doc.ts`·`timing-spec-doc.test.ts`·`calibrate-timing.ts`·`calibrate-timing.test.ts`·`apps/web/.gitignore` | 래퍼 `--only` 로 세 시험 파일. 새 시험: `coverageFromKeys` 합집합·빠진 키 순서, `typeCoveragePasses` 네 경우, 기록 줄 `-`, 기록 파일 쓰기 실패 한 줄, CLI 고르기(성별 없음 31 이어도 성공)와 다섯 모두 실패 종료 코드 1 |
| 3 | 경계 상수 확정과 설계 스펙 문서 | `spec.ts`·설계 스펙 문서·`AGENTS.md`·`docs/conventions.md` | CLI 실행 종료 코드 0, `corepack pnpm test integration_test/acceptance/e2-e3-54-23`·`test/acceptance/e2-e3-54-23` green |
| 4 | 문장 고르기 골든 다시 뽑기와 게이트 | `selection-base.json`(+ 조건부) | 래퍼 전체 green, 인수 시험 전체 base 대비 회귀 0 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1·3 | unit·integration | 옮긴 단위 시험, `integration_test/acceptance/e2-e3-54-23` 의 TC-001~005·013 |
| V2 | 2·3 | unit·integration | `calibrate-timing.test.ts`·`timing-sample.test.ts`, TC-033·034·035, CLI 출력이 `TIMING_AXIS_SPEC`·기록 줄과 같다 |
| V3 | 3 | integration | `test/acceptance/e2-e3-54-23` 의 TC-006·007 |
| V4 | 4 | static | 래퍼 CIC-0001 다섯 명령, `baseCommit` 이 이 PR 커밋, `git status --porcelain apps/web/test-results` 0줄 |
| V5 | 4 | integration·widget | 인수 시험 전체가 base 대비 회귀 0, diff 에 QA 경로 없음 |

## 5. 리스크·트레이드오프

- TASK-2 구현 문서 5절 리스크(빈 근거 줄, raw 칸 추가, `crossRead` fan-in, 앞말 기준 변화, TC-033 시간, TC-004, 골든 t01~t32, 문체 시험)를 그대로 진다.
- TC-034 가 저장소 루트 상대 경로에 기록 파일을 쓴다. `apps/web/.gitignore` 에 `test-results/` 를 더해 `git status` 에 안 잡히게 한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 반영 · unit 래퍼 `--only` 7개 파일 green(`GATE_PARTIAL_RESULT=green`). V1 의 integration(TC-001~005·013)은 batch 3 몫이라 이 batch 에서는 `미실행 — batch 3`, satisfied 는 not-yet. 전체 래퍼는 타입 검사·린트·빌드 통과, 시험은 `selection-golden.test.ts` 3건만 red(batch 4 골든 다시 뽑기 몫, 예상). 첫 전체 회차에 다른 파일 2건이 더 실패했으나 두 번째 회차에 통과해 간헐로 본다 | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없어 graphify 훅이 호출을 막았다. 대신 `crossRead(`·`computeAxes(`·`typeName(`·`typeKeyOf(`·`luckDirection`·`lifeCycles` 사용처를 Grep 으로 셌다: apps/web·packages 27개 파일 79곳(시험 포함). 시그니처는 그대로고 `CrossReading.timing`·`SajuRaw.luckDirection`·`NumerologyRaw.lifeCycles` 칸이 늘었으며 caller 전수 수정은 필요 없다 | `packages/axes/src/timing/judge.ts` 의 경계 비교 `>=` 를 `>` 로 바꾸자 `timing.test.ts` 가 1건 red(`E2 판정 > 성별이 있으면 시기 점수가 경계와 같을 때 위 구간…`, `expected 'mid' to be 'late'`). Edit 로 되돌린 뒤 옛 가지와 트리가 같음을 확인했다 | 테스트: 옛 가지 feat/e2-e3-54-23-TASK-2 의 시험을 그대로 옮겼다 ← V1 — `timing-raw.test.ts` 7건·`timing.test.ts` 22건·`compute-axes.test.ts` 12건·`keys.test.ts` 9건·`type-name.test.ts` 2건·`narrative-card.test.tsx` 3건·`axes.test.ts`(개수·참여 체계 줄 2건 수정). 경계값·판정 순서·null 빈값·화면 동작을 새로 쓰거나 고친 옛 batch 의 케이스이고 이 batch 에서 케이스를 더하거나 빼지 않았다<br>테스트 이름: 제목 대조는 옛 가지에서 끝난 것을 그대로 옮겨 이 batch 에서 새로 고친 제목 없음<br>케이스 판단: 새로 쓴 케이스 없음, 옛 가지 판단을 그대로 이어 받음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 반영 · unit 래퍼 `--only` 3개 파일(`timing-sample.test.ts`·`timing-spec-doc.test.ts`·`calibrate-timing.test.ts`) green(`GATE_PARTIAL_RESULT=green`). 인수 `task11-type-coverage.test.ts`(TC-035) 3건 green, `task2-deploy-precondition.test.ts` 는 TC-033 green·TC-034 red(성별을 넣은 집단이 31개, 경계 상수가 스텁인 채라 batch 3 몫, 예상). V2 의 integration(TC-033·034·035 실제 상수 위)은 batch 3 에서 닫으므로 `미실행 — batch 3`, satisfied 는 not-yet. 전체 래퍼는 typecheck·lint·build ok, 시험은 `selection-golden.test.ts` 3건만 red(batch 4 몫, 예상). CLI 직접 실행은 Bash 권한이 막아 못 했고 시험 안 `node --experimental-strip-types` 자식 프로세스 실행이 green(종료 코드·JSON 네 칸 확인) | skip: 이 worktree 에 `graphify-out/graph.json` 이 없어 `get_neighbors` 가 실패했다. 대신 `chooseScale`·`CalibrationReport`·`CandidateRow`·`runCalibration` 사용처를 Grep 으로 셌다: `calibrate-timing.ts` 와 그 시험 2개 파일뿐이고 caller 전수 수정은 이 batch 안에서 끝났다. `timing-sample.ts` 는 `coverageFromKeys` 추가와 스텁 몸체 교체뿐이며 시그니처는 TASK-9 스텁 그대로다 | `typeCoveragePasses` 에 `&& withoutGender.size === 32` 를 더하자 `timing-sample.test.ts` 가 1건 red(`성별을 지운 집단만 31개여도 통과한다`, `expected false to be true`). `chooseScale` 에 같은 조건을 더하자 `calibrate-timing.test.ts` 가 1건 red(`성별을 지운 집단이 31개여도 … 그 후보를 고른다`, `expected 1.5 to be 1.25`). 두 번 모두 Edit 로 되돌린 뒤 녹색 확인 | 테스트: apps/web/test-support/timing-sample.test.ts ← V2 — 케이스 23개(옛 가지 11개 그대로 + 새 12개) / 새 12개 중 경계값 4(`typeCoveragePasses` 네 경우)·판정 순서 1(빠진 키가 `TYPE_KEYS` 순서)·null 빈값 3(빠진 키 없음, 기록 줄 `-`, 쓸 수 없는 경로에서 던지지 않음)이고 나머지 4개(합집합 중복, `typeKeyCoverage` 가 `computeAxes` 와 같은 키, 기록 줄 쉼표 이음, 정상 기록 파일)는 TC-035 와 구현 계획 3절이 요구한 출력 꼴 확인이라 결함 종류 다섯 밖<br>테스트: apps/web/scripts/ops/__tests__/calibrate-timing.test.ts ← V2 — 케이스 15개(옛 가지 13개 가운데 `chooseScale` 2개를 새 조건 3개로 고치고 `main` 성공·실패 2개를 새 꼴로 고치며 1개를 더함) / 새로 쓰거나 고친 8개 중 경계값 3(`chooseScale`)·null 빈값 2(다섯 모두 실패 JSON, 40명 표본의 `coverage` null)이고 나머지 3개(성공 JSON 꼴, 성공 출력 줄, 직접 실행 JSON 네 칸)는 출력 꼴 확인<br>테스트: apps/web/test-support/timing-spec-doc.test.ts ← V2 — 옛 가지 6개를 그대로 옮김, 이 batch 에서 케이스를 더하거나 빼지 않음<br>테스트 이름: 새로 쓴 제목 20개 대조, 걸린 것 없음<br>케이스 판단: 새로 쓴 시나리오 20개 = 케이스 20개, 1개 삭제 — 합친 표본이 31개인 `chooseScale` 케이스는 합친 표본이 성별을 넣은 집단을 포함하는 합집합이라 성별을 넣은 집단 31개 케이스와 같은 변이를 물어 지웠다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 반영 · integration 래퍼 `--only` 로 `task2-spec-doc.test.ts`(TC-013)·`task2-type-stability`(TC-001·002)·`task2-timing-indicators`(TC-003·005)·`task2-band-pair`(TC-004) green. V2 반영 · `task2-deploy-precondition.test.ts`(TC-033·034)·`task11-type-coverage.test.ts`(TC-035) green, 기록 파일은 withGender 32·combined 32·withoutGender 31·빠진 키 `축적-축적-속전-심화-만기`, scale 0.5. V3 반영 · `test/acceptance/e2-e3-54-23/task2-golden.test.tsx`(TC-006·007) green. 위 묶음 `GATE_PARTIAL_RESULT=green`. 에픽 인수 시험 18개 파일을 한 번에 돌리면 8개 파일 19건이 red 인데 모두 다른 task 몫(task3 문장·task4 기준 시각·task5 결과 화면·task6 luck-deep 진입·task7 이벤트와 결과 흐름)이고 이 batch 의 TC 는 없다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다(batch 1·2 와 같음). 이 batch 는 상수 값 두 개 변경이라 export 이름·타입이 그대로이고 caller 수정이 필요 없다 | `E2_E3_SCALE` 을 0.5 에서 1 로 바꾸자 `task2-spec-doc.test.ts` 가 red(`expected { … } to deeply equal`, 블록 `scale` 0.5 대 코드 1). Edit 로 0.5 로 되돌린 뒤 green | 테스트: 이 batch 는 새 테스트를 쓰지 않았다. 상수 값을 박는 변경이고 판정은 `task2-spec-doc.test.ts`(TC-013) 등 기존 인수 시험이 본다 ← V1·V2·V3<br>테스트 이름: 새로 쓴 제목 없음<br>케이스 판단: 새로 쓴 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 충족 · static 래퍼 전체(`--only` 없음) `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 ok, `sha=3fd98952`). 골든 `baseCommit` 은 `3fd989521fb8148f8fdb7f1f5a091931c0668ee4` 로 이 PR 의 batch 3 까지의 커밋이다. `git status --porcelain apps/web/test-results` 0줄. V5 일부 충족 · 골든을 읽는 인수 시험 5개 파일(`test/acceptance/result-expectation-gap/selection-golden.test.ts`, `integration_test/acceptance/result-expectation-gap/{reaction-api,page-order,korean-style,env}.test.ts`)을 래퍼 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green`. 인수 시험 전체를 base 와 맞대는 회귀 0 확인은 base 비교용 실행을 따로 만들 수 없어 하지 못했다(`미실행 — base 대조 불가`). 그 부분 satisfied 는 not-yet. diff 에 QA 경로(`test/acceptance/**`·`integration_test/acceptance/**`) 없음. 문체 시험은 새 판정 문장에서 red 가 없어 `axes.json` 은 고치지 않았다. 골든 시험 첫 뽑기는 서로 다른 유형이 24개(기대 32)라 red 였다. 입력 8개를 다시 골라 32개로 맞췄다 | skip: 이 worktree 에 `graphify-out/graph.json` 이 없다(batch 1~3 과 같음). 이 batch 는 `SELECTION_FIXTURE_INPUTS` 의 데이터 값만 바꿨고 export 이름·타입은 그대로다 | 골든 JSON 의 영어 문장 `In 2026: You end up digging…` 에 `PROBE` 를 끼우자 `selection-golden.test.ts` 가 1건 red(`영어 문장 글은 골든과 같고…`, `t01 en`·`t11 en` 등 6개 불일치). Edit 로 되돌린 뒤 green | 테스트: 이 batch 는 새 테스트를 쓰지 않았다. 생성물 골든과 고정 입력 데이터를 바꿨고 판정은 기존 `selection-golden.test.ts` 가 본다 ← V4·V5<br>테스트 이름: 새로 쓴 제목 없음<br>케이스 판단: 새로 쓴 케이스 없음. `selection-snapshot.ts` 의 `t11`·`t16`·`t20`·`t21`·`t22`·`t27`·`t29`·`t32` 입력 8개를 새 정의에서 서로 다른 유형 32개를 채우도록 다시 골랐다(1960~1989년 날짜 훑기. 임시 스크립트는 /tmp 에만 두었다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4-b (메인, V5 base 대조) | V5 미충족 · 시험 수정 요청. base(`origin/epic/e2-e3-54-23` `8af46460`)를 따로 받은 worktree 와 이 가지에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 돌려 testcase 이름으로 견줬다. base 918건 중 실패 32, 이 가지 실패 24. base 에서 통과하고 이 가지에서 실패한 것은 넷이다: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010). 네 파일만 단독으로 다시 돌려도 같은 실패라 간헐 실패가 아니다. 모두 앞 에픽이 결과·궁합 페이지 HTML 을 박은 골든(`__golden__/*.html` 20개)과 다르다는 실패이고 바뀐 곳은 유형 이름 앞말(예: en `Double Golden Stone Bee` → `Layered Golden Stone Bee`)과 새 판정으로 고른 문장이다. E2·E3 가 교차 축에서 빠져 갈림 수가 줄고 유형과 문장이 새 정의를 따르는 것은 이 task 가 의도한 변경이다(ADR-0026, TC-e2-e3-54-23-020 의 「새 정의의 유형 이름」). 결정 기록: 이 네 시험은 이 task 가 의도해 바꾼 동작의 옛 기대값(다시 뽑아야 할 골든)이라 고치지 않고 QA 시험 수정으로 넘긴다. 탐침: 커밋하지 않는 별도 worktree(`.worktrees/wt-e2-e3-54-23-TASK-11-probe`, 이 가지 HEAD)에서 골든 세 파일을 `-u` 로 다시 뽑으니(골든 20개, 각 한 줄) 네 시험이 모두 green 이었다. 이 가지에는 그 변경을 넣지 않았다. TASK-11 몫 TC(001~007·013·033~035)는 base 에서 실패하던 것이 모두 통과로 바뀌었고 나머지 실패 20건은 base 에서도 실패하던 뒤 task(3~7) 몫과 TC-epic-20261102-040 이다 | skip: 시험 실행만 했다 | 해당 없음(코드 변경 없음) | 테스트: 이 행은 새 테스트를 쓰지 않았다(base 대조 기록) |
| 5 (메인, 리뷰 반영) | V2 충족 보강 · unit `apps/web/scripts/ops/__tests__/calibrate-timing.test.ts` 의 직접 실행 케이스에 「CLI 가 고른 경계·척도가 `TIMING_AXIS_SPEC` 와 같다」 단언을 더했다. 래퍼 `--only` 로 `GATE_PARTIAL_RESULT=green`(15건) | skip: 시험 단언만 더했다 | `spec.ts` 의 `E2_E3_SCALE` 을 0.75 로 잠깐 바꾸니 `CLI 결과와 TIMING_AXIS_SPEC` 단언이 `scale 0.75 대 0.5` 로 red. Edit 로 0.5 로 되돌렸다 | 테스트: `apps/web/scripts/ops/__tests__/calibrate-timing.test.ts` ← V2 — 기존 케이스 하나에 단언 1개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 바꾼 제목 없음<br>케이스 판단: 새 케이스 없음. V2 「CLI 출력이 `TIMING_AXIS_SPEC` 와 같다」 를 자동으로 지킨다<br>주석 문체: 직역·의인화·자리 0건 |

- 결정 기록 (2026-11-06, 하네스): `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-12(PR #405)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-12 -->

## N. Notes

- 인계 TASK-4: `computeAxes`·`typeSnapshot`·`computeTimingIndicators` 가 엔진 기본 기준 시각 위에서 돈다. 인자를 지울 때 함께 고친다.
- 인계 TASK-5: `typeSnapshot` 은 그림 파일 이름으로 유형 키를 찾는다. `ResultReading.typeKey` 가 생기면 그 칸을 읽는다.
- 인계 TASK-3: E2·E3 문장 뜻은 옛 글 그대로다. E2 양수와 유형 키 시기 조각의 방향 차이를 안다.
- 옛 TASK-2 PR 은 닫지 않는다(사람 몫).

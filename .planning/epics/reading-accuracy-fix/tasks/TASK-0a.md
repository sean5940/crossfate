<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: reading-accuracy-fix
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-reading-accuracy-fix-TASK-0a-32c01b085200
---

# TASK-0a: 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록

## 1. 목적

ADR-0073 6절의 새 심볼을 **지금 결과 값을 바꾸지 않고** 만든다. 인수 시험(TASK-0d)이 이 심볼 대상으로 컴파일되고, 같은 트리에서 바꾸기 전 덤프를 뽑을 수 있게 한다. ADR 이 TASK-0a 에 넘긴 Source 확인을 기록으로 남긴다.

- 연결되는 brief 능력: REQ-reading-accuracy-fix-001~007 의 인터페이스 자리.
- 끝나면: TASK-0d 가 시험 도움과 덤프 스크립트로 인수 시험과 fixture 를 쓸 수 있다. 운영 결과는 한 글자도 바뀌지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `packages/axes/src/timing/sign.ts`(새): 상수 `TIMING_SIGN_TABLE`·`TIMING_SIGN_MEANING`·`TIMING_DOMAIN_SUB_AXES` 는 ADR 2.1 값 그대로. `alignedSubAxis`·`alignedTimingValue`·`timingDirectionOf` 는 실제로 구현한다. `AxisVerdict[]` 에서 소축 레코드를 만드는 도우미도 둔다. `typeKeyOf` 는 아직 이것을 쓰지 않는다.
  - `packages/axes/src/timing/calibration.generated.ts`(새): 지금 `spec.ts` 의 `TIMING_BAND_CUTS`·`E2_E3_SCALE` 값을 그대로 옮긴다. `spec.ts` 는 다시 내보내기만 한다. `packages/axes/src/index.ts` 에 `export * from './timing/sign'`.
  - `packages/narrate/src/timing-reconcile.ts`(새): `TIMING_SENTENCE_DIRECTION` 은 빈 표, `reconcileTimingBand`·`reconcileTimingSentence` 는 입력을 그대로 돌려준다, `timingTitleDirection` 은 지금 제목 방향을 정하는 셈 그대로다. `TIMING_NEUTRAL_SENTENCES` 는 ko·en × E1·E2·E3 문장과 코드를 실제로 쓴다(E2 는 기존 mid 문장을 가리켜도 된다). 결과에는 아직 쓰이지 않는다.
  - 엔진: `ganzhi.ts` 에 `BRANCH_MAIN_STEM`(한글 천간, `context/TASK-0a.md` 1절 값)과 `branchTenGod(dayMaster, branch)`(지금 `branchPolarity` 로 셈). `thai/index.ts` 에 `THAI_DAY_START_HOUR = 6` 과 `thaiDayKeyOf(date, time?)`(지금 `thaiBirthDay` 규칙 그대로). `branchPolarity`·`thaiBirthDay`·`moonLongitude` 의 값은 바꾸지 않는다.
  - `apps/web/scripts/dump-reading-base.ts`(새, 실제 구현): ADR 2.7 의 칸을 모두 담는다. `--moon-times <json>` 을 받으면 그 시각 목록을, 없으면 테스트 계획 2.2 의 고른 시각 240개를 쓴다. 공유 표본(테스트 계획 TC-011 규칙)의 결과 저장소 행을 운영 만들기 경로로 만든다. 키 정렬 JSON, 끝 줄바꿈 하나.
  - `apps/web/scripts/dump-readings.ts`·`apps/web/scripts/regenerate-reading-data.ts`(새, 스텁): CLI 인자를 받고 ADR 6절 export 를 두되 표본 0건·파일 0개를 내고 종료 코드 1 로 끝난다.
  - `apps/web/test-support/reading-accuracy.ts`(새): ADR 6절 export 전부. `auditSample`·`loadBaseDump`·`loadReferenceSet`·`blockNetwork`·`findEphemerisArtifacts`·`resultSentences`·`openSharedResult`·`seedLegacyShares`·`moonLongitudeAt`·`sunLongitudeAt`·`ascendantAt`·`zodiacIndexOf` 는 실제로 구현한다. `readingFingerprint`·`regenerateTwice` 는 스텁(빈 문자열, `identical: false`)이다. 덧붙여 `timingSentenceCatalog(locale)`(시기 영역 문장 코드·글·출처 칸 목록)를 둔다.
  - `apps/web/test-support/__tests__/reading-accuracy-exports.test.ts`(새): 아래 V3 의 단언.
  - 확인 기록 `.planning/epics/reading-accuracy-fix/impl/TASK-0a.md`: N절 확인 항목 1~6.
- 명시적 제외: `typeKeyOf`·`profile.ts`·`branchPolarity`·`thaiBirthDay`·`moonLongitude` 의 동작 변경(TASK-1). 인수 시험과 fixture(`test/acceptance/**`, QA 소유, TASK-0d). `.github/`(인프라 소유). 골든·생성 자료 다시 뽑기.
- 건드리면 회귀 나는 것: ADR-0019 골든 두 파일, ADR-0026 `findClockReads` 검사, 세부형 보정 `--check`, 앞 에픽 인수 시험 전부.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`).
- [ ] V2: 결과 값이 그대로다. `git diff --stat epic/reading-accuracy-fix...HEAD -- apps/web/server/results/__fixtures__/selection-base.json apps/web/test-support/__fixtures__/judgment-regression-base.json` 가 비어 있고 `node apps/web/scripts/calibrate-subtypes.ts --check` 가 종료 코드 0 이다.
- [ ] V3: `corepack pnpm exec vitest run apps/web/test-support/__tests__/reading-accuracy-exports.test.ts` 가 green 이다. 이 시험은 다음을 본다. ADR 6절 이름이 모두 export 된다. `TIMING_SIGN_TABLE` 이 `{ E1: 1, E2: -1, E3: 1 }`, `THAI_DAY_START_HOUR` 가 6, `BRANCH_MAIN_STEM` 이 1절 표와 같다. `auditSample()` 이 1,200건이고 시각 있음 900·없음 300이다. 점검 표본마다 `thaiDayKeyOf` 가 `thaiBirthDay` 와 같다. `TIMING_NEUTRAL_SENTENCES` 의 글이 `findCurrentPhaseWords` 에 0건이다. `blockNetwork()` 아래 `fetch` 가 던진다.
- [ ] V4: `node apps/web/scripts/dump-reading-base.ts --out apps/web/test-results/reading-base-check.json --base-commit 0000000000000000000000000000000000000000` 가 종료 코드 0 이고 결과에 표본 1,200건, `branchTenGods` 120칸, `moonTimes` 240개, `typePagePaths` 32개, 공유 표본 개인 12·그룹 10·궁합 10 이 있다. 같은 명령을 두 번 돌린 두 파일이 `cmp` 로 같다. 이 파일은 커밋하지 않는다.
- [ ] V5: `impl/TASK-0a.md` 에 N절 확인 항목 1~6 의 답이 파일 경로·심볼 이름과 함께 있다.
- [ ] V6: `git diff --stat epic/reading-accuracy-fix...HEAD -- test/acceptance integration_test/acceptance .github` 가 비어 있다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 확인 항목(ADR-0073 N절이 TASK-0a 로 넘긴 것. S4a 가 먼저 본 값은 `context/TASK-0a.md` 1절):
  1. `keys.ts` 시기 영역 값에 드는 소축과 E1·E3 의 양수 뜻. S4a 확인으로는 E1·E2·E3 셋이 모두 영역 E 이고 뜻도 ADR 표와 맞다. 다르면 2.1 표의 상수만 바꾼다.
  2. 문장 코드 체계. 지금 문장에 코드가 없다. 시기 영역 문장마다 출처 칸이 드러나는 코드(예: `timing.<band>`, `e2.<band>.<n>.headline`, `e3.<positive|negative>.<n>`, `e1.<positive|negative>.<n>`, `neutral.<E1|E2|E3>`)를 정하고 `timingSentenceCatalog` 와 `resultSentences` 가 같은 코드를 쓰게 한다. 시기 영역 밖 문장도 결과 전체 비교(TC-011·012)에 쓰도록 안정된 코드를 준다.
  3. 시기 제목 방향을 정하는 곳 전부(`profile.ts`, `emblem.ts`, `timing-reading.ts`, `timing-item.ts`, 상세 리포트 조립)와 상세 리포트 시기 문단의 문장 출처.
  4. 세부형 표·유형 페이지 자료·골든 생성 파일의 실제 경로와, 생성 파일인지 손 상수인지. 손 상수이면 TASK-1 이 생성 파일로 옮긴다.
  5. 결과·그룹·궁합 표와 OG 이미지 캐시에 계산 값(유형 키·유형 이름·문장)을 저장하는 칸이 남았는지와 캐시 키. 시험용 로컬 결과 저장소 도움 함수의 이름.
  6. ADR-0019 다시 쓰기 가드가 골든 `baseCommit` 을 어떻게 쓰는지.
- 기본 갈래: 문장 글이 서로 같아 글에서 코드를 거꾸로 찾을 수 없으면, narrate 출력 타입에 선택 칸(`code?: string`)을 더해 코드를 싣는다. 필수 칸은 더하지 않는다(ADR-0073 6절 머리말). 구현 문서 「판정 요약」 에 적는다.
- 기본 갈래: 공유 표본의 결과 저장소 행을 운영 만들기 경로로 만들 수 없으면(D1 바인딩이 시험 밖에서 없다), 기존 `apps/web/test-support/legacy-results.ts` 의 행 꼴로 만들고 그 함수 이름을 확인 항목 5 에 적는다(ADR-0073 2.7).
- 기본 갈래: 확인 결과가 ADR 과 다르면 ADR 이 「TASK-0a 가 실제 이름으로 바꾸고 꼴은 유지한다」 고 정한 대로 실제 이름을 쓰고 확인 기록에 대응을 적는다(ADR-0073 6절 머리말).
- 이 task 는 결과 값을 바꾸지 않는다. 그래서 TASK-0d 가 이 task 가 머지된 트리에서 뽑는 덤프가 ADR 2.7 의 「epic root 커밋 값」 과 같다. V2 가 그 증거다.

### blocked 사유 (2026-12-22)

멈춘 이유: PR 의 CI 필수 체크가 green 이 아니거나 필수 체크가 하나도 없다 (`ci_red`)
재개 조건: CI 를 green 으로 돌리거나 필수 체크를 마련한 뒤(브랜치 보호 적용은 aic-ci-required 출력. 보호를 걸 수 없으면 PR head 의 workflow 에 acceptance 밖 job 이 있어야 한다) todo 로 되돌린다
근거: PR #1023 · head a054e70 · ci: {"actions": {"jobs": {"CIC-0001 local gates": {"conclusion": "failure", "failed_step": "test", "kind": "test", "run": 50943494850, "started_at": "2026-12-22T01:19:36Z", "steps": 12}}, "runs": [50943494850]}, "buckets": {"CIC-0001 local gates": "fail"}, "excluded": ["${{ matrix.shard.name }}", "CIC-0002 acceptance"], "failed": ["CIC-0001 local gates"], "failure_kind": {"CIC-0001 local gates": "test… · 검증: sdlc_task_verify (2026-12-22)

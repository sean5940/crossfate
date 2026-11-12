<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: done
epic-key: e2-e3-54-23
task-id: TASK-9
deps: [TASK-0m]
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0026]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-9.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-9-f35262de46a5
---

# TASK-9: ADR-0026 2.10·6절이 새로 더한 유형 분포 시험 도움 심볼을 타입 기본값 스텁으로 두고 기록 줄이 시험 출력에서 걸러지지 않는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-e2-e3-54-23-02 답 「조건 낮추기」 를 받은 ADR-0026 새 판의 2.10(유형 분포 배포 전제와 기록)과 6절 `apps/web/test-support/timing-sample.ts` 에 더해진 `TypeKeyCoverage`·`typeKeyCoverage`·`typeCoveragePasses`·`formatTypeCoverageRecord`·`TIMING_COVERAGE_RECORD_PATH`·`writeTypeCoverageRecord`(원문 사본 `context/TASK-9.md`). 이 심볼들은 TASK-0a 가 머지된 뒤 ADR 에 생겨 스텁이 없다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-10)가 새 판 TC-e2-e3-54-23-034·035 를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈 심볼이 없어 import·타입 검사로 깨지지 않는다). 구현 task(TASK-11)가 이름·인자·반환 꼴을 바꾸지 않고 몸체만 채운다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/test-support/timing-sample.ts` 에 ADR-0026 6절 새 판의 여섯 심볼을 시그니처 그대로 더한다. 스텁 값 규칙은 TASK-0a 와 같다: `typeKeyCoverage` 는 `{ withGender: new Set(), withoutGender: new Set(), combined: new Set(), missingWithoutGender: [], scale: 0 }`, `typeCoveragePasses` 는 `false`, `formatTypeCoverageRecord` 는 `''`, `writeTypeCoverageRecord` 는 아무것도 쓰지 않고 끝나는 `Promise<void>` 다. ADR 이 값을 정한 상수 `TIMING_COVERAGE_RECORD_PATH` 는 ADR 값 `'apps/web/test-results/timing-type-coverage.json'` 을 둔다.
  - 같은 파일의 기존 스텁(`syntheticSample604`·`withoutGender`·`typeSnapshot`·`countTypeChanges`·`distinctTypeKeys`)과 시각 상수는 바꾸지 않는다. 그 몸체는 TASK-11 몫이다.
  - 표준 출력이 걸러지지 않는지 확인: ADR-0028 7절은 배포 전제 시험의 기록 줄이 CIC-0002 job 로그에 남으려면 뿌리 vitest 설정이 `silent`·`onConsoleLog` 로 표준 출력을 거르지 않아야 한다고 했고 그 확인을 TASK-0a 에 맡겼다. TASK-0a 가 그 절이 생기기 전 판으로 머지돼 이 task 가 본다. S4a 가 본 뿌리 `vitest.config.ts` 는 `resolve.alias` 하나뿐이다. 걸러지면 설정을 고치지 말고 blocked 로 올린다(설정 파일은 이 task 범위 밖).
- 명시적 제외 (non-goals): 시험 도움 함수의 실제 셈(TASK-11), `apps/web/scripts/calibrate-timing.ts` 의 출력 꼴(TASK-11), 패키지·운영 코드, 테스트 파일과 `test/acceptance/**`·`integration_test/acceptance/**`(TASK-10), `vitest.config.ts`·`package.json`, `.gitignore`(TASK-11), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, `corepack pnpm build`, 이 에픽과 앞 에픽 인수 테스트의 지금 통과·실패 상태(TC-e2-e3-54-23-007·027·031·032 통과, 나머지 이 에픽 TC 는 assertion 실패).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정이 나오면 그 심볼을 적고 blocked 로 두어 S3 ADR 로 돌린다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다.
- [ ] V2 [static]: `rg -n "export (type|interface|const|function|async function)[^;]*\b(TypeKeyCoverage|typeKeyCoverage|typeCoveragePasses|formatTypeCoverageRecord|TIMING_COVERAGE_RECORD_PATH|writeTypeCoverageRecord)\b" apps/web/test-support/timing-sample.ts` 가 여섯 이름마다 한 줄 이상을 낸다(PR 본문에 출력). `TIMING_COVERAGE_RECORD_PATH` 의 값이 `apps/web/test-results/timing-type-coverage.json` 이다.
- [ ] V3 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고 두 표가 같다.
- [ ] V4 [static]: `rg -n "silent|onConsoleLog" vitest.config.ts` 가 0줄이다(기록 줄이 걸러지지 않는다). 0줄이 아니면 그 줄을 PR 본문에 적고 blocked 로 올린다.
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `apps/web/test-support/timing-sample.ts` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-9.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-06 재계획에서 새로 두었다(INDEX N절). TASK-2 가 「다섯 배율 후보 모두 성별을 지운 집단 31 유형」 으로 막혀 Q-e2-e3-54-23-02 가 올라갔고 답 「조건 낮추기」 로 PRD(NFR-e2-e3-54-23-02·AC-e2-e3-54-23-028·029)·ADR-0026·0028·테스트 계획이 다시 승인됐다. 새 판 TC 를 red-first 로 쓰려면 새 심볼 스텁이 먼저 있어야 해서 진입 웨이브 밖 첫 task 로 둔다.
- 스텁 기본값은 TC-e2-e3-54-23-034·035 가 assertion 으로 실패하게 하는 값이다(예: `typeCoveragePasses` 가 `false` 라 TC-035 판정 규칙 (가) 에서, `formatTypeCoverageRecord` 가 `''` 라 기록 줄 정규식에서 실패). ADR 이 값을 정한 경로 상수 말고는 기대값을 넣지 않는다.
- TASK-2 의 열린 PR(`feat/e2-e3-54-23-TASK-2` 류)은 머지되지 않았다. 이 task 는 그 가지를 쓰지 않고 epic root 에서 시작한다.

### blocked 사유 (2026-11-06)

멈춘 이유: PR 의 CI 필수 체크가 green 이 아니거나 필수 체크가 하나도 없다 (`ci_red`)
재개 조건: CI 를 green 으로 돌리거나 필수 체크를 마련한 뒤(브랜치 보호 적용은 ci_required.py 출력. 보호를 걸 수 없으면 PR head 의 workflow 에 acceptance 밖 job 이 있어야 한다) todo 로 되돌린다
근거: PR #399 · head f35262d · ci: {"actions": {"jobs": {"CIC-0001 local gates": {"conclusion": "failure", "run": 42163830857, "started_at": "2026-11-06T04:39:56Z", "steps": 12}}, "runs": [42163830857]}, "buckets": {"CIC-0001 local gates": "fail"}, "excluded": ["CIC-0002 acceptance"], "failed": ["CIC-0001 local gates"], "ref": "f35262de46a5803e03d5e48dd350f95dea9c0957", "required": 1, "required_source": "workflow"} · 검증: sdlc_task_verify (2026-11-06)

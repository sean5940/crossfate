<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: todo
epic-key: result-expectation-gap-2
task-id: TASK-1
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: infra
risk: low
implements: [REQ-result-expectation-gap-2-003]
tested-by: [TC-result-expectation-gap-2-004, TC-result-expectation-gap-2-009]
decided-by: [ADR-0054]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-1.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0d.md
  - .planning/epics/result-expectation-gap-2/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: CIC-0002 인수 테스트 job 에 Playwright Chromium 받기 단계 하나를 더한다

## 1. 목적

CI 정의는 인프라 소유다. ADR-0054 7절이 CIC-0002 에 더하라고 정한 한 단계(명령 2)만 더한다. 폭·위치를 재는 인수 TC(TC-004·009)가 `measureResultLayoutForTest` 로 실제 브라우저를 띄우기 때문이다.

- 연결되는 brief 능력 (Capability): REQ-result-expectation-gap-2-003(AC-004)과 AC-001 의 폭 단언(TC-009), ADR-0054 7절(사본 `context/TASK-1.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. CIC-0002 가 브라우저를 받은 뒤 인수 테스트를 돌려 TC-004·009 가 브라우저 없음으로 서지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 블록 하나. `install` 단계 바로 뒤, `acceptance test` 단계 바로 앞에 단계 하나와 설명 주석을 더한다(`context/TASK-1.md` 2절).
- 명시적 제외 (non-goals): CIC-0001 job 전체. CIC-0002 의 job id·이름·필수 여부·`runs-on`·`timeout-minutes`·`container`·`fetch-depth`·명령 1·3·업로드 단계(ADR-0054 7절 「바꾸지 않는다」, 업로드 단계의 `if-no-files-found` 값 포함). 인수 시험(QA). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 다섯 명령과 그 순서. CIC-0002 artifact 이름 `ultra-acceptance-report`(하네스가 찾는 이름). `on:`·`permissions`·`concurrency`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2. TASK-2 뒤에 두는 까닭은 이 task 의 tested-by(TC-004·009)가 TASK-2 의 순서·두 단 변경 뒤에야 green 이기 때문이다. 코드 import 의존은 없다.
- 외부 자원·결정: ADR-0054 7절(사본 `context/TASK-1.md`). TASK-0a 확인 8·13·14(`impl/TASK-0a.md`: 하네스 로컬 CI 가 브라우저 단계를 도는지, 명령 2 가 그대로 도는지, 컨테이너 줄 유무).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(`plan-infra-07`). `git diff --stat epic/result-expectation-gap-2` 출력에 `.github/workflows/ci.yml` 한 파일만 있다.
- [ ] V2: `git diff epic/result-expectation-gap-2 -- .github/workflows/ci.yml` 의 더한 줄이 job `cic-0002-acceptance` 안의 새 단계(`name`·`run`)와 그 설명 주석뿐이고 지운 줄이 0개다. 새 단계의 `run` 이 ADR-0054 7절 명령 2 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 과 글자까지 같다. TASK-0a 확인 13 이 그 꼴이 돌지 않는다고 적었으면 확인 13 이 적은 도는 꼴과 같고 PR 본문에 그 까닭과 「ADR-0054 7절 명령 2 를 고칠 상류 결함」 을 적는다. 새 단계가 `install` 단계 뒤, `acceptance test` 단계 앞이다.
- [ ] V3: 새 단계의 `run` 명령을 워커 머신에서 그대로 돌려 종료 0 이다. 이어 CIC-0002 명령 3 의 경로 부분(`corepack pnpm test integration_test/acceptance/result-expectation-gap-2`)에서 TC-result-expectation-gap-2-004·009 가 통과하고 건너뜀이 0 이다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/github-actions.md`
- `--with-deps` 는 Linux 에서 시스템 꾸러미를 받는다. 워커 머신(macOS)에서는 브라우저만 받는다. CIC-0002 컨테이너 줄은 2026-11-28 main 판에 없다(`context/TASK-1.md` 2절). 이 task 는 컨테이너 줄을 더하지 않는다(ADR-0053 몫, epic-20261116-i4 TASK-1).
- 시크릿·환경 값(`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ`)을 job 에 더하지 않는다(ADR-0054 7절).
- 되돌림: 이 커밋을 revert 하면 앞 판으로 돌아간다.

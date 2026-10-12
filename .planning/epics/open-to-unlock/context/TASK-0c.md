<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-0c
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related:
  - .planning/epics/open-to-unlock/tasks/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c 맥락: ADR-0003 7절 CI 체크 원문과 지금 CI·게이트

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 `decisions/adr/0003-open-step-deployment.md`(S4a 입력 사본 sha256 `04d3aafbce1b85a4e8b7e37ee6132863f88e81d99381db63b5ae318be6d153e9`)의 7절 전문을 원문 그대로 옮기고, S4a 계획 세션이 본 지금 Source 의 CI·게이트를 덧붙인다.

## 1. ADR-0003 7절 원문

```text
workflow 는 `.github/workflows/ci.yml` 하나이고 main 으로 가는 pull request 에서 돈다. 머지를 막는 필수 체크는 CIC-0001 하나다. CIC-0002 는 인수 테스트 job 이라 비필수다(ADR-0009 2.2·2.3). 두 job 은 시크릿·서명 키를 쓰지 않는다. 운영 저장소 자격은 운영자 터미널에만 두고 CI 에 등록하지 않는다(2절 운영 항목).

테스트 실행기와 인수 테스트 거르기:

- 실행기: vitest 다(ADR-0001 N절의 vitest 모듈 대체). 판은 Source lockfile 이 고정하고 CLI 의 `--exclude <glob>` 를 받는 판이어야 한다.
- test 스크립트 정의: 저장소 뿌리 `package.json` 의 `test` 스크립트는 `vitest run` 하나다. pnpm 은 `pnpm test` 뒤의 인자를 그 스크립트 끝에 그대로 붙이므로 아래 인자가 vitest 에 닿는다. `--` 를 끼우지 않는다(vitest 가 그 뒤 인자를 파일 거르개로 읽는다). 뿌리 `test` 가 `turbo run test`·`pnpm -r test` 처럼 다른 도구를 거치면 인자가 vitest 에 닿지 않으므로 이 정의로 바꾼 뒤에 이 체크를 켠다.
- `acceptance` 태그의 뜻: vitest 에는 flutter 의 `--tags`·`--exclude-tags` 가 없다. 이 프로젝트에서 인수 테스트는 경로로 가른다. 테스트 계획 4절대로 모든 자동 TC 는 `test/acceptance/`·`integration_test/acceptance/` 아래에 있고 경로에 `acceptance` 디렉터리가 든 파일이 곧 `acceptance` 태그 파일이다.
- 빼기: `--exclude '**/acceptance/**'` 는 vitest 설정의 `exclude` 에 이 glob 을 더한다. 기본 제외(`node_modules` 등)는 그대로다.
- 고르기: `vitest run test/acceptance integration_test/acceptance` 처럼 위치 인자를 주면 경로에 그 문자열이 든 테스트 파일만 돈다. 고른 파일이 하나도 없으면 vitest 가 종료 코드 1 로 끝나므로 인수 테스트가 빠진 채 green 이 되지 않는다.

### CIC-0001 로컬 게이트
checks: NFR-open-to-unlock-02, NFR-open-to-unlock-04

- job: .github/workflows/ci.yml#cic-0001-local-gates
- job name: `CIC-0001 local gates`
- 필수 여부: 필수
- 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- 로컬 게이트와 차이: 없다. Source `ultra.config.json` 의 `gates` 다섯 명령과 순서·글자가 같다. 2의 `--exclude '**/acceptance/**'` 는 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻을 vitest 로 적은 꼴이고 로컬 게이트도 이미 이 꼴이다.
- checks 범위: NFR-open-to-unlock-02·04 를 재는 TC 는 `acceptance` 태그라 CIC-0002 에서 돈다. 이 체크는 그 응답 경로를 담은 코드의 비인수 단위 테스트·타입 검사·빌드가 머지 때마다 green 인지를 막는 필수 게이트로서 두 NFR 에 잇는다.

### CIC-0002 인수 테스트
checks: AC-open-to-unlock-024, AC-open-to-unlock-026

- job: .github/workflows/ci.yml#cic-0002-acceptance
- job name: `CIC-0002 acceptance`
- 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. TASK-0b PR 에서는 red 가 정상이다.
- 명령(이 순서로 한 job 에서):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test test/acceptance integration_test/acceptance`
- 로컬 게이트와 차이: 로컬 게이트에는 이 job 이 없다. 인수 테스트는 S4b 동안 red 일 수 있어 필수 게이트에 넣지 않는다. 2는 단위 테스트를 돌리지 않고 두 인수 테스트 루트 아래 파일만 돌린다. AC-open-to-unlock-024·026 의 TC 가 red 인지 green 인지 이 job 결과로 본다.
```

## 2. 지금 Source 의 CI 와 게이트(2026-10-12 main ef654d7)

- `.github/workflows/ci.yml`: workflow 이름 `CI`, `push`(main)·`pull_request` 에서 돈다. job 하나 `check` 가 matrix 로 `test`(`corepack pnpm test`)·`typecheck`·`lint` 세 줄을 낸다. 각 줄은 checkout(`persist-credentials: false`) → setup-node(`.nvmrc`, `package-manager-cache: false`) → `corepack enable` → `corepack pnpm install --frozen-lockfile` → 그 명령이다. `permissions: contents: read`, 시크릿 없음. build 단계와 acceptance job 은 없다.
- `ultra.config.json` `gates`: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. 이미 CIC-0001 명령과 같다(ADR-0003 7절 "로컬 게이트도 이미 이 꼴이다").
- 뿌리 `package.json` 의 `test` 는 `vitest run`(7절 정의와 같다). vitest 는 `^3.2.4` 로 CLI `--exclude` 를 받는다.
- 지금 CI `test` 체크는 인수 테스트를 빼지 않는다. TASK-0b 의 red 인수 테스트가 머지 전 PR 에서 `test` 체크를 red 로 만든다(plan-infra-05 가 막으려는 교착). 로컬 게이트는 이미 뺀다.

## N. Notes

- GitHub 저장소 설정의 필수 체크 이름(branch protection)은 저장소 파일 밖이다. job 이름이 `test`·`typecheck`·`lint` 에서 `CIC-0001 local gates` 로 바뀌면 사람이 필수 체크 목록을 고쳐야 한다.
- 2026-10-12 재계획: ADR-0003 7절이 로컬 게이트와의 차이를 "없다" 로 고쳤고 N절의 로컬 게이트 맞춤 줄을 걷었다. Source `ultra.config.json` 이 이미 그 꼴이라 TASK-0c 는 `ultra.config.json` 을 고치지 않고 같음만 확인한다.

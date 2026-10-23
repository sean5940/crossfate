<!-- template: null -->
---
doc-type: task-context
template-version: null
created: 2026-10-10
last-reviewed: 2026-10-21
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

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 `decisions/adr/0003-open-step-deployment.md`(S4a 입력 사본 sha256 `b7d2ef7080f43b59b8d08e07048b3af72ab5e7b6280f2cb38a2a60ff3a87c379`)의 7절 전문을 원문 그대로 옮기고, S4a 계획 세션이 본 지금 Source 의 CI·게이트를 덧붙인다.

## 1. ADR-0003 7절 원문

```text
workflow 는 `.github/workflows/ci.yml` 하나이고 epic root `epic/open-to-unlock` 으로 가는 pull request(이 에픽의 task PR)와 main 으로 가는 pull request(S5 뒤 epic root 머지 PR)에서 돈다. 트리거는 `pull_request` 의 `branches: [main, 'epic/**']` 다. task PR 은 main 이 아니라 epic root 에 머지되므로(pipeline 3절) main 만 걸면 S4b 의 CI 필수 체크가 task PR 에서 돌지 않는다. 머지를 막는 필수 체크는 CIC-0001 하나이고 두 대상 가지 모두에서 필수다. CIC-0002 는 인수 테스트 job 이라 비필수다(ADR-0009 2.2·2.3). 두 job 은 시크릿·서명 키를 쓰지 않는다. 운영 저장소 자격은 운영자 터미널에만 두고 CI 에 등록하지 않는다(2절 운영 항목).

약관 배포 가지의 배포 커밋 P2(2절, Q-open-to-unlock-30·32 답대로)는 운영 커밋 R 위에 epic root 끝 E 의 약관 파일만 경로로 가져와 새로 만든 커밋이고 어느 가지에도 pull request 로 머지하지 않아 이 workflow 가 돌지 않는다. E 의 약관 파일은 task PR 이 epic root 에 머지될 때 CIC-0001 을 통과했지만 R 위에 얹은 조합 P2 는 CI 를 거친 적이 없다. 그래서 2절 「만든 뒤 빌드」 대로 운영자가 P2 에서 CIC-0001 의 다섯 명령을 같은 순서로 로컬 게이트로 돌리고 결과를 배포 체크리스트에 적는다. P2 의 배포 전 확인 셋과 5의 배포 커밋 H 확인도 운영자가 터미널에서 하고 배포 체크리스트에 적는 확인이라 CI 체크로 두지 않는다. H 는 epic root 가 main 에 머지된 뒤의 main 에서 따므로 그 머지 PR 에서 CIC-0001 을 통과한 커밋이다.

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

## 3. 2026-10-21 로컬 epic root 체크아웃(`epic/open-to-unlock`, `1edf5e4`)의 CI

- `.github/workflows/ci.yml`: `push` 는 `branches: [main]`, `pull_request` 는 브랜치 필터가 없다(6~7행 주석 "main 이 아닌 브랜치를 base 로 올린 PR 에서도 돈다"). job 은 `CIC-0001 local gates`(설치·`test --exclude '**/acceptance/**'`·`typecheck`·`--filter @crossfate/web lint`·`build`)와 `CIC-0002 acceptance`(설치·`test test/acceptance integration_test/acceptance`) 둘이고 명령이 1절과 글자 그대로 같다.
- 7절 머리 단락의 트리거 `branches: [main, 'epic/**']` 와 글은 다르지만 필터가 없는 `pull_request` 는 epic root 로 가는 task PR 과 main 으로 가는 PR 을 모두 담는다. 7절이 막으려는 것("main 만 걸면 task PR 에서 돌지 않는다")이 생기지 않아 TASK-0c 를 다시 열지 않는다. 필터를 7절 글자대로 좁힐지는 인프라 트랙이 정한다(좁히면 그 밖의 base 로 간 PR 에서 CI 가 돌지 않는다).
- "두 대상 가지 모두에서 필수" 는 GitHub 저장소 설정(branch protection·ruleset)의 필수 체크라 저장소 파일 밖이다. epic root 에도 `CIC-0001 local gates` 를 필수 체크로 거는 일은 사람 몫이다(INDEX N절 상류 확인 요청 11).
- 7절 P2 단락이 Q-open-to-unlock-32 답으로 바뀌었다(1절). P2 는 CI 가 돌지 않고 운영자가 P2 에서 CIC-0001 다섯 명령을 로컬 게이트로 돈다. 그 실행은 TASK-7 V6(P2' 시험)과 TASK-8 체크리스트 (2) 가 맡고 CI·`ultra.config.json` 에 바꿀 것은 없다.

## N. Notes

- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: ADR-0003 새 판(sha256 `2c8ebb6c…`)은 1절 제약 두 줄, 2절 약관 배포 가지(별도 파일 둘, `KR.ko.json` 제외, jq 단계 없음, 확인 (3)·H 확인)와 약관 페이지 부연, 4절 J, 6절을 바꾸고 7절은 고치지 않았다(ADR-0003 N절 "7절은 인프라 트랙 몫이라 고치지 않았다"). P2 단락의 "운영자가 P2 에서 CIC-0001 의 다섯 명령을 같은 순서로 로컬 게이트로 돌린다" 는 그대로다. 1절 원문과 3절 판단은 그대로이고 TASK-0c 는 done 그대로다.
- 2026-10-22 재계획: ADR-0003 새 판(sha256 `2091b941…`, Q-open-to-unlock-33 답)은 2절 약관 페이지 부연과 6절 주석만 바꾸고 7절은 고치지 않았다(ADR-0003 N절 "7절은 인프라 트랙 몫이라 고치지 않았다"). 1절 원문과 3절 판단은 그대로이고 TASK-0c 는 done 그대로다.
- 2026-10-21 재계획: ADR-0003 새 판(sha256 `b7d2ef70…`)의 7절 머리 단락(epic root 로 가는 task PR, 두 대상 가지 필수)과 P2 단락(경로 가져오기, P2 로컬 게이트)을 1절에 옮기고 3절을 더했다. CIC-0001·0002 의 job·명령·필수 여부는 바뀌지 않아 TASK-0c 는 done 그대로다.
- GitHub 저장소 설정의 필수 체크 이름(branch protection)은 저장소 파일 밖이다. job 이름이 `test`·`typecheck`·`lint` 에서 `CIC-0001 local gates` 로 바뀌면 사람이 필수 체크 목록을 고쳐야 한다.
- 2026-10-13 S4a 재기동 반복 2: ADR-0003 새 판(sha256 `4ff1e5f8…`, Q-open-to-unlock-30 답 반영)의 7절에 약관 배포 가지 P2 줄이 더해져 1절에 옮겼다. 필수 체크·job·명령은 그대로라 CI·`ultra.config.json` 에 바꿀 것이 없고 TASK-0c 는 done 그대로다. P2 의 로컬 게이트 실행은 TASK-7 V6 과 TASK-8 체크리스트 (2) 가 맡는다.
- 2026-10-13 재계획: S4a 입력 사본의 ADR-0003 새 판(sha256 `225fdaea5312b9fa7d75ef3fbd974af470c321edf4aa684fdc2ab7569bbe5bb6`)에서 7절을 다시 대조했다. 1절 원문과 글자가 같아 고치지 않았다. 2절은 2026-10-12 main 의 기록이고 그 뒤 첫 판 TASK-0c PR 이 머지돼 CI 는 `cic-0001-local-gates`·`cic-0002-acceptance` 두 job 이다.
- 2026-10-12 재계획: ADR-0003 7절이 로컬 게이트와의 차이를 "없다" 로 고쳤고 N절의 로컬 게이트 맞춤 줄을 걷었다. Source `ultra.config.json` 이 이미 그 꼴이라 TASK-0c 는 `ultra.config.json` 을 고치지 않고 같음만 확인한다.

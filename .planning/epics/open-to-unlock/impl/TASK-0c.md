<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-11
last-reviewed: 2026-10-11
status: active
epic-key: open-to-unlock
task-id: TASK-0c
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0c.md
  - .planning/epics/open-to-unlock/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트도 인수 테스트를 뺀다

## 판정 요약

- 만드는 것: UI·디자인 task 가 아니라 CI 설정 변경이다. `.github/workflows/ci.yml` 의 matrix job `check`(test·typecheck·lint)를 없애고 job 둘로 바꾼다. `cic-0001-local-gates`(이름 `CIC-0001 local gates`)는 ADR-0003 7절의 다섯 명령을 차례로 돈다. `cic-0002-acceptance`(이름 `CIC-0002 acceptance`)는 설치와 인수 테스트 실행 두 줄을 돈다. 무인 게이트 설정 `ultra.config.json` 의 테스트 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 로 맞춘다.
- 지금 판정할 것:
  1. `ultra.config.json` 은 이 저장소에서 git 이 추적하지 않는 파일이다. task 2절과 V2 는 이 PR 이 파일을 바꾼다고 전제한다. 그런데 메인 체크아웃 `.git/info/exclude` 14행에 `/ultra.config.json` 이 있다. origin/main 과 로컬 main 모두 이 파일의 커밋 이력이 0건이다. cut base 가 `origin/main` 인 이 worktree 에도 파일이 없다. 그래서 이 파일의 한 줄 수정은 PR diff 에 실리지 않는다. 계획은 batch 2 에서 메인 체크아웃 `/Users/green5940/Source/crossfate/ultra.config.json` 의 한 줄을 절대경로 Edit 로 직접 바꾸는 것이다. 게이트 래퍼 `gate_verify.sh` 38~49행은 worktree 에 파일이 없으면 메인 루트 파일을 읽는다. V2 의 두 목록은 PR 본문에 나란히 싣는다. worktree 안에 새 `ultra.config.json` 을 만들지 않는다. git 제외 파일이라 PR 에 안 실리고 래퍼가 그 사본을 먼저 읽어 메인 파일과 갈라진다. 워커의 쓰기가 worktree 밖 경로에서 막히면 batch 2 를 사람 몫으로 넘기고 PR 본문에 바꿀 한 줄을 적는다. task 원문의 "PR 로 반영"과 다른 결정이라 여기에 올린다.
  2. `cic-0001-local-gates` 의 `timeout-minutes` 를 20 으로 둔다. task 와 ADR 에 값이 없다. 지금 10분은 test·typecheck·lint 가 병렬 job 으로 나눠 쓰던 값이다. 새 job 은 설치부터 `next build` 까지 직렬로 돈다. `cic-0002-acceptance` 는 10 을 유지한다. 근거 측정이 없는 기본값이라 첫 PR checks 의 소요 시간을 보고 사람이 조인다.
- 남은 위험:
  - `next build` 가 원격 GitHub Actions runner 에서 시크릿 없이 green 인지는 로컬에서 재현하지 못한다. 읽은 범위에서는 막는 요인이 없다(5절 첫 리스크). 이 PR 의 checks 결과로 확인한다.
  - GitHub 필수 체크 목록 교체는 저장소 파일 밖이라 사람이 한다. 교체 전에 머지하면 옛 필수 체크(`test`·`typecheck`·`lint`)가 보고되지 않는다. 이 PR 을 포함한 PR 들이 대기에 걸릴 수 있다.
  - `CIC-0002 acceptance` 는 인수 테스트 파일이 없는 동안 PR 과 main 푸시 모두에서 red 로 남는다. 의도된 동작이다.
  - 이 PR 이 머지되면 `AGENTS.md` 「검증」 절의 CI 줄과 `docs/architecture.md` 248행이 어긋난다. 두 문서는 `test`·`typecheck`·`lint` 세 줄을 돌린다고 적고 `next build` 는 돌리지 않는다고 적었다. 인프라 쓰기 범위 밖이라 이 계획에 넣지 않았다. 사람 몫 후속이다.
  - `verify_gate_mapping.py` 는 실제 task 파일에서 `skipped` 로 끝난다. task V 줄이 `V1 [static]:` 꼴인데 스크립트의 V 정규식은 번호 바로 뒤에 `:` 를 기대한다. 이 worktree 에는 task 파일도 없다. 판정을 안 한 것이라 통과로 세지 않는다. 4절 표는 V 줄을 `V1:` 꼴로 바꾼 임시 사본으로 돌려 `GATE_MAPPING=green tasks=1 fail=0 warn=0` 을 받았고 V1~V5 다섯 배정과 task 문구를 손으로도 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `ultra.config.json` 이 git 추적 밖이라 한 줄 수정이 PR 에 안 실린다. 워커가 worktree 밖 메인 체크아웃 파일을 쓸 수 있는지 | 오케스트레이터 · 사람 | 워커가 `/Users/green5940/Source/crossfate/ultra.config.json` 의 `"corepack pnpm test",` 줄을 `"corepack pnpm test --exclude '**/acceptance/**'",` 로 Edit 한다. 막히면 사람이 이 한 줄을 바꾸고 PR 본문의 V2 목록과 맞춘다 |
| GitHub 저장소 필수 체크 목록 교체 | 사람 | 이 PR 머지와 같은 때에 필수 체크를 `test`·`typecheck`·`lint` 에서 `CIC-0001 local gates` 하나로 바꾸고 `CIC-0002 acceptance` 는 넣지 않는다. PR 본문에 이 안내를 싣는다 |

## 1. 가정·전제

- A1: `ultra.config.json` 은 이 프로젝트에서 로컬 전용 파일이다. 근거는 셋이다. 메인 체크아웃 `.git/info/exclude` 14행의 `/ultra.config.json`. `git log origin/main -- ultra.config.json` 과 `git log main -- ultra.config.json` 출력 0건. 이 worktree 에 파일이 없다는 점. 래퍼 `~/.ai-config/scripts/ultra/gate_verify.sh` 38~40행 주석도 같은 사실을 적는다("ultra.config.json 을 추적하지 않는 대상은 설정이 메인 체크아웃에만 있다"). 그래서 task 의 `ultra.config.json` 변경은 메인 체크아웃 파일에 한다.
- A2: job 둘은 `ci.yml` 한 파일에 둔다(ADR-0003 7절 첫 문장). 준비 단계(checkout `persist-credentials: false` → setup-node `node-version-file: .nvmrc` 와 `package-manager-cache: false` → `corepack enable`)와 `env: COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"` 는 job 마다 한 번씩 그대로 복제한다. YAML 앵커와 composite action 은 쓰지 않는다. 파일을 하나로 두라는 ADR 문구를 지키려는 것이고 앵커 지원 여부도 로컬에서 확인할 수 없다.
- A3: 명령 단계는 `- run: <명령>` 한 줄씩이다. `name:` 을 따로 붙이지 않아 GitHub 로그의 단계 이름이 명령 글자 그대로 나온다. ADR-0003 7절 명령 글자(`--prefer-offline`·`--exclude '**/acceptance/**'`·`--filter @crossfate/web lint`)를 한 글자도 바꾸지 않는다. 따옴표는 YAML 평문 스칼라 안에 그대로 둔다. `: ` 나 ` #` 가 없어 평문으로 유효하다.
- A4: 트리거(main `push` 와 필터 없는 `pull_request`)와 맨 위 `permissions: contents: read`와 `concurrency`(group·cancel-in-progress 식과 주석)는 한 글자도 바꾸지 않는다. job 안에 `permissions:` 를 더하지 않는다. V5 가 `permissions:` 줄을 센다. `strategy`·`matrix`·`fail-fast` 는 matrix job 과 함께 사라진다. 시크릿 참조는 어디에도 두지 않는다.
- A5: 이 task 는 새 파일을 만들지 않는다. 뿌리 `package.json` 의 `test`(`vitest run`)는 ADR-0003 7절 정의와 이미 같다. `vitest.config.ts` 는 alias 만 두고 `exclude` 키가 없다. 둘 다 건드리지 않는다. CLI `--exclude` 가 vitest 기본 제외에 더해진다는 ADR 설명은 V4 에서 실제 실행으로 다시 본다.
- A6: 게이트와 테스트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 으로만 돈다. 래퍼가 못 담는 V4 의 두 명령만 감싸지 않은 맨 명령으로 따로 돈다. 파이프·리다이렉트·서브셸을 쓰지 않는다. 설치(`node_modules`)는 래퍼의 첫 게이트가 한다. V4 는 래퍼를 한 번 돈 뒤에 실행한다.
- 컨테이너 대안: 새 화면이나 뷰가 없는 task 라 해당 없음.

결함 수정 task 가 아니므로 근본 원인 표는 두지 않는다.

## 2. 영향 파일

`.github/workflows/ci.yml` 은 Read 로 실재를 확인했다. `ultra.config.json` 은 qmd 와 Read 로 메인 체크아웃에 있는 것을 확인했다. 이 worktree 에는 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | matrix job `check` 삭제. job `cic-0001-local-gates` 와 `cic-0002-acceptance` 신설. 준비 단계·트리거·permissions·concurrency 는 보존 | read |
| `/Users/green5940/Source/crossfate/ultra.config.json` (메인 체크아웃 · git 제외 · worktree 에 없음) | 수정 (PR 밖 · 커밋 없음) | `gates` 둘째 줄 `corepack pnpm test` 를 `corepack pnpm test --exclude '**/acceptance/**'` 로 | qmd · read |

**손대지 말 것**:

- `ultra.config.json` 의 다른 `gates` 줄과 순서. `allowlist`(`Bash(corepack pnpm test:*)` 가 새 게이트 명령도 덮는다)와 `_note` 와 나머지 키. 한 줄만 바꾼다.
- 뿌리 `package.json`(`test` 는 `vitest run` · `build` 는 `pnpm --filter @crossfate/web build`)과 `vitest.config.ts` 와 `apps/web/package.json` 과 `apps/web/next.config.ts` 와 `.nvmrc`. 모두 읽기만 했다.
- `AGENTS.md` 「검증」 절과 `docs/architecture.md` 248행. 어긋나는 문구는 사람 몫 후속이다. 인프라 쓰기 범위 밖이다.
- `.github/` 아래에는 `ci.yml` 말고 다른 파일이 없다(Glob 확인). 새 workflow 파일을 만들지 않는다.
- 배포(CD) job. 운영 저장소 자격. 인수 테스트 파일(`test/acceptance/**`·`integration_test/acceptance/**`).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나눈다 | `.github/workflows/ci.yml` (1개 · 약 85줄) | Grep 도구로 `.github/workflows/ci.yml` 한 파일을 본다(V1·V3·V5). 새 테스트 파일 없음(결함 종류 다섯 해당 없음). 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 은 YAML 만 바꾼 이 batch 와 batch 2 뒤의 결과가 같다. 워커 절차가 batch 마다 게이트를 요구하면 여기서도 돈다 |
| 2 | 로컬 게이트의 테스트 명령을 CIC-0001 과 같게 맞춘다 (커밋 없음) | `/Users/green5940/Source/crossfate/ultra.config.json` (1개 · 1줄 · 메인 체크아웃 · git 제외) | Read 로 `gates` 다섯 줄을 batch 1 의 `run:` 다섯 줄과 대조한다(V2). 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` green 이 바뀐 설정으로 돈다. 이어서 감싸지 않은 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 와 `corepack pnpm test --reporter=verbose` 를 돈다(V4) |

batch 2 는 git 이 파일을 추적하지 않아 커밋이 생기지 않는다. 워커의 편집 경계에 위 절대경로를 포함 파일로 연다. worktree 밖 쓰기가 막히면 편집하지 않고 멈춘 뒤 사람 몫으로 넘긴다. 막힌 경로를 우회하지 않는다.

batch 1 의 `ci.yml` 목표 내용(전체 교체). 주석 문장은 다듬어도 되지만 명령 글자와 키와 들여쓰기는 같아야 한다.

```yaml
name: CI

on:
  push:
    branches: [main]
  # pull_request 에는 브랜치 필터를 두지 않는다. main 이 아닌 브랜치를 base 로 올린 PR 에서도 돈다.
  pull_request:

# 저장소를 읽기만 한다. 비밀값은 쓰지 않는다.
permissions:
  contents: read

# 같은 PR 에 새로 푸시하면 옛 실행을 취소한다.
# main 푸시는 커밋마다 그룹을 따로 둔다. 같은 그룹의 대기 실행은 새 실행이 오면 취소되므로 그룹을 나눠야 모든 커밋의 검사 기록이 남는다.
concurrency:
  group: ${{ github.workflow }}-${{ github.event_name == 'pull_request' && github.ref || github.sha }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  # 머지를 막는 필수 체크는 이 job 하나다(ADR-0003 7절 CIC-0001).
  # 명령은 ultra.config.json 의 gates 와 줄마다 같게 둔다. 앞 단계가 실패하면 뒤 단계는 돌지 않는다.
  cic-0001-local-gates:
    name: CIC-0001 local gates
    runs-on: ubuntu-latest
    # 설치부터 빌드까지 직렬로 돈다. 병렬 job 이던 때의 10분보다 길게 잡는다.
    timeout-minutes: 20
    env:
      COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"
    steps:
      - uses: actions/checkout@v5
        with:
          # 푸시할 일이 없으니 토큰을 .git/config 에 남기지 않는다.
          persist-credentials: false
      - uses: actions/setup-node@v5
        with:
          # Node 버전은 .nvmrc 한 곳에서만 고친다.
          node-version-file: .nvmrc
          # v5 의 패키지 매니저 자동 캐시를 끈다. v4 로 내리면 이 줄은 지운다.
          package-manager-cache: false
      # setup-node 가 설치한 Node 의 corepack 으로 pnpm 을 켠다.
      - run: corepack enable
      - run: corepack pnpm install --frozen-lockfile --prefer-offline
      - run: corepack pnpm test --exclude '**/acceptance/**'
      - run: corepack pnpm typecheck
      - run: corepack pnpm --filter @crossfate/web lint
      - run: corepack pnpm build

  # 인수 테스트 상태를 따로 보는 비필수 job 이다(ADR-0003 7절 CIC-0002). job id 와 이름에 acceptance 가 들어 필수 체크 판정에서 빠진다.
  # 인수 테스트 파일이 아직 없는 동안에는 vitest 가 종료 코드 1 로 끝나 red 인 것이 정상이다.
  cic-0002-acceptance:
    name: CIC-0002 acceptance
    runs-on: ubuntu-latest
    timeout-minutes: 10
    env:
      COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"
    steps:
      - uses: actions/checkout@v5
        with:
          # 푸시할 일이 없으니 토큰을 .git/config 에 남기지 않는다.
          persist-credentials: false
      - uses: actions/setup-node@v5
        with:
          # Node 버전은 .nvmrc 한 곳에서만 고친다.
          node-version-file: .nvmrc
          # v5 의 패키지 매니저 자동 캐시를 끈다. v4 로 내리면 이 줄은 지운다.
          package-manager-cache: false
      # setup-node 가 설치한 Node 의 corepack 으로 pnpm 을 켠다.
      - run: corepack enable
      - run: corepack pnpm install --frozen-lockfile --prefer-offline
      - run: corepack pnpm test test/acceptance integration_test/acceptance
```

batch 2 의 정확한 편집은 이렇다. `/Users/green5940/Source/crossfate/ultra.config.json` 에서 `    "corepack pnpm test",` 한 줄을 `    "corepack pnpm test --exclude '**/acceptance/**'",` 로 바꾼다. 앞의 줄은 파일 안에서 유일하다. `Bash(corepack pnpm test:*)` 는 `test:` 라 겹치지 않는다. 작은따옴표는 JSON 문자열 안에서 이스케이프가 필요 없다. 래퍼가 게이트 줄을 `eval` 로 돌리므로 따옴표가 `**` 의 glob 확장을 막는다.

## 4. 검증 매핑

게이트는 모두 `static` 이다. CI 설정과 설정 파일 문자열을 대조하는 검사다. 설정이 실제 명령으로 도는지는 래퍼 green 과 PR checks 가 본다. 재귀 `rg` 는 hook 이 막으므로 Grep 도구로 단일 파일을 본다. V 문구의 `rg -n ...` 는 Grep 도구의 같은 패턴으로 읽는다. 마지막 열은 task V 문구를 그대로 옮겼다. 표 칸 구분 때문에 V5 정규식의 파이프만 `\|` 로 이스케이프했다. V1 과 V4 행은 task 원문의 쉼표를 그대로 두려고 문체 면제 표시를 달았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | Grep 도구로 `.github/workflows/ci.yml` 한 파일에서 `cic-0001-local-gates:` 와 `name: CIC-0001 local gates` 와 `- run: corepack` 줄을 `-n` 으로 찍는다. 줄 번호 순서가 enable < install < test < typecheck < lint < build 인지 본다. 명령 글자가 ADR-0003 7절(context 사본 1절 CIC-0001 명령 1~5)과 같은지 대조한다. job 이 green 인지는 PR 이 열린 뒤 `gh pr checks` 에서 `CIC-0001 local gates` 가 pass 인지로 본다. 원격 runner 라 로컬에서 재현하지 못한다. 로컬 대용은 같은 다섯 명령을 도는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 의 `GATE_VERIFY_RESULT=green` 이다 | `.github/workflows/ci.yml` 의 job `cic-0001-local-gates` 의 이름이 `CIC-0001 local gates` 이고, 준비 단계 뒤 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 글자 그대로 담는다(ADR-0003 7절 CIC-0001 명령). 이 job 은 이 PR 에서 green 이다. | <!-- style-exempt: task V1 원문 인용 -->
| V2 | 2 | static | Read 도구로 `/Users/green5940/Source/crossfate/ultra.config.json` 의 `gates` 다섯 줄을 열어 batch 1 `ci.yml` 의 CIC-0001 `run:` 다섯 줄(`corepack enable` 제외)과 줄마다 문자열을 비교한다. 두 목록을 PR 본문에 나란히 싣는다. 이 파일은 git 이 추적하지 않아 PR diff 에 없으므로 본문 목록이 유일한 기록이다 | `ultra.config.json` 의 `gates` 가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 이고 V1 의 CIC-0001 명령 목록과 줄마다 글자 그대로 같다(두 목록을 PR 본문에 나란히 싣는다). |
| V3 | 1 | static | Grep 도구로 `.github/workflows/ci.yml` 한 파일에서 `cic-0002-acceptance:` 와 `name: CIC-0002 acceptance` 와 그 job 의 `- run:` 두 줄(설치와 `corepack pnpm test test/acceptance integration_test/acceptance`)을 대조한다. job id 와 이름에 `acceptance` 가 든 것도 본다. 지금은 인수 테스트 파일이 없어(Glob `**/*acceptance*` 0건) 이 job 은 종료 코드 1 로 끝나는 것이 정상이다. 감싸지 않은 `corepack pnpm test test/acceptance integration_test/acceptance` 를 로컬에서 한 번 돌려 종료 코드 1 과 vitest 의 "No test files found" 를 확인한다. PR checks 에서 `CIC-0002 acceptance` 가 fail 인 것도 확인한다. 이 red 는 통과 조건이지 고칠 대상이 아니다. PR 본문에 "인수 테스트 파일이 없는 이 시점에는 red 가 정상" 이라고 적는다 | job `cic-0002-acceptance` 의 이름이 `CIC-0002 acceptance` 이고 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test test/acceptance integration_test/acceptance` 두 줄이다. job id 와 이름에 `acceptance` 가 들어 필수 체크 판정에서 빠진다. 이 PR 시점에는 인수 테스트 파일이 없어 이 job 이 종료 코드 1 로 red 인 것이 정상이며 그 사실을 PR 본문에 적는다. |
| V4 | 2 | static | 래퍼 실행으로 설치를 끝낸 뒤 감싸지 않은 맨 명령 둘을 차례로 돈다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 와 `corepack pnpm test --reporter=verbose` 다. 첫 출력의 파일 목록에 `acceptance` 가 든 경로가 0개인지 본다. 두 출력의 `Test Files`·`Tests` 요약 줄이 같은지 대조하고 요약 두 줄을 PR 본문에 싣는다. 출력이 길어 하네스가 결과를 파일로 저장하면 그 파일 하나를 Grep 도구로 `acceptance` 검색한다. 보조 근거로 지금 저장소에 경로에 `acceptance` 가 든 파일이 없다(Glob 0건)는 사실도 적는다. `--exclude` 가 기본 제외(`node_modules`)를 대체하지 않고 더해지는지는 두 출력의 통과 수가 같다는 사실로 갈음한다 | 로컬에서 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고, 같은 명령에서 `--exclude` 를 뺐을 때와 비인수 테스트 통과 수가 같다(두 요약 줄을 PR 본문에 싣는다). | <!-- style-exempt: task V4 원문 인용 -->
| V5 | 1 | static | Grep 도구로 단일 파일 `.github/workflows/ci.yml` 에서 패턴 `secrets\.\|permissions:` 를 `-n` 과 `-A 2` 로 찍는다. `secrets.` 줄이 0건이고 `permissions:` 가 한 번(맨 위)이며 바로 아래가 `contents: read` 한 줄뿐인지 본다. 재귀 `rg` 는 hook 이 막아 쓰지 않는다 | `rg -n "secrets\.\|permissions:" .github/workflows/ci.yml` 출력에 `secrets.` 이 없고 `permissions:` 아래가 `contents: read` 하나다. |

## 5. 리스크·트레이드오프

- 리스크: 시크릿 없는 원격 runner 에서 `corepack pnpm build` 가 green 인지 로컬에서 확인할 수 없다. 읽은 범위에서 막는 요인은 없다.
  - 뿌리 `build` 는 `pnpm --filter @crossfate/web build` 이고 그 안은 `next build` 하나다(`package.json`·`apps/web/package.json`). `corepack enable` 뒤라 중첩된 `pnpm` 호출도 corepack shim 으로 풀린다.
  - 빌드가 읽는 환경값은 `NEXT_PUBLIC_SITE_URL` 과 `NEXT_PUBLIC_CF_BEACON_TOKEN` 이다. 앞의 것은 `apps/web/app/[locale]/layout.tsx` 에서 `?? "http://localhost:3000"` 기본값이 있다. 저장소에 올라간 `apps/web/.env.production` 이 두 값을 공개 값으로 준다. `PAYMENT_MODE` 는 런타임 바인딩에서만 읽는다(`apps/web/lib/payment/config.ts` 주석). 비밀을 요구하는 빌드 단계는 찾지 못했다.
  - 글꼴은 `next/font` 가 아니라 `layout.tsx` 의 `<link href="https://fonts.googleapis.com/...">` 라 빌드 중 글꼴 내려받기가 없다. `generateStaticParams` 는 네 페이지(`layout`·`compare/[slug]`·`type/[slug]`·`system/[slug]`) 모두 코드 안 목록(메시지·유형 이름·체계 slug)에서 나온다. type 페이지가 쓰는 `hasTypeArt` 는 동기 함수다(`apps/web/lib/typeArt.ts` 30행). 같은 파일의 자기 주소 fetch(57행)는 비동기 코드라 이 페이지 경로가 아닌 것으로 읽었다. 파일 저장소(`lib/db/file.ts`)나 D1 을 prerender 가 읽는지는 이 네 페이지 밖은 열어 보지 않았다.
  - 이 worktree 는 `node_modules` 와 `.data` 가 없는 깨끗한 체크아웃이다. 래퍼가 돌리는 `corepack pnpm build` 가 CI 와 가장 가까운 로컬 대용이다. runner 의 메모리와 네트워크는 다르므로 최종 확인은 PR checks 의 `CIC-0001 local gates` 다. 로컬 대용 green 과 원격 pass 를 따로 적는다.
- 리스크: 단계가 직렬이라 첫 실패에서 멈춘다. 기존 matrix(`fail-fast: false`)는 test·typecheck·lint 세 결과를 모두 보여 줬다. 새 job 은 먼저 실패한 단계까지만 보인다. ADR-0003 7절이 "이 순서로 한 job 에서 하나라도 실패하면 job 실패"로 정한 동작이라 그대로 따른다.
- 리스크: `timeout-minutes: 20` 은 근거가 되는 측정이 없다. 대응은 첫 PR 의 `CIC-0001 local gates` 소요 시간을 보고 사람이 조이는 것이다. 한 줄만 고치면 된다.
- 리스크: `CIC-0002 acceptance` 는 인수 테스트 파일이 생기기 전까지 main 푸시에서도 red 다. `continue-on-error` 로 가리지 않는다. 가리면 TASK-0b 이후 상태를 못 본다. 필수 체크에 넣지 않으므로 머지를 막지 않는다. 대응은 PR 본문에 정상이라고 적는 것이다.
- 리스크: YAML 문법을 로컬 파서로 돌릴 수단이 허용 명령에 없다. 대응은 들여쓰기와 키를 위 목표 내용과 눈으로 대조하는 것이다. 문법이 틀리면 PR 에서 workflow 파일 오류로 바로 드러난다. `gh pr checks` 에 두 job 이름이 모두 나와야 한다.
- 리스크: 필수 체크 이름 교체 타이밍. 대응은 판정 요약 미결 사안 2행과 PR 본문 안내다. 사람이 머지와 필수 체크 변경을 같은 때에 한다.
- 리스크: V4 의 `--reporter=verbose` 출력은 테스트 수만큼 길다. 도구 결과가 잘려 파일 목록이나 요약 줄이 안 보이면 같은 명령을 기본 reporter 로 다시 돌린다. 마지막 `Test Files`·`Tests` 줄만 확인하고 그렇게 바꾼 사실을 PR 본문에 적는다.
- 리스크: `verify_gate_mapping.py` 의 V 정규식(`V(\d+)` 바로 뒤 `[:.)]`)이 task 의 `V1 [static]:` 꼴을 읽지 못한다. 대응은 결과가 `skipped` 면 판정이 아니라 판정 안 함으로 세는 것이다. 이 문서의 매핑 표는 V1~V5 다섯을 모두 `static` 으로 배정했고 task V 문구와 손으로 대조했다. V 줄을 `V1:` 꼴로 바꾼 임시 사본으로는 `GATE_MAPPING=green tasks=1 fail=0 warn=0 skipped_format=0` 이 나왔다.
- 공용 심볼 fan-in: graphify skip 사유는 코드 심볼 변경이 없다는 것이다. 워크플로 YAML 과 git 제외 JSON 설정뿐이다. graphify MCP 는 worktree 에서 hook 이 막는다.
- 후보 단일성: 영향 파일 후보가 둘 이상 갈린 적이 없다. 변경 대상은 task 가 이름으로 정한 두 파일이다. `ultra.config.json` 의 위치만 갈렸다(worktree 사본 없음 대 메인 체크아웃). A1 의 근거(`.git/info/exclude`·이력 0건·래퍼 주석)로 메인 체크아웃 한 곳으로 좁혔다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static, Grep 도구로 `.github/workflows/ci.yml` 한 파일 대조. job id 22행, 이름 23행, `- run: corepack` 41~46행이 enable < install < test < typecheck < lint < build 순서. 다섯 명령 글자는 ADR-0003 7절 사본(context/TASK-0c.md CIC-0001 명령 1~5)과 같다. 단 "이 job 은 이 PR 에서 green" 은 로컬에서 못 재므로 PR checks 와 batch 2 의 게이트 래퍼 결과를 기다린다.<br>V3 충족 · static, Grep. job id 50행, 이름 51행, 실행 단계 69행 install 과 70행 `corepack pnpm test test/acceptance integration_test/acceptance` 두 줄. 감싸지 않은 vitest 로컬 실행(종료 코드 1 확인)은 brief 가 테스트 러너 직접 실행을 막아 돌리지 않았다. 인수 테스트 파일이 없는 이 시점의 red 가 정상이라는 PR 본문 문구는 오케스트레이터 몫이다.<br>V5 충족 · static, Grep. `secrets.` 0건. `permissions:` 는 10행 한 번뿐이고 바로 아래 11행이 `contents: read` 하나다. | skip: 코드 심볼 변경 없음(워크플로 YAML만 수정). 이 worktree 는 graphify MCP 를 hook 이 막는다 | 해당 없음(설정 파일 문자열 대조, 테스트 코드 없음) | - 테스트: 미작성 — 워크플로 YAML 한 파일만 바꿨고 경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정을 새로 쓰거나 고친 코드가 없다. V1·V3·V5 는 Grep 문자열 대조(static)가 맡는다<br>- 테스트 이름: 제목 0개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개, 삭제·합침·나눔 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · static, 메인 체크아웃 `/Users/green5940/Source/crossfate/ultra.config.json` 의 `gates` 둘째 줄을 `corepack pnpm test --exclude '**/acceptance/**'` 로 바꿨다(메인 세션이 직접 Edit, git 제외 파일이라 커밋 없음). Read 로 본 `gates` 다섯 줄이 `ci.yml` CIC-0001 의 `run:` 다섯 줄(`corepack enable` 제외)과 줄마다 같다. 게이트 래퍼 출력의 `--- gate:` 다섯 줄도 같은 글자다.<br>V4 충족 · static, `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 출력에서 `acceptance` 가 든 줄은 명령 줄 하나뿐이고 실행 파일 경로에는 0개다. 요약은 `Test Files  58 passed (58)` · `Tests  741 passed (741)`. `--exclude` 를 뺀 `corepack pnpm test --reporter=verbose` 도 `Test Files  58 passed (58)` · `Tests  741 passed (741)` 로 같다.<br>V3 로컬 확인 · `corepack pnpm test test/acceptance integration_test/acceptance` 가 `No test files found, exiting with code 1` 로 종료 코드 1. 인수 테스트 파일이 없는 지금은 정상이다.<br>V1 로컬 대용 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 이 바뀐 설정으로 `GATE_VERIFY_RESULT=green checks=5 sha=7e8a3a9`. 원격 runner 의 `CIC-0001 local gates` 결과는 PR checks 에서 본다. | skip: 코드 심볼 변경 없음(git 제외 JSON 설정 한 줄) | 해당 없음(설정 문자열 대조와 명령 실행 결과 비교, 테스트 코드 없음) | - 테스트: 미작성 — 설정 한 줄만 바꿨고 판정 코드를 새로 쓰거나 고치지 않았다. V2·V4 는 설정 대조와 두 실행 요약 비교가 맡는다<br>- 테스트 이름: 제목 0개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개, 삭제·합침·나눔 없음<br>- 주석 문체: 이 batch 는 주석을 쓰지 않았다 |

## N. Notes

- 커밋과 PR 본문에 `Refs: TASK-open-to-unlock-0c` 줄을 commit·pr 스킬 규칙대로 둔다(인프라 역할 규칙).
- PR 본문에 반드시 싣는 것은 다섯이다. (1) V2 의 `ultra.config.json` `gates` 다섯 줄과 `ci.yml` CIC-0001 다섯 줄을 나란히 둔 목록. (2) `ultra.config.json` 이 git 추적 밖이라 이 PR diff 에 없고 메인 체크아웃 파일을 바꿨다는 사실(막혔다면 바꿀 한 줄). (3) V3 의 "인수 테스트 파일이 없는 이 시점에는 `CIC-0002 acceptance` red 가 정상". (4) V4 의 요약 두 줄. (5) 필수 체크를 `CIC-0001 local gates` 하나로 바꾸고 `CIC-0002 acceptance` 는 넣지 않는다는 사람 몫 안내와 머지와 같은 때에 하라는 주의. 판정 요약 미결 사안이 1 이상이라 무인 PR 은 draft 로 보낸다(`skills/impl-plan/SKILL.md` 0번 항목).
- 머지 뒤 사람 몫 후속(이 task 의 쓰기 범위 밖): `AGENTS.md` 「검증」 절의 CI 줄을 job 구성(`CIC-0001 local gates` · `CIC-0002 acceptance`)과 build 포함으로 고친다. `docs/architecture.md` 248행도 같은 방향으로 고친다. `AGENTS.md` 「검증」 절은 `corepack pnpm test` 를 "설정 파일 없이" 돈다고 적었지만 `vitest.config.ts` 가 있다. alias 한 줄 설정이라 명령 동작에는 영향이 없다.
- 이 계획의 입력은 메인 체크아웃 절대경로의 brief·task·context 사본 세 개와 이 worktree 의 대상 파일이다. worktree 에는 `.planning/epics/open-to-unlock/` 이 없다. `verify_gate_mapping.py` 는 임시 사본으로 돌렸다.
- 착수 지점: b5d7302

<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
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

# Impl: TASK-0c CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트와 명령이 같은지 확인한다

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 한 파일을 고친다. matrix job `check`(test·typecheck·lint 세 줄)를 없애고 필수 job `cic-0001-local-gates`(이름 `CIC-0001 local gates`)와 비필수 job `cic-0002-acceptance`(이름 `CIC-0002 acceptance`)로 나눈다. 앞 job 은 설치·테스트(인수 테스트 제외)·타입 검사·린트·빌드를 한 job 에서 차례로 돌린다. 한도는 15분이다. 뒤 job 은 설치 뒤 `corepack pnpm test test/acceptance integration_test/acceptance` 만 돌린다. 한도는 10분이다. 두 job 은 서로 기다리지 않으며 `continue-on-error` 도 쓰지 않는다. `ultra.config.json` 은 고치지 않는다. `gates` 다섯 줄이 CIC-0001 명령과 같은지만 대조한다.
- 지금 판정할 것:
  - 측정 기준 치환(task V 원문과 글자가 다른 곳이며 V 의도는 그대로다): task 4절 V2·V5 의 `git diff --name-only main` 을 `git diff --name-only epic/open-to-unlock...HEAD` 로 잰다. 이 worktree 에는 로컬 `main` 브랜치가 없어 원문 명령이 `unknown revision` 으로 실패한다(계획 때 확인). `origin/main` 과 에픽 루트도 갈라져 있어 `origin/main` 기준으로 재면 이 task 와 무관한 `.planning` 파일이 섞인다. 둘 다 "이 PR 이 갈라진 기준 대비 소유 범위 밖 변경 0" 을 보려는 것이라 기준만 바꾼다.
  - task 4절 V5 의 "`.github/workflows/ci.yml` 하나"는 ci.yml 과 이 task 자신의 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-0c.md`) 두 경로로 읽는다. 인프라 워커 규칙(`worker_prompt.infra.md` 쓰기 범위)은 구현 문서 한 경로를 이 task 소유로 본다. 이 문서도 같은 PR 에 실린다.
  - 타임아웃 값은 CIC-0001 15분과 CIC-0002 10분이다. 근거는 5절과 Notes 에 있다. 빌드 시간은 CI 에서 한 번도 잰 적이 없어 15분은 추정이다.
- 남은 위험:
  - V1 의 "이 PR 에서 green" 과 V3 의 "CIC-0002 가 CI 에서 red" 는 PR 을 올린 뒤에만 볼 수 있다. PR 전에는 로컬 게이트 래퍼 green(같은 다섯 명령)과 V3 사전 확인(종료 코드 1)으로 대신한다. CI 결과는 PR 뒤 `gh pr checks` 로 PR 본문에 적는다.
  - `corepack pnpm build` 가 CI 에서 처음 돈다. 로컬 green 이어도 linux 러너에서 다를 수 있다.
  - 머지하는 사람이 필수 체크를 `test`·`typecheck`·`lint` 에서 `CIC-0001 local gates` 로 바꿔야 한다(`CIC-0002 acceptance` 는 넣지 않는다). 이 저장소에 보호 규칙이 걸려 있는지는 확인하지 못했다(미확인).
  - 이 변경으로 `AGENTS.md` 「검증」 절 마지막 `CI:` 줄과 `docs/architecture.md` 의 `CI: GitHub Actions` 줄이 낡는다("`build` 는 돌리지 않는다", "`test`·`typecheck`·`lint` 를 돌린다"). 이 task 는 ci.yml 밖 파일을 못 바꾸므로 후속 문서 갱신이 필요하다.
  - 게이트 배정 검사 `verify_gate_mapping.py open-to-unlock TASK-0c` 결과가 `GATE_MAPPING=skipped` 다. task 의 V 줄이 `V1 [static]:` 꼴인데 스크립트 정규식은 `V` 번호 바로 뒤에 `:`·`.`·`)` 가 오기를 요구해 V 를 읽지 못했다. 판정을 한 것이 아니므로 통과로 세지 않는다. 대신 손으로 확인했다: V1~V5 다섯 번호가 모두 4절 표에 행이 있고 게이트 칸은 모두 `static` 이다. task 파일은 시점 박제라 고치지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. `ultra.config.json` 은 이 저장소에서 추적되지 않는다. 이 worktree 에도 `origin/main` 에도 없다(`git show origin/main:ultra.config.json` 이 `does not exist`). 메인 체크아웃 루트(`/Users/green5940/Source/.sdlc/crossfate/ultra.config.json`)에만 있다. `gate_verify.sh` 는 세 번째 후보로 그 경로를 찾는다. 계획 때 Read 로 `gates` 다섯 줄이 ADR-0003 7절 CIC-0001 명령과 글자까지 같음을 확인했다. V2 의 대조는 이 메인 체크아웃 사본을 Read 로 읽어 한다. 추적 밖 파일이라 `git diff` 에는 처음부터 나오지 않는다.
- A2. V2·V5 의 `main` 은 "이 PR 이 갈라진 기준"이며 명령은 `git diff --name-only epic/open-to-unlock...HEAD` 다(판정 요약 참고). 세 점(`...`)이라 갈라진 뒤 이 브랜치가 더한 커밋만 본다. 커밋한 뒤에 돌려야 의미가 있다. 커밋 전 작업트리 변경은 `git status --short` 로 따로 본다.
- A3. 바꾸는 파일은 `.github/workflows/ci.yml` 하나다. 이 구현 문서의 6절은 워커가 채운다. `ultra.config.json`·`package.json`·`vitest.config.ts`·테스트 파일·`apps/**`·`packages/**`·다른 `.planning/**` 은 바꾸지 않는다(PR #37 이 이 규칙을 어겨 `scope_violation` 으로 막혔다). 스테이징은 `git add -A` 가 아니라 경로를 지정한다.
- A4. 기존 matrix job `check` 는 통째로 없앤다. `test`·`typecheck`·`lint` 세 체크 이름은 더 보고되지 않으며 CIC-0001 한 이름이 대신한다. 트리거(`push` main·`pull_request`)·최상위 `permissions` 의 `contents: read`·`concurrency` 블록은 글자 그대로 둔다. PR base 가 에픽 루트 브랜치여도 `pull_request` 에 브랜치 필터가 없어 이 PR 에서 두 job 이 돈다.
- A5. 두 job 은 준비 단계(checkout → setup-node → `corepack enable`)를 각자 되풀이한다. 러너가 따로라 공유할 수 없다. 합치려면 composite action 파일을 `.github/` 에 새로 만들어야 하는데 task 가 ci.yml 하나로 범위를 잡았다. YAML 앵커도 쓰지 않는다. `env` 의 `COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"` 도 job 안에 되풀이한다. 지금도 job 단위이며 workflow 단위로 올리면 최상위 구조가 달라진다.
- A6. 명령 한 줄이 `run:` 단계 하나다. 단계마다 `name:` 을 달아(`install`·`test`·`typecheck`·`lint`·`build`, 인수 job 은 `install`·`acceptance test`) 실패한 단계가 로그 목록에서 바로 보이게 한다. 예전 matrix 줄 이름을 그대로 이었다. 준비 단계 세 개는 지금처럼 이름 없이 둔다.
- A7. `run:` 값은 따옴표 없는 한 줄 평문 스칼라다. 평문 스칼라는 이스케이프를 해석하지 않으므로 파일에 적힌 글자가 곧 셸이 받는 글자다. `corepack pnpm test --exclude '**/acceptance/**'` 는 값 안에 ` #`·`: ` 가 없고 `*`·`'` 가 앞머리가 아니라서 평문으로 유효하다. 셸(GitHub 러너 기본 bash)이 홑따옴표를 벗기면 pnpm 에 `**/acceptance/**` 가 풀리지 않은 채 닿는다. pnpm 은 `test` 뒤 인자를 스크립트(`vitest run`) 끝에 붙인다. 로컬 게이트도 같은 문자열을 `eval` 로 돌리므로 같은 경로를 이미 탄다. `--` 는 끼우지 않는다(ADR-0003 7절: vitest 가 그 뒤 인자를 파일 거르개로 읽는다).
- A8. 컨테이너 대안을 따질 새 화면·뷰는 없다. 결함 수정 task 도 아니라 근본 원인 표는 뺀다.
- A9. Gate 1(planning 모호성)은 통과다. 영향 파일이 이름까지 정해져 있고(`.github/workflows/ci.yml`) 검증 기준 다섯 줄이 모두 확인 가능한 명령·문자열이다. `.github/` 아래 파일은 ci.yml 하나뿐임을 확인했다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | matrix job `check` 를 없애고 `cic-0001-local-gates`·`cic-0002-acceptance` 두 job 을 둔다. 준비 단계는 두 job 에 되풀이한다. 트리거·`permissions`·`concurrency` 는 그대로 둔다 | read |

qmd(codebase) 두 질의는 0건이었다(YAML 이 색인에 없음). `.github/**` Glob 으로 workflow 가 ci.yml 하나뿐임을 확인했다.

읽기만 하는 파일(실재 확인 완료이며 바꾸지 않는다): `/Users/green5940/Source/.sdlc/crossfate/ultra.config.json`(메인 체크아웃 루트이며 `gates` 대조용), `package.json`(`test` 가 `vitest run`, `build` 가 `pnpm --filter @crossfate/web build`), `vitest.config.ts`(`@` 별칭만 있고 `exclude`·`passWithNoTests` 는 없음), `.nvmrc`. 판정 도구 참고: `~/.ai-config/scripts/sdlc/ci_required.py`·`xref.py`(필수 체크 목록을 job id 와 이름에서 뽑는 규칙).

**손대지 말 것**: `ultra.config.json`(`gates`·`allowlist`. 허용 목록의 `Bash(corepack pnpm test:*)` 가 게이트 명령에 맞춰져 있다), 뿌리 `package.json` 의 `test` 스크립트, `vitest.config.ts`, 테스트 파일, `apps/**`, `packages/**`, 이 에픽이나 다른 에픽의 `.planning/**`. 기존 단위 테스트·타입 검사·린트가 필수로 도는 것과 main 푸시 때 커밋마다 검사 기록이 남는 `concurrency` 규칙을 깨지 않는다. 시크릿 참조와 job 단위 권한 블록을 새로 두지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI 를 필수 게이트 job 과 인수 테스트 job 으로 나눔 | `.github/workflows/ci.yml` | 아래 작업 순서 2~7번: Grep 대조(V1·V3·V5), 메인 체크아웃 `gates` 대조(V2), `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock` green, V3 사전 확인 맨 명령 1회, V4 맨 명령 2회 |

batch 를 하나로 두는 근거: 바꾸는 파일이 하나(약 85줄)이며 책임이 "CI 를 두 job 으로 나눔" 하나다. 둘로 쪼개면(예: CIC-0001 만 먼저) 중간 커밋에서 `check` 가 사라졌는데 인수 job 이 없거나 옛 필수 체크와 새 이름이 공존하는 어정쩡한 상태가 생긴다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않아 새 테스트 파일은 없다.

커밋 메시지(`docs/conventions.md` 6절): `chore: CI 를 필수 게이트 job 과 인수 테스트 job 으로 나눔`. 본문은 `- ` 목록이며 문장은 "~했음"·"~함"으로 끝낸다. 겪은 문제(인수 테스트가 `test` 체크를 막을 수 있음) → 바꾼 것(ci.yml 두 job) → 확인한 것(게이트 래퍼 green 5건, V4 두 요약 줄) 순서다. `Refs:` 줄과 `Co-Authored-By:` 트레일러는 워커 프롬프트와 commit 스킬 규칙대로 마지막 문단에 둔다.

### ci.yml 목표 모양

글자까지 고정하는 것은 job id·`name:`·`run:` 값·트리거·`permissions`·`concurrency` 다. 주석 문구는 한국어 관례(설정마다 이유 한 줄) 안에서 다듬어도 된다. 단 주석에 `secrets.` 와 `permissions:` 낱말을 쓰지 않는다(V5 의 Grep 이 센다).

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
  # 머지를 막는 필수 체크다(open-step-deployment ADR 7절 CIC-0001). 설치·테스트·타입 검사·린트·빌드를 이 순서로 한 job 에서 돌린다. 하나라도 실패하면 job 이 실패한다.
  # 명령은 ultra.config.json 의 gates 다섯 줄과 글자까지 같다. 로컬 게이트가 green 이면 이 job 도 green 이어야 하기 때문이다.
  # 테스트에서는 경로에 acceptance 디렉터리가 든 파일(인수 테스트)을 뺀다. 그쪽은 아래 CIC-0002 가 따로 돈다.
  # GitHub 의 필수 체크 목록은 저장소 설정이라 이 파일이 못 바꾼다. 머지하는 사람이 test·typecheck·lint 를 이 job 이름 하나로 바꾼다.
  cic-0001-local-gates:
    name: CIC-0001 local gates
    runs-on: ubuntu-latest
    # 명령 다섯 개를 한 job 에서 잇달아 돌아 예전 matrix 줄(10분)보다 오래 걸린다. 2026-10-11 main 실행은 설치 약 17초, 테스트 25초, 타입 검사 8초, 린트 10초였다.
    # 빌드는 CI 에서 처음 돌아 잰 값이 없다. 그래서 15분을 둔다.
    timeout-minutes: 15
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
      - name: install
        run: corepack pnpm install --frozen-lockfile --prefer-offline
      - name: test
        run: corepack pnpm test --exclude '**/acceptance/**'
      - name: typecheck
        run: corepack pnpm typecheck
      - name: lint
        run: corepack pnpm --filter @crossfate/web lint
      - name: build
        run: corepack pnpm build

  # 인수 테스트 job(open-step-deployment ADR 7절 CIC-0002). 필수 체크가 아니다. job id 와 이름에 acceptance 가 들어 있어 필수 체크 판정에서 빠진다.
  # 인수 테스트 파일이 아직 없으면 vitest 가 파일을 못 찾아 종료 코드 1 로 끝난다. 인수 테스트가 채워지기 전에는 red 가 정상이다.
  # continue-on-error 를 쓰지 않는다. red 를 green 으로 가리면 인수 테스트가 돌았는지 못 돌았는지 이 job 에서 볼 수 없다.
  # CIC-0001 을 기다리지도 않는다. 기다리면 CIC-0001 이 실패했을 때 인수 테스트 상태까지 가려진다.
  cic-0002-acceptance:
    name: CIC-0002 acceptance
    runs-on: ubuntu-latest
    # 설치와 인수 테스트 경로만 돈다. 예전 test 줄과 같은 규모라 기존 10분을 그대로 둔다.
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
      - name: install
        run: corepack pnpm install --frozen-lockfile --prefer-offline
      - name: acceptance test
        run: corepack pnpm test test/acceptance integration_test/acceptance
```

YAML 모양 제약: `ci_required.py` 가 쓰는 `xref.workflow_jobs` 는 PyYAML 없이 들여쓰기만 본다. job id 는 `jobs:` 아래 2칸에 두고 job 의 `name:` 은 그 job 의 첫 자식 키로 4칸에 둔다. job id 와 `name:` 사이에는 주석 말고 다른 키를 끼우지 않는다. 이 모양이면 필수 목록에는 `CIC-0001 local gates` 하나만 들어간다. `CIC-0002 acceptance` 는 job id 와 이름에 `acceptance` 가 있어 뺀 쪽에 든다.

### 작업 순서(워커)

1. `.github/workflows/ci.yml` 을 Read 한 뒤 위 모양으로 고친다(Edit 이나 Write).
2. 사전 대조는 Grep 도구로 한다. 대상은 `.github/workflows/ci.yml` 이고 출력에 줄 번호를 켠다. `rg` 를 Bash 로 부르지 않는다(워커 허용 목록 밖이다).
   - 패턴 `^  cic-000[12]-|^    name: CIC-|run: corepack pnpm` 한 번. 출력이 파일 순서대로 job1 id → job1 name → `run:` 다섯 줄 → job2 id → job2 name → `run:` 두 줄이어야 한다(기대 줄 수 11). 문자열은 V1·V3 목록과 같아야 한다.
   - 패턴 `--exclude '\*\*/acceptance/\*\*'$` 1건(CIC-0001 의 test 줄). 패턴 ` -- ` 0건.
   - 패턴 `continue-on-error|needs:` 0건.
   - 패턴 `secrets\.` 0건. 패턴 `permissions:` 1건이며 `-A 1` 로 바로 아래 줄이 `contents: read`.
3. V2: 메인 체크아웃의 `ultra.config.json` 을 Read 로 읽어 `gates` 다섯 줄을 2번에서 뽑은 CIC-0001 `run:` 다섯 줄과 줄마다 맞댄다. 두 목록을 PR 본문에 나란히 싣는다.
4. 게이트 래퍼: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock`. 마지막 줄이 `GATE_VERIFY_RESULT=green checks=5` 이어야 한다. 첫 게이트의 설치가 이 worktree 의 `node_modules` 를 만든다. 테스트·린트는 이 래퍼로만 돌며 감싸지 않는다. 래퍼 밖 맨 명령은 아래 5·6번 세 번뿐이다(파이프·리다이렉트 없이).
5. V3 사전 확인(맨 명령): `corepack pnpm test test/acceptance integration_test/acceptance`. 기대는 종료 코드 1 이다. 출력에 `No test files found, exiting with code 1` 과 두 필터(`test/acceptance`, `integration_test/acceptance`)가 보여야 한다. 이 PR 시점에 인수 테스트 파일이 없다는 것을 Glob `**/*acceptance*`·`**/integration_test/**` 0건으로도 같이 적는다(계획 때 둘 다 0건이었다).
6. V4(맨 명령 두 번, 순서대로):
   1. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`
   2. `corepack pnpm test --reporter=verbose`
   - 각 출력 끝의 `Test Files` 줄과 `Tests` 줄만 옮긴다(`Duration`·`Start at` 은 실행마다 달라 맞대지 않는다). 1번 출력의 파일 경로에 `acceptance` 가 든 것이 0개인지 읽어 적는다. 출력이 길어 중간이 잘리면 도구가 알려 주는 저장 파일을 Read 로 읽는다. 그것도 안 되면 잘렸다는 사실과 확인한 범위를 6절에 적는다.
   - 기대는 두 요약이 같은 것이다(인수 테스트 파일이 없으므로). 2번에서 `acceptance` 경로 테스트가 보이면(베이스가 바뀐 경우) 2번의 통과 수에서 그 파일들의 통과를 뺀 수가 1번과 같아야 한다.
   - `AGENTS.md` 가 적은 58파일 741건(2026-10-11)은 참고값이다. 맞대는 쪽은 이 두 실행 사이다. 래퍼가 먼저 `next build` 를 돌려 `.next/` 가 생겨도 두 실행이 같은 파일 시스템을 보므로 비교는 달라지지 않는다.
7. 커밋한 뒤 `git status --short` 에 ci.yml 과 이 문서 외 변경이 없는지 본다. `git diff --name-only epic/open-to-unlock...HEAD` 는 정확히 `.github/workflows/ci.yml` 과 `.planning/epics/open-to-unlock/impl/TASK-0c.md` 두 줄이어야 한다.
8. PR 을 올린 뒤 `gh pr checks <PR>` 로 `CIC-0001 local gates` pass 와 `CIC-0002 acceptance` fail 을 확인해 PR 본문에 적는다. `CIC-0001 local gates` 가 fail 이면 `gh run view <id> --log-failed` 로 원인을 가른다. ci.yml 안(타임아웃·환경 변수)에서 고칠 수 있으면 고쳐 다시 푸시한다. 코드나 의존성이 원인이면 고치지 말고 이유를 적어 `BLOCK_REASON=needs_human` 으로 끝낸다. 두 job 이 아예 안 보이면 workflow 구문 오류(`Invalid workflow file`)를 의심한다. 로컬에는 YAML 파서를 돌릴 허용이 없어 구문은 GitHub 가 PR 에서 알려 준다.

PR 본문에 싣는 것: 판정 요약("지금 판정할 것"과 미결 사안 표를 줄이지 않고 옮긴다. 이 문서는 미결 사안 행이 0이라 표 대신 "미결 사안 없음" 한 줄), V2 의 두 명령 목록 나란히, V3 의 "이 PR 시점에는 인수 테스트 파일이 없어 `CIC-0002 acceptance` 가 종료 코드 1 로 red 인 것이 정상" 문장과 사전 확인 출력 요지, V4 의 두 요약 줄, 사람이 할 일(머지와 같은 때 필수 체크를 `CIC-0001 local gates` 하나로 바꿈).

## 4. 검증 매핑

task 의 V 다섯 줄은 모두 `[static]` 로 적혀 있다. 이 task 에서 V 를 받는 수단은 Grep 대조, 메인 체크아웃 설정 대조, 게이트 래퍼, 맨 명령 실행이며 모두 이미 있는 도구다(새 검사를 만드는 batch 는 필요 없다). V1 의 "이 PR 에서 green" 과 V3 의 CI 쪽 결과는 PR 뒤에만 보인다. 그 부분은 시나리오 칸에 "PR 뒤"로 구분해 적었고 판정 요약 남은 위험에 올렸다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 사전: 3절 작업 순서 2번의 Grep 출력으로 job id·이름·`run:` 다섯 줄의 글자와 순서를 V1 목록과 줄 번호 순으로 대조하고 `--` 미사용을 확인한다. 같은 다섯 명령이 로컬에서 green 이다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. PR 뒤: `gh pr checks` 에서 `CIC-0001 local gates` pass | `.github/workflows/ci.yml` 의 job `cic-0001-local-gates` 의 이름이 `CIC-0001 local gates` 이고 준비 단계 뒤 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 글자 그대로 담는다(ADR-0003 7절 CIC-0001 명령). 이 job 은 이 PR 에서 green 이다. |
| V2 | 1 | static | 메인 체크아웃 `ultra.config.json` 을 Read 해 `gates` 다섯 줄을 V1 의 `run:` 다섯 줄과 줄마다 글자 대조하고 두 목록을 PR 본문에 나란히 싣는다. 커밋 뒤 `git diff --name-only epic/open-to-unlock...HEAD` 출력에 `ultra.config.json` 이 없음을 확인한다(파일이 추적 밖이라 항상 참이지만 V 문구대로 확인) | `ultra.config.json` 의 `gates` 가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 이고 V1 의 CIC-0001 명령 목록과 줄마다 글자 그대로 같다(두 목록을 PR 본문에 나란히 싣는다). `git diff --name-only main` 에 `ultra.config.json` 이 없다. |
| V3 | 1 | static | 사전: Grep 출력으로 job id `cic-0002-acceptance`, 이름 `CIC-0002 acceptance`, 그 job 의 `run:` 이 설치와 `corepack pnpm test test/acceptance integration_test/acceptance` 두 줄뿐임을 대조한다. 사전 확인: 같은 test 명령을 맨 명령으로 돌려 종료 코드 1 과 `No test files found` 를 확인하고 PR 본문에 "red 가 정상" 문장을 적는다. PR 뒤: `gh pr checks` 에서 `CIC-0002 acceptance` fail | job `cic-0002-acceptance` 의 이름이 `CIC-0002 acceptance` 이고 실행 단계가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test test/acceptance integration_test/acceptance` 두 줄이다. job id 와 이름에 `acceptance` 가 들어 필수 체크 판정에서 빠진다. 이 PR 시점에는 인수 테스트 파일이 없어 이 job 이 종료 코드 1 로 red 인 것이 정상이며 그 사실을 PR 본문에 적는다. |
| V4 | 1 | static | 3절 작업 순서 6번의 맨 명령 두 번. 1번 출력의 파일 경로에 `acceptance` 0개. 두 실행의 `Test Files`·`Tests` 줄이 같다. 두 줄씩을 PR 본문에 싣는다 | 로컬에서 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 같은 명령에서 `--exclude` 를 뺐을 때와 비인수 테스트 통과 수가 같다(두 요약 줄을 PR 본문에 싣는다). |
| V5 | 1 | static | Grep 도구로 `.github/workflows/ci.yml` 에서 `secrets\.` 0건. `permissions:` 1건과 바로 아래 `contents: read`(`-A 1`). 커밋 뒤 `git diff --name-only epic/open-to-unlock...HEAD` 가 ci.yml 과 이 task 구현 문서 두 줄뿐 | `rg -n "secrets\.\|permissions:" .github/workflows/ci.yml` 출력에 `secrets.` 이 없고 `permissions:` 아래가 `contents: read` 하나다. `git diff --name-only main` 이 `.github/workflows/ci.yml` 하나다(인프라 소유 범위 밖 변경 0). |

## 5. 리스크·트레이드오프

- 리스크: V1·V3 의 CI 결과가 PR 전에는 안 보인다. 대응: 같은 다섯 명령을 게이트 래퍼로 먼저 green 확인한다. V3 는 맨 명령으로 종료 코드 1 을 미리 본다. CI 결과는 PR 뒤 `gh pr checks` 로 적으며 어긋나면 3절 작업 순서 8번대로 간다.
- 리스크: `next build` 가 CI 에서 처음 돈다. 러너(linux)와 Node 22 환경이 로컬(darwin)과 다를 수 있다. 대응: ultra 워커 worktree 는 새 체크아웃이라 추적 파일만 있어 CI 와 비슷한 조건으로 빌드한다(`.env.production` 과 `.env.example` 만 올라 있다). 그래도 CI 에서 red 면 원인을 가른다. ci.yml 안에서 고칠 수 있는 것(타임아웃·환경 변수)만 고치며 코드 원인이면 사람에게 넘긴다.
- 리스크: 타임아웃 15분이 추정이다. 근거: 2026-10-11 main 실행(run 38139903071)에서 설치 15~17초, 테스트 25초, 타입 검사 8초, 린트 10초였다(합 약 1분). 빌드가 이보다 몇 배 걸려도 10분 안이겠지만 러너 사양이 저장소 설정에 달려 있어 한 단계 넉넉히 15분으로 잡았다. 멈춘 job 이 5분 더 도는 비용은 작다. 대응: 첫 CI 실행의 실제 시간을 PR 본문에 적고 한도의 절반(7분 30초)을 넘으면 후속으로 값을 다시 본다. CIC-0002 는 설치와 vitest 일부만 돌아 예전 `test` 줄(약 50초)과 같은 규모라 10분을 그대로 둔다.
- 리스크: `continue-on-error` 를 쓰지 않으므로 인수 테스트가 red 인 동안 PR 화면에 실패 표시가 하나 남는다. `gh pr checks` 도 전체 job 을 보여 줘 CIC-0002 fail 이 섞여 나온다. 대응: 이것이 의도다. red 를 green 으로 가리면 인수 테스트 상태를 이 job 에서 못 본다. 머지 판정은 필수 체크 목록(CIC-0001 하나)으로 한다. PR 본문에 "CIC-0002 red 는 정상"을 적는다. `needs:` 도 두지 않는다(CIC-0001 실패가 인수 테스트 상태를 skipped 로 가리지 않게 한다).
- 리스크: `push` 트리거가 main 에도 걸려 있어 인수 테스트가 채워지기 전에 이 변경이 main 으로 들어가면 main 푸시 실행이 CIC-0002 때문에 failure 로 끝난다. 대응: 트리거는 task 가 그대로 두라고 했다. ADR 은 인수 테스트가 진입 웨이브 동안 red 일 수 있다고 본다. main 푸시 실행의 결론이 failure 로 보이는 것은 그 기간의 부수 효과다.
- 리스크: 머지 순서. 필수 체크 이름을 바꾸기 전에 머지하면 옛 필수 체크(`test` 등)가 보고되지 않아 다른 PR 이 대기에 걸릴 수 있다(task Notes). 대응: PR 본문에 사람이 할 일로 적는다. 머지 뒤 감독은 `python3 ~/.ai-config/scripts/sdlc/ci_required.py <Source 루트> --epic open-to-unlock` 출력이 `필수 체크 1개: CIC-0001 local gates` 와 `뺌: CIC-0002 acceptance` 인지 볼 수 있다. 이 스크립트는 커밋된 HEAD 를 읽고 워커 허용 목록 밖이라 이 계획에서는 돌리지 않았다. 결과는 미확인이다.
- 리스크: 두 job 이 설치를 각자 하므로 Actions 사용 시간이 설치분(약 17초)만큼 는다. 러너를 따로 써야 서로 가리지 않으므로 받아들인다.
- 리스크: 문서가 낡는다. `AGENTS.md` 「검증」 절의 `CI:` 줄과 `docs/architecture.md` 의 `CI: GitHub Actions` 줄이 옛 CI(`test`·`typecheck`·`lint` 세 줄, `build` 미실행)를 설명한다. 대응: 이 task 범위 밖(ci.yml 하나)이라 후속 문서 갱신으로 넘긴다(Notes).
- fan-in: graphify skip 사유: 변경 대상이 YAML 설정 한 파일이며 export 된 hook·util·component·공용 type 이 없다. 이 세션의 graphify MCP 도 연결이 끊겨 쓸 수 없다. 후보 파일도 하나라 좁힐 근거를 따로 인용하지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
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
| 1 | V1 충족 · static (사전분. PR 에서 green 은 PR 뒤 메인 확인): ci.yml 에 Grep 한 번으로 job id·`name:`·`run: corepack pnpm` 줄을 뽑아 11줄이 나왔고 순서가 job1 id(24행) → name(25행) → run 다섯(46·48·50·52·54행) → job2 id(60행) → name(61행) → run 둘(81·83행)이다. 글자가 V1 목록과 같다. ` -- ` 0건. 로컬 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5 sha=63977d6 tree=876a14b41d92fa8de4ae2b4762ca0e603a6c332c tests=unset` (워커 회차). 메인이 21행 주석을 "저장소에 올리지 않는 로컬 파일" 로 고친 뒤 다시 돌린 최종 회차는 `GATE_VERIFY_RESULT=green checks=5 sha=63977d6 tree=6393b9076f6b042a98ed628e4b36838436144012 tests=unset`<br>V2 충족 · static: 메인 체크아웃 `ultra.config.json` 을 Read 해 `gates` 5~9행 다섯 줄이 ci.yml 46·48·50·52·54행 `run:` 값과 줄마다 글자까지 같다. 작업트리 `git status --short` 는 ` M .github/workflows/ci.yml` 과 `?? .planning/epics/open-to-unlock/impl/` 둘뿐이라 `ultra.config.json` 변경 없음. 커밋 뒤 `git diff --name-only epic/open-to-unlock...HEAD` 확인은 메인 몫<br>V3 충족 · static (사전분. CI 에서 red 는 PR 뒤 메인 확인): job id `cic-0002-acceptance`(60행), 이름 `CIC-0002 acceptance`(61행), `run:` 둘이 설치(81행)와 `corepack pnpm test test/acceptance integration_test/acceptance`(83행). 사전 확인 맨 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 종료 코드 1, 출력 `No test files found, exiting with code 1` 과 `filter: test/acceptance, integration_test/acceptance`. Glob `**/*acceptance*`·`**/integration_test/**` 둘 다 0건이라 이 PR 시점에 인수 테스트 파일이 없고 `CIC-0002 acceptance` 의 red 는 정상이다<br>V4 충족 · static: 맨 명령 1번 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 요약 `Test Files  58 passed (58)` · `Tests  741 passed (741)`. 맨 명령 2번 `corepack pnpm test --reporter=verbose` 요약 `Test Files  58 passed (58)` · `Tests  741 passed (741)`. 두 요약이 같다. 1번 전체 출력(저장 파일)을 `acceptance` 로 Grep 하면 명령 에코 한 줄(`vitest run --exclude '**/acceptance/**' ...`)뿐이라 실행 파일 경로 중 `acceptance` 가 든 것은 0개다<br>V5 충족 · static: `secrets\.` 0건. `permissions:` 1건(10행)이며 바로 아래 11행이 `contents: read`. `continue-on-error`·`needs:` 0건(목표 모양 주석에 있던 낱말 `continue-on-error` 는 Grep 0건을 지키려고 "실패를 통과로 바꿔 주는 설정은 두지 않는다" 로 풀어 썼다). 커밋 뒤 `git diff --name-only epic/open-to-unlock...HEAD` 가 ci.yml 과 이 구현 문서 두 줄인지는 메인 확인 | skip: 변경 대상이 `.github/workflows/ci.yml` YAML 한 파일이며 export 된 함수·hook·type·컴포넌트가 없어 fan-in 대상 없음. 이 세션에 graphify MCP 도구도 연결돼 있지 않다 | 이번 batch 는 테스트를 새로 쓰지 않아 되돌려 볼 테스트가 없다. 판별자는 V3 "인수 테스트 파일이 없으면 종료 코드 1" 이다: `corepack pnpm test test/acceptance integration_test/acceptance` → `No test files found, exiting with code 1` (종료 코드 1) | 테스트: 없음(설정 파일 변경. 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 63977d6
- 계획 때 확인한 사실과 출처(워커가 다시 조사할 필요 없음):
  - 현재 `.github/workflows/ci.yml` 은 job `check` 하나가 matrix 세 줄(`test`·`typecheck`·`lint`)로 돈다. `.github/` 아래 파일은 이것 하나뿐이다.
  - 루트 `package.json` 은 `test` = `vitest run`, `typecheck` = `tsc --build --force`, `build` = `pnpm --filter @crossfate/web build` 다(apps/web 의 `build` 는 `next build`). `vitest` 는 `^3.2.4` 다. `vitest.config.ts` 는 `@` 별칭만 정하고 `exclude`·`passWithNoTests` 가 없어 위치 인자로 고른 파일이 없으면 종료 코드 1 이다.
  - 이 worktree 에 `acceptance` 가 든 경로는 없다(Glob `**/*acceptance*` 0건). `integration_test/` 디렉터리도 없다. 중첩 `.worktrees/` 도 없어 루트 vitest 가 다른 사본까지 도는 함정(`AGENTS.md` 검증 절)은 걸리지 않는다.
  - 소요 시간 실측은 `gh run view 38139903071`(main, 2026-10-11, 세 job 모두 success)이다. 설치 15~17초, test 25초, typecheck 8초, lint 10초. `test` job 전체는 약 50초였다.
  - `ci_required.py` 의 `ACCEPTANCE_RE`(`acceptance` 또는 `인수 테스트`, 대소문자 무시)가 job id 와 이름을 보고 인수 job 을 필수에서 뺀다. 단계 이름·주석·`run:` 값은 보지 않는다. 그래도 CIC-0001 의 단계 이름에는 `acceptance` 를 쓰지 않았다.
  - ultra 워커 허용 목록에 `rg`·`python3 -c`·`cat` 이 없다. 그래서 사전 대조를 Grep·Read 도구로 짰다.
- 4절 마지막 열은 task V 문구를 옮긴 것이다. 산문 문체 게이트(연결어미 뒤 쉼표) 때문에 V1 의 "이고," 와 V4 의 "0개이고," 두 곳에서 쉼표만 뺐다. 글자는 그대로다.
- 후속(이 task 밖이며 감독이 판단한다): `AGENTS.md` 「검증」 절 마지막 `CI:` 줄과 `docs/architecture.md` 의 `CI: GitHub Actions` 줄을 새 CI(두 job, 빌드 포함, 인수 테스트 분리)에 맞춰 갱신한다.
- 이 문서의 "ADR-0003" 은 Product 저장소 `decisions/adr/0003-open-step-deployment.md` 를 뜻한다. Source 의 `docs/adr/0003-cross-comparison-in-fold.md` 와 번호만 같은 다른 문서다. 그래서 ci.yml 주석에는 `open-step-deployment ADR` 로 적는다.
- task Notes 의 이전 시도(PR #37, head 22ac901)는 인프라 소유 범위 밖 파일을 바꿔 `scope_violation` 으로 막혔다. 이번에는 ci.yml 과 이 구현 문서 외에는 스테이징하지 않는다.

<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: repo-hygiene
task-id: TASK-2
input-docs:
  - .planning/epics/repo-hygiene/brief.md
  - .planning/epics/repo-hygiene/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 main 에 푸시하거나 PR 을 올리면 GitHub Actions 가 테스트·타입 검사·린트를 돌린다

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다. 번호를 붙이지 않는 예외 섹션이다(`_conventions.md` 2절). 미결 사안이 없으면 아래 자리표시자 행을 지우고 표 머리만 남긴다(`없음` 행으로 채우지 않는다, `skills/impl-plan/SKILL.md` 절차 4의 0번 항목).

- 만드는 것: `.github/workflows/ci.yml` 한 개를 새로 만든다. main 푸시와 모든 PR 에서 `test`·`typecheck`·`lint` 가 job 셋으로 따로 돌아 `gh pr checks` 에 세 줄로 나온다. AGENTS.md 「검증」 절에 CI 한 줄을 더하고 `docs/architecture.md` 209줄(「CI: 없다」)을 같은 사실로 고친다. 앱과 패키지 코드는 건드리지 않는다.
- 지금 판정할 것:
  - `docs/architecture.md` 209줄 수정을 이 task 에 넣었다. task 2절은 AGENTS.md 만 적었다. 그러나 이 PR 이 머지되면 그 줄이 거짓이 된다. V1~V3 과 brief 에 어긋나지 않는 추가다. 빼려면 batch 2 의 파일 하나를 지우고 그 줄은 후속 문서 task 로 넘긴다.
  - 세 검사가 각각 한 줄로 보이게 하는 방법으로 matrix(`name: ${{ matrix.name }}` 과 `fail-fast: false`)를 골랐다. 설치 단계를 한 번만 적어 세 검사의 환경이 어긋나지 않는다. job 셋을 따로 적어도 결과는 같다.
  - V2 의 「그 브랜치와 PR 을 지운다」는 「PR 을 닫고 브랜치를 지운다」로 읽는다(TASK-2 4절 V2). GitHub 은 PR 자체를 삭제하게 하지 않는다. 확인하려는 것(실패가 `gh run view` 에 보이고 임시 브랜치가 남지 않는다)은 그대로다.
  - task V·brief·청사진과 다르게 가는 결정은 없다.
- 남은 위험:
  - V1·V2 는 push 와 PR 이 있어야 닫힌다. batch 검증이 끝나도 두 V 는 미확인이다. PR 을 만든 뒤 메인이 `gh` 로 확인한다.
  - 이 세션은 `gh` 조회가 권한 거부로 막혀 저장소의 Actions 사용 여부와 액션의 최신 major 태그를 확인하지 못했다. Actions 가 꺼져 있으면 검사가 아예 돌지 않아 V1·V2 가 모두 막힌다.
  - 로컬 게이트는 CI 의 대리 지표일 뿐이다. macOS(대소문자 무시)와 Node v22.19.0 에서 돌린 결과라 ubuntu(대소문자 구분)와 최신 22.x 에서만 드러나는 오류는 첫 CI 실행에서 처음 보인다.
  - 빨간불 머지 차단은 사람과 하네스의 약속이다. 브랜치 보호(필수 검사 지정)는 이 task 범위가 아니다. main 직접 커밋 정책이 아직 미정이라(`docs/conventions.md` 109줄, brief Q1) main 푸시 검사는 사후 알림에 그친다.
  - V3 의 「로컬 명령과 CI 명령이 같다」는 영구 검사가 없다. 한쪽만 고치면 조용히 어긋난다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1: 실행기는 GitHub 호스트 `ubuntu-latest` 다. 저장소는 `sean5940/crossfate` 로 `git remote -v` 의 origin 과 task 3절이 일치한다. Actions 가 켜져 있다는 것은 task 3절의 전제이고 이 세션에서는 확인하지 못했다(`gh` 권한 거부).
- A2: CI 가 부르는 명령은 AGENTS.md 「검증」 절의 세 줄과 글자까지 같다. `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`. 로컬과 CI 의 명령을 한 벌로 두려고 `ci` 같은 새 npm 스크립트를 만들지 않는다.
- A3: Node 는 `.nvmrc`(내용 `22`)를 `actions/setup-node` 의 `node-version-file` 로 읽는다. `node-version` 을 워크플로에 따로 적지 않는다. 고정하는 곳이 `.nvmrc` 한 곳이어야 한다(TASK-1 이 만든 파일이고 이 브랜치는 그 커밋 위에서 분기했다). 테스트가 Node 내장 SQLite 를 쓰므로(`apps/web/lib/__tests__/sqliteD1.ts` 27줄 `node:sqlite`) 22 계열이 필요하다. 그보다 낮은 Node 에서는 테스트가 깨진다.
- A4: pnpm 은 corepack 이 켠다. 루트 `package.json` 의 `packageManager` 가 `pnpm@10.15.0` 이다. 단계 순서는 checkout, setup-node(`node-version-file: .nvmrc`, 캐시 없음), `corepack enable`, `corepack pnpm install --frozen-lockfile`, 검사 한 줄이다. pnpm 캐시는 쓰지 않는다. `corepack enable` 을 setup-node 앞에 두면 실행기에 미리 깔린 Node(ubuntu-latest 기본 Node)의 corepack 으로 shim 이 만들어진다. setup-node 의 `cache: pnpm` 은 그 shim 으로 `pnpm store path` 를 부르는데 미리 깔린 corepack 이 0.31 미만이면 pnpm 10.15 의 새 서명 키를 읽지 못해 실패할 수 있다. 캐시는 V 와 무관한 속도 최적화라 견고함을 먼저 둔다. setup-node v5 의 자동 캐시가 끼지 않게 `package-manager-cache: false` 를 둔다(v4 로 내리면 이 줄은 지운다). 이후 모든 명령은 `corepack pnpm ...` 로 부른다.
- A5: 깨끗한 체크아웃에서 typecheck·lint·test 가 gitignore 된 생성 파일에 기대지 않는다. 근거는 다음과 같다.
  - `next-env.d.ts` 는 gitignore 대상이다(`.gitignore` 17줄, `apps/web/.gitignore` 50줄). `apps/web/tsconfig.json` 은 이 파일과 `.next/types/**` 를 include 에 적었지만 없어도 오류가 아니다.
  - 생성 타입을 쓰는 코드가 없다. `PageProps`·`LayoutProps`·`RouteContext`·`CloudflareEnv`·`cloudflare-env` 를 저장소(node_modules 제외)에서 Grep 한 결과 코드 사용 0건이다. `apps/web` 에는 추적되는 `.d.ts` 도 없다(Glob).
  - 이미지와 CSS 모듈을 import 하는 코드가 없고 `declare module` 도 없다. `apps/web` 의 정적 import 는 JSON(`resolveJsonModule` 켜짐)과 `app/[locale]/layout.tsx` 11줄의 `import "../globals.css"` 뿐이다. 이 부수 효과 import 는 `noUncheckedSideEffectImports` 가 어느 tsconfig 에도 없어 타입 선언이 없어도 오류가 아니다.
  - ESLint 는 `.next/**`·`next-env.d.ts`·`.open-next/**`·`.wrangler/**` 를 제외한다(`apps/web/eslint.config.mjs`). 타입 정보 없이 도는 설정이다.
  - 이 worktree 에는 `next-env.d.ts`·`.next/`·`.wrangler/` 가 없다(방금 만든 체크아웃이다). 따라서 `gate_verify.sh` 결과가 CI 의 대리 지표가 된다. 한계는 판정 요약 「남은 위험」과 5절에 적었다.
- A6: 단위 테스트는 비밀값·네트워크·시간대에 기대지 않는다. 근거는 다음과 같다.
  - 시각은 모두 `Z` 가 붙은 고정값이다(`FIXED_NOW = new Date("2026-09-06T00:00:00Z")` 등). 엔진의 `now.getFullYear()`(`packages/engines/src/numerology/index.ts` 124줄, `saju/index.ts` 144·176줄)는 9월 값이라 어느 시간대에서도 같은 해다.
  - 결제 설정 테스트는 환경 값을 인자로 넣는다(`paymentConfig.test.ts`). 비밀 없이 돈다.
  - 파일 저장소 테스트는 `.data` 가 없어도 `mkdir recursive` 로 만든다(`apps/web/lib/db/file.ts` 62줄).
  - 파일 목록을 읽는 두 곳은 `.sort()` 를 거친다(`typeArt.test.ts` 43줄, `sqliteD1.ts` 31줄). OS 마다 목록 순서가 달라도 같은 결과다.
- A7: 트리거는 `push`(branches: `main`)와 `pull_request`(branches 필터 없음)다. 필터를 두지 않는 이유는 둘이다. V2 의 임시 PR 을 main 이 아니라 TASK-2 브랜치 대상으로 올려도 돌아야 한다. 또 경로 필터를 두면 문서만 바꾼 PR 에서 검사가 안 돌아 나중에 필수 검사로 지정할 때 pending 으로 멈춘다. 브랜치 푸시에는 돌지 않아 같은 커밋이 두 번 검사되지 않는다.
- A8: 권한은 `permissions: contents: read` 하나다. 비밀값을 쓰지 않으며 `secrets.` 참조가 0건이어야 한다(task 2절). 이벤트는 `pull_request` 이고 `pull_request_target` 이 아니다. 동시 실행은 `concurrency` 로 묶고 PR 에서만 옛 실행을 취소한다(`cancel-in-progress` 는 `github.event_name == 'pull_request'`). main 푸시 검사는 끝까지 돌아 기록이 남는다. job 마다 `timeout-minutes: 10` 을 둬 멈춘 실행이 오래 붙잡지 않게 한다.
- A9: 액션은 `actions/checkout@v5` 와 `actions/setup-node@v5` 를 쓴다. 이 세션에서 최신 태그를 조회하지 못했다. `Unable to resolve action` 이 나오면 `v4` 로 내린다. 둘 다 GitHub 이 만든 액션이고 쓰기 권한과 비밀값이 없어 major 태그로 둔다.
- A10: 새 화면이나 뷰를 띄우는 task 가 아니라 컨테이너 대안은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표도 뺐다.

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 파일이 실재하는지 확인한 뒤 표에 적는다.

`출처` 칸에는 그 파일을 영향 파일로 처음 찾게 한 경로를 적는다. 여럿이면 쉼표로 잇는다.
`trace`(L1 이 입력 사본에 넣은 trace 주입·`sdlc trace impact` 결과)·`seed`(T-Box 개념 멤버를 따라간 개념 시드)·`qmd`(qmd 검색)·`read`(파일을 직접 읽어 찾음) 네 값만 쓴다.
출처가 `trace`·`seed` 뿐인 파일 수가 효과 지표 「고유 기여」의 원천이다(ADR-0011 2.10).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | `.github/` 가 없음을 Glob 으로 확인했다. 경로는 task 2절 「`.github/workflows/` 아래 워크플로 하나」에서 정했다 | read |
| `AGENTS.md` | 수정 | 「검증」 절의 마지막 줄(`corepack pnpm typecheck` 줄) 뒤에 CI 한 줄을 더한다. V3 | read |
| `docs/architecture.md` | 수정 | 209줄 「CI: 없다(`.github/` 없음). 테스트와 배포는 로컬에서 손으로 돌린다.」가 이 PR 머지 뒤 거짓이 된다. 그 한 줄만 고친다 | read |

**손대지 말 것**:

- 루트와 `apps/web` 의 `package.json` 스크립트. 워크플로가 기존 `test`·`typecheck`·`lint` 를 그대로 부른다.
- `.nvmrc`, `engines.node`. TASK-1 소관이다.
- `pnpm-lock.yaml`, `pnpm-workspace.yaml`. `--frozen-lockfile` 이 이 파일들을 그대로 쓴다.
- `scripts/smoke.mjs`, `wrangler.jsonc`, `cf:*`·`d1:*` 스크립트, `.env*`. 연기 테스트와 배포는 task 의 non-goals 다.
- `docs/architecture.md` 의 frontmatter(`last-reviewed`). 같은 파일을 다른 task 가 고칠 수 있어 충돌 면적을 209줄 한 줄로 줄인다.
- `docs/conventions.md` 109줄의 「머지 정책」 TBD. brief Q1 로 사용자 결정 대기다. CI 는 어느 쪽으로 정해져도 쓸모가 있다.
- 워크플로 안의 비밀값. Cloudflare 토큰이나 계정 값을 넣지 않는다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | PR 과 main 푸시마다 테스트·타입 검사·린트를 따로 돌리는 워크플로를 더함 | `.github/workflows/ci.yml` (신규, 약 45줄) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 67ff001` 가 green 이고 결과 줄의 `checks=` 와 출력에 test·typecheck·lint 가 모두 보인다. 빠진 검사가 있으면 직접 부르지 말고 보고한다. `ci.yml` 을 Grep 해 job 이름 셋(`test`·`typecheck`·`lint`), `run` 값 셋, `permissions: contents: read`, `node-version-file: .nvmrc`, `corepack enable` 이 `setup-node` 보다 뒤, `cache:` 키 줄 0건(`package-manager-cache: false` 는 예외로 있어야 한다), `secrets.` 0건을 확인한다. `actionlint` 가 설치돼 있으면 함께 돌린다. 없으면 문법은 PR 의 첫 실행이 닫는다. 새 테스트 파일은 없다(판정 로직을 새로 쓰거나 고치지 않는다) |
| 2 | AGENTS.md 검증 절과 architecture.md 에 CI 를 적음 | `AGENTS.md` (+1줄), `docs/architecture.md` (209줄 교체) | batch 1 의 `ci.yml` 이 정해진 뒤에 한다. 문서가 가리키는 파일과 명령이 실제와 맞아야 한다. 세 명령 문자열을 Grep 해 AGENTS.md 와 `ci.yml` 이 같은 형태인지 대조한다. `docs/architecture.md` 에 「CI: 없다」가 남지 않았는지 Grep 한다. 마지막으로 `gate_verify.sh --base 67ff001` 를 다시 돈다 |

batch 를 둘로 나눈 이유는 책임이 둘이기 때문이다. 하나는 CI 가 하는 일이고 다른 하나는 CI 를 설명하는 문서다. 설명은 동작이 정해진 뒤에 맞춰야 하고 따로 되돌릴 수 있어야 한다.

PR 을 만든 뒤에 메인이 확인하는 V1·V2 절차는 「N. Notes」에 적었다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다 — 표면 주장으로 바꿔 적으면(예: "썸네일이 카드의 80%를 차지한다"를 "정렬을 바꿨다"로) 승인자가 대조할 원문이 문서에서 사라진다.

게이트 칸에는 `~/.ai-config/references/verification-gates.md` 의 다섯 값(unit·widget·integration·static·device)만 쓴다. 수동·리뷰어 확인·DevTools 로 본다는 게이트가 아니다. task V 줄이 스스로 범위 밖(deferred)·검증 대상 아님이라고 적은 V 만 `out-of-scope` 로 적고 시나리오 칸에 사유를 쓴다(판정 요약 남은 위험에도 올린다). 한 V를 게이트 여럿이 받으면 게이트마다 행을 나눠 적는다(정상이다).

V1·V2 의 `integration` 행은 PR 이 올라간 뒤에만 확인된다. 시나리오 칸에 「PR 뒤」로 표시했다. 그 행은 워커가 아니라 PR 생성 뒤 메인이 닫는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | batch 안. `gate_verify.sh --base 67ff001` 안에서 `corepack pnpm test` 가 부르는 기존 단위 테스트가 깨끗한 worktree 에서 통과한다. 새 테스트는 없다 | 워크플로를 담은 PR 에서 `gh pr checks <번호>` 가 세 검사 모두 통과로 나온다. |
| V1 | 1 | static | batch 안. 같은 래퍼에서 `typecheck`·`lint` 통과. 그리고 `ci.yml` 의 job 이름이 test·typecheck·lint 셋이고 `run` 값이 AGENTS.md 「검증」 절 명령과 문자열로 같은지, `secrets.` 참조가 0건인지 Grep 으로 확인한다 | 워크플로를 담은 PR 에서 `gh pr checks <번호>` 가 세 검사 모두 통과로 나온다. |
| V1 | 1 | integration | PR 뒤(메인 확인). `gh pr checks <번호> --watch` 가 끝난 뒤 출력에 test·typecheck·lint 세 줄이 있고 모두 pass 다. GitHub 실행기에서만 닿는 상태라 로컬 대리가 없다 | 워크플로를 담은 PR 에서 `gh pr checks <번호>` 가 세 검사 모두 통과로 나온다. |
| V2 | 1 | integration | PR 뒤(메인 확인). TASK-2 브랜치에서 분기한 임시 브랜치에 `expect(1).toBe(2)` 한 개짜리 테스트를 넣고 TASK-2 브랜치를 base 로 draft PR 을 만든다. `gh run view <run-id>` 에서 test 만 실패이고 typecheck·lint 는 통과, `--log-failed` 에 vitest 단언 실패가 보인다. 이어 `gh pr close <번호> --delete-branch` 로 닫고 `git ls-remote --heads origin 'ci-probe/*'` 가 빈 출력인지 본다. batch 안에서 닿는 대리 수단은 없다 | 일부러 실패하는 테스트를 넣은 임시 브랜치의 PR 에서 검사가 실패로 나오는 것을 `gh run view` 로 확인하고 그 브랜치와 PR 을 지운다. |
| V3 | 2 | static | batch 안. Grep 으로 AGENTS.md 「검증」 절에 CI 줄이 있고 `corepack pnpm test`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint` 세 문자열이 AGENTS.md 와 `ci.yml` 양쪽에 같은 형태로 들어 있는지 대조한다 | AGENTS.md 「검증」 절에 CI 설명이 있고 로컬 명령과 CI 명령이 같다. |

## 5. 리스크·트레이드오프

- 리스크: 저장소에서 Actions 가 꺼져 있거나 막혀 있으면 PR 을 올려도 검사가 뜨지 않는다. `gh pr checks` 가 「no checks reported」를 내고 V1·V2 가 모두 막힌다. 이 세션에서는 확인하지 못했다.
  - 대응: 메인이 PR 직후 `gh pr checks` 가 비어 있으면 같은 PR 의 Actions 탭 상태와 저장소 설정을 확인하고 task 를 blocked 로 보고한다. 설정은 사용자가 켠다. 워커가 설정을 바꾸지 않는다.
- 리스크: 첫 CI 실행에서 앱 코드 때문에 빨간불이 날 수 있다. macOS 게이트가 못 보는 Linux 대소문자 import 오류나 Node 22 최신 patch 차이가 후보다.
  - 대응: 이 task 에서 앱·패키지 코드를 고치지 않는다. 실패 로그(`gh run view --log-failed`)를 PR 본문에 남기고 blocked 마커로 보고한다. 실패한 검사를 워크플로에서 빼서 초록으로 만들지 않는다. CI 가 처음으로 찾아낸 문제를 숨기면 이 task 의 목적이 없어진다.
- 리스크: pnpm 준비 순서. `corepack enable` 이 setup-node 보다 앞서면 실행기에 미리 깔린 Node 의 corepack 이 shim 을 만든다. 그 corepack 이 오래되면 pnpm 10.15 의 서명 키를 읽지 못해 설치 단계가 실패할 수 있다.
  - 대응: A4 의 순서(setup-node 가 먼저고 `corepack enable` 이 그 뒤)를 지키고 pnpm 캐시를 쓰지 않는다. setup-node 가 깐 Node 22 의 corepack 으로 pnpm 을 켜므로 미리 깔린 Node 에 기대지 않는다.
- 리스크: corepack 이 pnpm 을 내려받을 때 확인 질문이 뜨거나 서명 검증이 실패하면 설치 단계에서 멈춘다.
  - 대응: job 환경에 `COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"` 을 둔다. `.nvmrc` 가 22 이므로 setup-node 가 최신 22.x 를 받고 거기 들어 있는 corepack 은 최근 버전이다. 서명 오류가 나면 `npm i -g corepack@latest` 를 설치 전에 한 줄 더하는 것이 다음 수다.
- 리스크: `fail-fast` 기본값(참)이면 한 검사가 실패할 때 나머지가 취소돼 V2 에서 「test 만 실패」를 볼 수 없다.
  - 대응: matrix 에 `fail-fast: false` 를 명시한다. batch 1 검증이 이 줄의 존재를 Grep 한다.
- 리스크: 빨간불 머지 차단은 규칙이 아니라 약속이다. main 직접 커밋이 계속되면 검사는 사후 알림이다.
  - 대응: 이 task 범위 밖이다. 브랜치 보호는 brief Q1(PR 운영 여부)이 정해진 뒤 사용자가 결정한다. 판정 요약 「남은 위험」에 올렸다.
- 리스크: V3 의 명령 일치에 영구 검사가 없다. AGENTS.md 와 `ci.yml` 중 한쪽만 고치면 어긋난다.
  - 대응: AGENTS.md 의 CI 줄은 명령을 다시 적지 않고 같은 절의 위 세 줄을 가리킨다. 그래서 고칠 곳은 `ci.yml` 의 `run` 세 개와 위 세 줄이다. 검사 스크립트를 따로 만들지 않는다. 한 번 쓰고 마는 일치 확인에 비해 유지할 코드가 크다.
- 리스크: 이 브랜치는 아직 머지되지 않은 TASK-1 브랜치(`67ff001`)에서 분기했다. 워크플로가 `.nvmrc` 를 읽으므로 이 파일이 PR 안에 있어야 한다. PR base 가 main 이면 TASK-1 커밋 둘이 이 PR 에 같이 보인다. TASK-1 이 squash 로 먼저 머지되면 이 PR 은 rebase 가 필요하다.
  - 대응: 오케스트레이터가 머지 순서를 관리한다. 이 task 는 `.nvmrc` 를 고치지 않는다.
- 리스크: 설치 시간. job 셋이 각자 설치한다(wrangler·sharp 등 바이너리 포함). pnpm 캐시가 없어 매번 새로 내려받는다.
  - 대응: 설치는 job 마다 1분 안팎으로 잡고 타임아웃 10분 안에 들어온다고 본다. 느려져서 문제가 되면 그때 캐시를 다시 검토한다.
- 트레이드오프: matrix 는 `run: ${{ matrix.run }}` 한 줄 때문에 명령이 한 단계 간접이다. 대신 설치 단계 중복이 없다. `ci.yml` 은 명령 세 개가 `include` 목록에 글자 그대로 있어 Grep 으로 일치를 확인할 수 있다.
- 공용 심볼 fan-in: graphify skip 사유: 변경이 신규 설정 파일과 문서뿐이고 export 되는 hook·util·component·공용 type 수정이 없다. worktree 에서 graphify MCP 호출도 hook 이 막는다.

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
| 1 | V1 unit 충족 · `gate_verify.sh --base 67ff001` 의 `corepack pnpm test` 통과 (기존 단위 테스트, 새 테스트 없음)<br>V1 static 충족 · 같은 래퍼의 `typecheck`·`lint` 통과, `ci.yml` Grep 대조 통과 (job 이름 셋 test·typecheck·lint, `run` 값 셋이 AGENTS.md 「검증」 절 명령과 문자열로 같음, `permissions: contents: read`, `node-version-file: .nvmrc`, `corepack enable`(46줄)이 `setup-node`(39줄)보다 뒤, `cache:` 키 줄 0건(`package-manager-cache: false` 한 줄만 있음), `fail-fast: false`, `secrets.` 0건)<br>V1 integration 미실행 · PR 뒤 메인이 `gh pr checks` 로 닫음 (satisfied: not-yet)<br>V2 integration 미실행 · PR 뒤 메인이 임시 브랜치로 닫음 (satisfied: not-yet)<br>래퍼 결과 `GATE_VERIFY_RESULT=green checks=5`. `actionlint` 는 설치돼 있지 않아 건너뜀. 문법은 PR 의 첫 실행이 닫음 | skip: 신규 설정 파일 하나뿐이고 export 되는 hook·util·component·공용 type 변경이 0건이다. worktree 에서 graphify MCP 호출도 hook 이 막는다 | 해당 없음 — 판정 로직을 새로 쓰거나 고친 것이 없고 새 테스트도 없어서 되돌려 빨개질 대상이 없다. 워크플로 문법은 로컬에서 돌릴 수 없고 PR 의 첫 실행(V1)이 정방향 확인이다 | - 테스트: 미작성 — 설정 파일 하나를 새로 만든 batch 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 어느 것도 새로 쓰거나 고치지 않았다. V1·V2 는 GitHub 실행기에서만 닿는 integration 이라 PR 뒤 메인이 확인한다<br>- 테스트 이름: 새 테스트 제목 0개라 대조할 대상 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (`ci.yml` 주석 8줄 점검) |
| 2 | V3 static 충족 · Grep 대조 통과 (AGENTS.md 「검증」 절 107줄에 `^- CI:` 줄이 있고 `corepack pnpm test`(101줄)·`corepack pnpm --filter @crossfate/web lint`(102줄)·`corepack pnpm typecheck`(106줄) 세 문자열이 `ci.yml` 32·36·34줄의 `run` 값과 같은 형태. CI 줄은 명령을 다시 적지 않고 위 줄을 가리키며 `build`·연기 테스트·배포를 돌리지 않는다고 밝힘)<br>`docs/architecture.md` 에 「CI: 없다」·「`.github/` 없음」 0건, 209줄 한 줄만 교체됨 (`git status` 변경 파일은 `AGENTS.md`·`docs/architecture.md` 둘)<br>V1·V2 integration 은 batch 1 행대로 PR 뒤 메인 몫 (satisfied: not-yet)<br>래퍼 결과 `GATE_VERIFY_RESULT=green checks=5` (install·test·typecheck·lint·build 통과) | skip: 문서 두 파일의 줄 하나씩만 바꿨고 export 되는 hook·util·component·공용 type 변경이 0건이다. worktree 에서 graphify MCP 호출도 hook 이 막는다 | 해당 없음 — 문서 줄만 바꿨고 판정 로직과 새 테스트가 없어서 되돌려 빨개질 대상이 없다 | - 테스트: 미작성 — 문서 두 줄만 바꾼 batch 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 어느 것도 새로 쓰거나 고치지 않았다. V3 는 Grep 대조(static)로 닫는다<br>- 테스트 이름: 새 테스트 제목 0개라 대조할 대상 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (AGENTS.md 107줄과 `docs/architecture.md` 209줄 점검) |

### PR 뒤 확인 (메인, 2026-10-09)

- 사전 리뷰 반영(32c73c4): main 푸시는 커밋 sha 로 실행 그룹을 나눴다. 같은 그룹의 대기 실행이 새 실행에 밀려 취소되기 때문이다. checkout 에 `persist-credentials: false` 를 더했다. 반영 뒤 `gate_verify.sh --base 67ff001` 가 `green checks=5 sha=32c73c4` 다. `TZ=UTC` 로도 단위 테스트 457개가 통과했다.
- V1 integration 충족: PR #2 의 run 37904028323 에서 `gh pr checks 2` 가 lint·test·typecheck 세 줄 모두 pass 다. 입력 이름 경고가 없어 `checkout@v5`·`setup-node@v5`·`package-manager-cache` 가 유효하다. 남은 주석은 린트 경고 2건(AGENTS.md 에 적힌 것과 같음)과 ubuntu-latest 이전 안내뿐이다.
- V2 integration 충족: 실패 테스트 하나(`packages/engines/src/__tests__/ciProbe.test.ts`, `expect(1).toBe(2)`)를 넣은 임시 브랜치 `ci-probe/repo-hygiene-task-2-fail` 로 draft PR #3 을 올렸다. run 37904097042 에서 test 만 fail 이고 lint·typecheck 는 pass 다. `--log-failed` 에 `AssertionError: expected 1 to be 2` 가 보이고 나머지 457개는 통과했다.
- V2 정리 미완: 원격 브랜치 삭제(`git push origin --delete`)는 force-push gate 가, `gh pr close 3` 은 무인 권한이 막았다. PR #3 과 원격 브랜치는 사람이 닫고 지워야 한다. 로컬 확인용 worktree `.worktrees/ci-probe-repo-hygiene-TASK-2`(detached) 도 `--force` 제거가 막혀 남아 있다.
- 첫 CI 실행에서 `packages/narrate/src/__tests__/leak.test.ts` 는 파일 전체 1.05초로 기본 제한 5초 안이다.

## N. Notes

착수 지점: 67ff001

### 워크플로 초안 (batch 1 의 출발점)

워커가 `.github/workflows/ci.yml` 을 쓸 때의 구조다. 줄 하나하나를 고정하는 것이 아니라 A3~A9 의 결정이 어디에 들어가는지 보여 준다. 설명 주석은 한국어로 둔다.

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  check:
    # matrix 항목 이름을 job 이름으로 쓴다. gh pr checks 에 test·typecheck·lint 세 줄로 나온다.
    name: ${{ matrix.name }}
    runs-on: ubuntu-latest
    timeout-minutes: 10
    env:
      COREPACK_ENABLE_DOWNLOAD_PROMPT: "0"
    strategy:
      # 하나가 실패해도 나머지 둘의 결과를 끝까지 본다.
      fail-fast: false
      matrix:
        include:
          - name: test
            run: corepack pnpm test
          - name: typecheck
            run: corepack pnpm typecheck
          - name: lint
            run: corepack pnpm --filter @crossfate/web lint
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          # v5 의 자동 캐시가 끼지 않게 한다. v4 로 내리면 이 줄은 지운다.
          package-manager-cache: false
      # setup-node 가 깐 Node 22 의 corepack 으로 pnpm 을 켠다.
      - run: corepack enable
      - run: corepack pnpm install --frozen-lockfile
      - name: ${{ matrix.name }}
        run: ${{ matrix.run }}
```

### AGENTS.md 한 줄 (batch 2)

「검증」 절의 마지막 줄(`corepack pnpm typecheck` 줄) 바로 뒤, `### 배포` 앞에 더한다. 명령을 다시 적지 않고 위 줄들을 가리킨다.

- CI: PR 을 올리거나 main 에 푸시하면 GitHub Actions(`.github/workflows/ci.yml`)가 위 `test`·`typecheck`·`lint` 를 같은 명령으로 돌린다. `build`·연기 테스트·배포는 돌리지 않는다.

`docs/architecture.md` 209줄은 다음 뜻으로 바꾼다. 한 줄이다.

- CI: GitHub Actions(`.github/workflows/ci.yml`)가 PR 과 `main` 푸시마다 `test`·`typecheck`·`lint` 를 돌린다. 연기 테스트와 `next build` 는 돌리지 않고 로컬에서 손으로 돌린다. 운영 배포는 사용자 승인 뒤에만 한다.

### PR 뒤 확인 절차 (메인)

push 와 PR 생성 뒤에 메인이 한다. PR 번호와 run id 는 실제 값으로 바꾼다.

V1:

- `gh pr checks <번호> --watch` 로 끝날 때까지 기다린 뒤 `gh pr checks <번호>` 를 본다. test·typecheck·lint 세 줄이 모두 pass 여야 한다.
- 출력이 비어 있으면 5절 첫 리스크(Actions 꺼짐)를 따른다.

V2:

- TASK-2 브랜치(`chore/repo-hygiene-task-2`)가 원격에 올라가 있어야 한다.
- 임시 브랜치 `ci-probe/fail-test` 를 TASK-2 브랜치에서 만든다.
- `packages/engines/src/__tests__/ci-probe.test.ts` 에 `it` 하나와 `expect(1).toBe(2)` 를 넣는다. `vitest run` 이 모든 `*.test.ts` 를 모으므로 test 검사가 실패하고 typecheck·lint 는 통과한다.
- 푸시한 뒤 `gh pr create --draft --base chore/repo-hygiene-task-2 --head ci-probe/fail-test` 로 PR 을 올린다. 본문에 머지하지 않는 확인용이라고 적는다. base 가 TASK-2 브랜치이므로 실수로 main 에 닿지 않고 diff 도 테스트 한 파일이다.
- `gh run list --branch ci-probe/fail-test --limit 1` 로 run id 를 얻고 `gh run view <run-id>` 에서 test 가 실패 표시인 것을 본다. `gh run view <run-id> --log-failed` 에서 vitest 단언 실패를 본다.
- `gh pr close <번호> --delete-branch` 로 닫는다. 그 뒤 `git ls-remote --heads origin 'ci-probe/*'` 가 빈 출력이고 로컬에 `ci-probe/fail-test` 가 없는지 확인한다.
- 확인 결과(run id, 실패한 job, 정리 여부)를 PR 본문 확인 표에 남긴다.

### 기타

- 후보 단일성: 영향 후보가 여러 개로 갈린 곳이 없다. 워크플로 위치는 task 2절이, 문서 두 곳은 Grep(`CI|Actions|\.github`)이 한 곳씩 짚었다.
- 커밋 메시지는 `docs/conventions.md` 6절을 따른다. `<type>: <한국어 요약>` 형태이고 scope 괄호를 쓰지 않으며 끝에 `Co-Authored-By:` 트레일러를 둔다. batch 1 은 `chore:`, batch 2 는 `docs:` 가 맞다.

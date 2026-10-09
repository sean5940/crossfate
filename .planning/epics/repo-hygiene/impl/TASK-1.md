<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: repo-hygiene
task-id: TASK-1
input-docs:
  - .planning/epics/repo-hygiene/brief.md
  - .planning/epics/repo-hygiene/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 Node 버전을 고정하고 문서의 TBD 값(Node·린트·프리뷰 주소)을 채운다

## 판정 요약

- 만드는 것: 루트 `.nvmrc`(내용 `22`)와 루트 `package.json` 의 `engines.node`(`">=22 <23"`)를 새로 둔다. AGENTS.md 「환경 설정」의 Node 줄, AGENTS.md 「검증」의 린트 줄, `docs/architecture.md` 1절의 Node 줄에서 TBD 를 걷어 실제 값으로 채운다. 프리뷰 주소 TBD 는 커밋 05aba25 가 이미 채웠으므로 그 줄은 건드리지 않는다.
- 지금 판정할 것:
  - `.nvmrc` 를 `22`(주 버전만)로 정하고 `engines.node` 를 `">=22 <23"` 로 정한 것은 메인 지시의 가정이다. task 원문은 "v22 계열"까지만 말한다(TASK-1 「2. 범위」). `22.19.0` 으로 못 박지 않은 이유는 22 계열 패치가 기기마다 달라도 재현에 문제가 없어서다.
  - V3(프리뷰 주소로 `node scripts/smoke.mjs` 통과)는 무인 워커가 서버를 띄울 수 없어 이 세션에서 다시 돌리지 못한다. 05aba25 때 81/81 확인한 결과를 근거로 두었다. 사람이 한 번 더 돌릴지 정한다.
  - task V1 은 "범위 밖 Node 로 `corepack pnpm install`"을 요구한다. 다른 Node 가 설치돼 있지 않아 `engines.node` 를 잠시 `>=23` 으로 바꿔 거부되는지 보는 방식으로 대신한다(task 문구와 다른 우회). 결과를 문서에 적는다.
- 남은 위험: V3 미실행. 린트 줄에 적을 오류·경고 개수는 batch 2 에서 게이트 출력을 읽어야 확정된다. brief 의 2026-09-26 기록(오류 0 경고 2)과 달라졌을 수 있다. V2 는 일회성 grep 이라 이후 TBD 가 되살아나는 것을 막는 검사가 남지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V3 `node scripts/smoke.mjs http://localhost:8787` 재실행 | 사람(서버를 띄울 수 있는 세션) | `cd apps/web && corepack pnpm cf:preview` 를 띄운 뒤 smoke 를 돌려 통과 수를 기록한다. 이 task 는 프리뷰 주소·런타임 코드를 바꾸지 않으므로 05aba25 의 81/81 이 근거다 |

## 1. 가정·전제

- A1: `.nvmrc` 내용은 `22` 이고 `engines.node` 는 `">=22 <23"` 이다. 근거는 `node -v` = v22.19.0 이고 루트 `package.json` 에 `engines` 가 없고 `.nvmrc` 도 없으며 `packageManager` 는 `pnpm@10.15.0` 이라는 메인 확인 사실이다.
- A2: `@types/node` 20.x 를 22 로 올리는 일은 하지 않는다. 의존성 올리기는 task non-goal 이다. 문서에는 "Node 22 인데 `@types/node` 는 20.x"라는 사실만 적는다.
- A3: `engines` 는 루트 `package.json` 에만 둔다. 하위 패키지(`apps/web`, `packages/*`)의 `package.json` 에도 `engines` 가 없고 이 task 는 더하지 않는다. 루트 하나로 C1 을 충족한다.
- A4: 루트 importer 의 `engines` 는 lockfile 에 기록되지 않으므로 `--frozen-lockfile` 설치가 깨지지 않는다고 본다. batch 1 검증에서 설치 게이트로 확인한다.
- A5: pnpm 은 의존성이 아닌 프로젝트 자신의 `engines.node` 가 맞지 않으면 `engine-strict` 설정과 무관하게 설치를 실패시킨다(메인 확인 사실). V1 의 "경고나 오류" 중 오류 쪽이 나온다고 본다. 실제 출력을 문서에 적는다. 다르게 나오면 그 실제 동작을 적는다.
- A6: 린트 줄은 구현 batch 에서 게이트(`gate_verify.sh`)가 돌린 `corepack pnpm --filter @crossfate/web lint` 출력의 오류·경고 개수와 확인 날짜 2026-10-09 로 채운다. 문장 틀은 `현재 통과: 오류 0 경고 N (2026-10-09 확인)` 으로 하되 개수는 실측값을 쓴다. 오류가 0 이 아니면 "통과"라고 쓰지 않고 실제 개수를 쓴 뒤 판정 요약으로 올린다.
- A7: 이 task 는 새 화면·뷰가 없고 결함 수정 task 도 아니므로 컨테이너 대안 표와 근본 원인 표는 두지 않는다.
- A8: 게이트 칸 값은 문서·설정 변경 task 에 맞춰 배정한다. V1 설치 확인은 실제 `pnpm` 을 돌리는 `integration` 이다. V2 는 grep 으로 문서를 읽어 세는 `static` 이다. V3 는 실제 서버에 붙는 스크립트라 `integration` 이다. 게이트 이름은 Flutter 기준 용어라 이 저장소에서는 "실제 명령을 돌린다"와 "문서를 읽어 센다"의 뜻으로 읽는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.nvmrc` | 신규 | 루트에 없음을 확인함(`ls -a`). 내용 `22` 한 줄로 Node 주 버전을 고정한다(V1) | read |
| `package.json` | 수정 | `engines` 필드가 없음을 확인함. `engines.node: ">=22 <23"` 을 더한다(V1) | read, qmd |
| `AGENTS.md` | 수정 | 「환경 설정」 Node 버전 TBD 줄과 「검증」 린트 통과 여부 TBD 줄을 실제 값으로 바꾼다(V2) | read, qmd |
| `docs/architecture.md` | 수정 | 1절 35행 `Node: TBD` 줄을 고정 버전과 `@types/node` 20.19.43 사실로 바꾼다(V2) | read, qmd |

**손대지 말 것**:
- 의존성 버전(wrangler 4.141 등)과 CI 파일(TASK-2 몫).
- `packageManager: pnpm@10.15.0` 줄과 `pnpm-workspace.yaml`(`corepack pnpm install` 회귀 방지).
- AGENTS.md 「핵심 결정」의 ADR TBD 줄과 `docs/architecture.md` 의 Supabase·설계 스펙 TBD(TASK-3 몫).
- AGENTS.md 「검증」의 workerd 프리뷰 줄(`http://localhost:8787`, 81/81). 05aba25 가 채운 값이라 바꾸지 않는다.
- `scripts/smoke.mjs` 와 `apps/web` 의 런타임 코드·`wrangler.jsonc`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Node 22 를 `.nvmrc` 와 `engines` 로 고정 | `.nvmrc`, `package.json` | `node -v` 주 버전과 `.nvmrc` 비교. `engines.node` 를 임시로 `>=23` 으로 바꿔 `corepack pnpm install --frozen-lockfile --prefer-offline` 이 거부하는지 본다. 원래대로 돌린 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/main` 으로 설치·테스트·타입 검사·린트·빌드 green 을 확인 |
| 2 | 문서의 Node·린트 TBD 를 실제 값으로 채움 | `AGENTS.md`, `docs/architecture.md` | batch 1 게이트 출력에서 린트 오류·경고 개수를 읽어 채운다. `grep -n "TBD" AGENTS.md docs/architecture.md` 에서 Node·린트·프리뷰 줄이 안 나오는지 확인. `gate_verify.sh --base origin/main` green |

각 batch 는 파일 2개이고 변경이 수십 줄 안이라 분할 기준(파일 5개·200줄)을 넘지 않는다. 테스트 코드를 새로 쓰거나 고치는 batch 는 없다(결함 종류 다섯에 해당하지 않음).

커밋 메시지는 `docs/conventions.md` 6절 규칙을 따른다. 제목은 `chore: Node 22 를 .nvmrc 와 engines 로 고정함`, `docs: Node 버전과 린트 상태의 TBD 를 실제 값으로 채움` 정도로 한다. 본문은 `- ` 목록으로 쓰고 끝에 검증 결과 숫자를 넣는다. 워커는 커밋하지 않고 오케스트레이터가 한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `node -v` 주 버전(22)과 `.nvmrc` 의 `22` 를 비교한다. `engines.node` 가 `>=22 <23` 이라 22.19.0 을 받는지는 `gate_verify.sh` 의 `corepack pnpm install --frozen-lockfile --prefer-offline` 통과로 확인한다 | `.nvmrc` 의 주 버전과 `node -v` 의 주 버전이 같고 `engines.node` 범위가 그 버전을 받는다. 범위 밖 Node 로 `corepack pnpm install` 을 하면 경고나 오류가 나는 것을 한 번 확인해 적는다. |
| V1 | 1 | integration | 범위 밖 확인(대체 방식): `engines.node` 를 임시로 `>=23` 으로 바꾸고 `corepack pnpm install --frozen-lockfile --prefer-offline` 을 돌려 거부(ERR_PNPM_UNSUPPORTED_ENGINE 류) 출력을 얻는다. `>=22 <23` 으로 복구한 뒤 `git diff package.json` 으로 임시 값이 안 남았는지 본다. 출력 요지를 Notes 에 적는다 | 범위 밖 Node 로 `corepack pnpm install` 을 하면 경고나 오류가 나는 것을 한 번 확인해 적는다. |
| V2 | 2 | static | `grep -n "TBD" AGENTS.md docs/architecture.md` 출력에 Node 버전·린트 통과 여부·프리뷰 주소 줄이 없고 남는 줄은 TASK-3 몫(ADR·Supabase·설계 스펙)뿐인지 대조한다 | AGENTS.md 와 `docs/architecture.md` 에서 `grep -n "TBD"` 로 Node 버전·린트 통과 여부·프리뷰 주소 줄이 더는 나오지 않는다. |
| V3 | 2 | integration | `cd apps/web && corepack pnpm cf:preview` 를 띄운 뒤 `node scripts/smoke.mjs http://localhost:8787` 을 돌린다. 이 세션에서는 미실행이다(서버를 백그라운드로 띄울 수 없음). 근거는 05aba25 의 81/81 확인이고 이 task 는 프리뷰 주소·런타임 코드를 바꾸지 않는다. 사람 확인이 필요하다 | AGENTS.md 에 적은 프리뷰 주소로 `node scripts/smoke.mjs <그 주소>` 를 돌리면 통과한다. |

V3 는 워커가 못 돌리는 게이트라 「5. 리스크」와 판정 요약 미결 사안에 올렸다.

## 5. 리스크·트레이드오프

- 리스크 1: `engines` 상한 `<23` 때문에 Node 23 이상을 쓰는 기기는 설치가 막힌다. 대응: 의도된 고정이다. Node 를 올릴 때 `.nvmrc`·`engines`·두 문서를 함께 고친다는 점을 architecture.md 문구에 한 줄 남긴다.
- 리스크 2: 루트 `engines` 추가가 lockfile 이나 `--frozen-lockfile` 에 영향을 줄 수 있다. 대응: 게이트의 설치 단계가 batch 1 직후 확인한다. 깨지면 `engines` 만 되돌리고 원인을 보고한다.
- 리스크 3: 임시로 `engines.node` 를 `>=23` 으로 바꾼 값이 되돌아가지 않은 채 남을 수 있다. 대응: 확인 직후 복구한다. `git diff package.json` 이 `>=22 <23` 한 줄 추가만 보이는지 점검한 뒤 게이트를 돌린다.
- 리스크 4: 린트 결과 개수가 brief 기록(오류 0 경고 2)과 달라질 수 있다. 대응: 문서에는 게이트 출력의 실측값과 날짜(2026-10-09)를 적는다. 오류가 있으면 "통과"로 쓰지 않고 판정 요약에 올린다.
- 리스크 5: V2 의 grep 은 일회성이라 TBD 가 되돌아오는 것을 막지 못한다. 대응: 이 task 범위가 아니다. CI(TASK-2)나 이후 task 에서 검사 스크립트를 둘지 따로 정한다.
- 리스크 6: V3 미실행. 대응: 판정 요약 미결 사안에 올렸다. 이 task 는 AGENTS.md 의 프리뷰 줄을 바꾸지 않으므로 값이 어긋날 경로가 없다.
- 트레이드오프: `.nvmrc` 를 `22.19.0` 으로 고정하면 재현성은 높다. 대신 패치 업데이트마다 고쳐야 하고 `engines` 와 어긋난다. 주 버전만 고정하는 쪽을 택했다.
- graphify skip 사유: 영향 파일이 설정·문서 파일뿐이고 export 된 hook/util/component·공용 type 수정이 없다. 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있기도 하다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 주 버전 일치: 충족 · integration — `node -v` v22.19.0, `.nvmrc` `22`, `engines.node` `>=22 <23` 상태로 `gate_verify.sh --base origin/main` green(설치·테스트·타입 검사·린트·빌드 5건).<br>V1 범위 밖 확인: 충족(경고) · integration — 워커 1회차는 `engines.node` 를 `>=23` 으로 둔 채 래퍼를 돌렸는데 설치가 통과해 green 이 나왔다. 래퍼가 성공한 단계 출력을 버려 경고 줄은 안 보였다. 메인이 같은 임시값으로 `corepack pnpm install --frozen-lockfile --prefer-offline` 을 직접 돌려 `WARN  Unsupported engine: wanted: {"node":">=23"} (current: {"node":"v22.19.0","pnpm":"10.15.0"})` 를 받았고 설치는 이어졌다. `>=22 <23` 으로 되돌린 뒤 같은 명령에서는 이 경고가 없었다. A5 가 예상한 오류(거부)가 아니라 경고다. `engine-strict` 가 꺼져 있으면 루트 프로젝트의 `engines` 불일치도 경고로 끝난다(pnpm 10.15.0 `cli-utils/lib/packageIsInstallable.js`). task V1 문구는 "경고나 오류"라 경고로 충족한다. `git diff package.json` 은 engines 블록 추가만 보인다. | skip: 설정 파일만 바꿈, export 심볼 없음 | 안 돌림 — 테스트를 쓰지 않았고 되돌려 볼 판정 로직이 없다 | 테스트: 미작성 — `.nvmrc` 와 `package.json` 의 `engines` 만 바꿔 경계값·단위 변환·판정 순서·null 빈값·화면 동작 중 어느 판정도 새로 쓰거나 고치지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · static — Grep 으로 `TBD` 를 찾았다. `AGENTS.md` 는 27행(ADR 인덱스, TASK-3 몫) 한 줄만 남았다. `docs/architecture.md` 는 180행(Supabase `supabase/.temp/` 처리)과 241행(설계 스펙 구분) 두 줄만 남았다. Node 버전·린트 통과 여부 줄은 없다. 프리뷰 주소 줄(`http://localhost:8787`, 81/81)은 원래 TBD 가 아니어서 이 batch 가 건드리지 않았다. 린트 줄에 적은 값(오류 0 경고 2, 2026-10-09)은 게이트의 `corepack pnpm --filter @crossfate/web lint` 통과와 메인이 확인한 경고 위치 2건(`app/[locale]/layout.tsx` 65행, `components/TypeArt.tsx` 71행)이다.<br>V3 미충족(not-yet) · 미실행 — 서버를 띄우지 않았다. 매핑 표가 사람 확인으로 넘긴 V 이고 이 batch 는 프리뷰 줄을 바꾸지 않았다. 근거는 05aba25 의 81/81 이다.<br>게이트: `gate_verify.sh --base origin/main` green(설치·테스트·타입 검사·린트·빌드 5건, sha=0392a36) | skip: 문서만 바꿈, export 심볼 없음 | 안 돌림 — 테스트를 쓰지 않았고 되돌려 볼 판정 로직이 없다 | 테스트: 미작성 — `AGENTS.md` 와 `docs/architecture.md` 의 문장만 바꿔 경계값·단위 변환·판정 순서·null 빈값·화면 동작 중 어느 판정도 새로 쓰거나 고치지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 탐색 기록: `.nvmrc` 는 루트 `ls -a` 에 없다. 루트 `package.json` 에 `engines` 가 없다. `apps/web/package.json` 과 `packages/*/package.json` 에도 `engines` 가 없다. `docs/architecture.md` 35행에 `Node: TBD` 줄이 있고 현재 `@types/node` 는 20.19.43 으로 적혀 있다.
- 무인 모드 가정: 판정 요약 「지금 판정할 것」의 세 항목은 질문 없이 관습적 선택으로 정했다.
- 착수 지점: 4717ac3
- 재시도 기록(2026-10-09): 앞선 시도가 worktree 없이 `.worktrees/wt-repo-hygiene-TASK-1/` 에 이 문서만 남겼다. 그 경로가 비어 있지 않아 `git worktree add` 가 거부됐다. 메인 체크아웃 파일을 지우지 않으려고 `.worktrees/wt-repo-hygiene-TASK-1-r2` 에 worktree 를 새로 만들고 이 문서를 옮겼다. 탐색 기록의 네 사실(`.nvmrc` 없음, 루트 `engines` 없음, AGENTS.md 22·102행 TBD, architecture.md 35행 TBD)은 이 worktree 에서 다시 확인했다.

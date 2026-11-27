<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: epic-20261116-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i3-003]
decided-by: [ADR-0049]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261116-i3-TASK-0a-361fa85b321a
---

# TASK-0a: ADR-0049 N절 확인 항목을 답하고, 스텁·시험 도움·acceptance-diff.md 를 두며, 회귀 기준 파일을 고정 Node 판(22.23.4)에서 이 증분 B 기준으로 다시 뽑는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 사용자에게 보이는 동작은 바꾸지 않는다. 뒤 task 가 기댈 심볼과 시험 도움을 두고 Source 를 읽어야 아는 사실(ADR-0049 N절 확인 항목 1~8)을 답한다. 기준 파일을 이 증분의 B 에서 다시 뽑아 유형 페이지 메타 칸과 뽑은 환경을 적는다(REQ-epic-20261116-i3-003).

- 연결되는 brief 능력 (Capability): ADR-0049 2.5(기준 파일·고정 Node 판)·2.6(기대값 목록)·6절 시그니처.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. 기준 파일이 `.nvmrc` 판에서 B 기준으로 새로 커밋돼 있고 확인 항목 답과 겹침 위치 수가 `impl/` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름과 자리는 `context/TASK-0a.md` 2·3절이다. 앞 증분(i2)이 이미 둔 `typePageFixTargets`·`typePageSentences`·`typePageOverlaps`·`selectReactionItemsFor`·`PINNED_NODE_VERSION`·`changedAcceptanceTests`·`acceptanceTestSha256` 는 다시 만들지 않는다(B 에 있으면 시그니처만 대조한다).
  - batch 1 (운영 파일을 고치기 전, 새 파일과 시험 도움·덤프 스크립트만):
    - 확인 항목 1~8(`context/TASK-0a.md` 4절)을 코드를 읽고 돌려 답한다. 멈춤 조건에 걸리면 batch 1 커밋과 확인 기록만 남기고 멈춘다.
    - `apps/web/test-support/subtype-regression.ts`: 기준 파일 새 칸 `sourceCommit`·`typePageMeta` 와 `diffTypePageMeta`. 그 시험(`apps/web/test-support/__tests__/`).
    - `apps/web/scripts/dump-subtype-regression.ts`: `typePageMeta`·`sourceCommit` 을 더해 쓴다. Node 판 가드는 이미 있으면 그대로.
    - `.planning/epics/epic-20261116-i3/acceptance-diff.md`: 표 머리 줄만 있는 새 파일(ADR-0049 2.6). 행은 TASK-0d 가 더한다.
    - 기준 파일 다시 뽑기: `apps/web/test-support/__fixtures__/subtype-regression-base.json`(같은 경로, B 에서 고정 Node 판으로).
  - batch 2 (기존 운영 파일, 기준을 뽑은 뒤): 시험이 컴파일되게 하는 스텁만 둔다.
    - 새 파일 `apps/web/server/result-view/reaction-keys.ts`: `REACTION_KEY_LOCALE`·`reactionKeysOfResult`(스텁: null 을 돌려준다)·`reactionItemsForLocale`(스텁: `selectReactionItemsFor(localized.personality)`).
    - `apps/web/server/type-pages/ux-key.ts`: `TYPE_PAGE_UX_ELEMENTS`(21개)·`TypePageUxElement`·`typePageUxKey`(스텁: 빈 문자열). 지금 있는 `TYPE_INTRO_UX_KEYS`·`TYPE_CTA_UX_KEY` 는 지우지 않는다.
    - `apps/web/lib/analytics/events.ts`: `AnalyticsEventParamMap` 에 `calc_start: Record<never, never>`, `ANALYTICS_EVENT_PARAMS.calc_start` 빈 목록(타입·허용 목록만 더하고 보내는 코드는 두지 않는다).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `diffTypePageMeta` 거짓 통과 시험(한 칸 바꾼 사본이 빈 목록이 아님), 기준 파일 새 칸 존재 시험(`type page meta in baseline`, ADR-0049 6절 게이트 이름 그대로), `acceptance diff list rows are valid`(행이 없어도 표 머리 단언이 서고 갈래·증거 규칙을 행 손 자료로 시험), `calc_start params are empty`(`sanitizeEventParams`), ADR-0049 6절 심볼 export 줄 시험(`adr-0049-exports.test.ts`, 선례 `adr-0045-exports.test.ts`).
  - 확인 기록: `.planning/epics/epic-20261116-i3/impl/TASK-0a.md`, `impl/type-page-fix-targets.json`(ko·en 고칠 위치. i2 의 같은 이름 파일을 B 에서 다시 센 값), PR 본문.
- 명시적 제외 (non-goals): 실제 `reactionKeysOfResult`·`typePageUxKey`·`CalcStartTracker`·`TYPE_PAGE_FIXES` 문장(TASK-1·2·3), 인수 테스트와 앞 에픽 인수 시험(TASK-0d, QA 소유 경로 `test/acceptance/`·`integration_test/acceptance/`), `.github/workflows/ci.yml`(이미 `.nvmrc` 를 쓴다)·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 결과 문장과 결과 화면 HTML, 반응 항목과 항목 키, `computeAxes`, `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함), 유형 페이지 문장·메타, `apps/web/server/results/__fixtures__/selection-base.json`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0049 2.1~2.6·6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node 22.23.4(`.nvmrc`). 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__ apps/web/lib/analytics apps/web/server/result-view apps/web/server/type-pages` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. ADR-0049 6절 심볼이 모두 export 된다(`adr-0049-exports.test.ts`). PR 본문에 심볼마다 상태(실제·스텁·B 에 이미 있음)를 한 줄씩 적는다.
- [ ] V3: 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `sourceCommit` 이 B 의 40자 sha(`git merge-base HEAD epic/epic-20261116-i3` 로 확인)이고 `nodeVersion` 이 `22.23.4`, `platform`·`arch` 가 비어 있지 않으며 `typePageMeta`(ko·en × 32 유형, `path`·`title`·`description` 비어 있지 않음)·`acceptanceTestSha256`(이 에픽 디렉터리 밖 인수 시험 파일 전부)가 있다. Node 판이 다른 환경에서 같은 명령이 아무것도 쓰지 않고 종료 1 이다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다).
- [ ] V4: 스텁을 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(차이 0개). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116-i3 -- packages apps/web/components apps/web/app` 출력이 비어 있다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목 1~8 의 답이 한 줄씩 있다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 유형 페이지 문장이 공용 목록과 다른 자료이거나 순번이 맞지 않음, (2) `typePageFixTargets` 가 두 로캘 모두 0 개(ADR-0049 2.1 「위치 수 0」, TC-001 에 `baseline: green` 을 달 CR 이 필요), (3) 확인 항목 7 의 나눌 수 없는 대유형 결과 가운데 반응 항목이 고칠 문장인 수가 1 이상(ADR-0049 N절 상류 확인 요청 「나눌 수 없는 대유형 반응 항목의 글」), (4) 기본 가지(B)의 기존 인수 시험에 이 증분이 만들지 않은 red 가 있음(목록. 앞 증분 `impl/TASK-0a.md` 의 「알려진 기준 red 여섯」은 B 에서 같은 사유로 red 이면 뺀다). 워커 머신 Node 가 22.23.4 가 아니라 기준을 못 뽑으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 Node 판을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- batch 순서를 지킨다: (1) 새 파일·시험 도움·덤프 스크립트만 고쳐 확인 항목을 답하고 기준을 뽑아 커밋 → (2) 기존 운영 파일에 스텁. batch 2 가 끝나면 `--base-commit` 가드가 종료 1 이 될 수 있어 순서를 바꾸면 기준을 뽑을 수 없다. 앞 증분 `.planning/epics/epic-20261116-i2/tasks/TASK-0a.md` N절이 같은 순서를 썼다.
- 스텁이 TC 를 red 로 둔다: `reactionKeysOfResult` 는 null, `typePageUxKey` 는 빈 문자열이라 TC-004·007 이 assertion 으로 red 다. `calc_start` 는 이벤트 이름·허용 목록만 있고 보내는 곳이 없어 TC-008 이 red 다. TC-004·007·008 이 이 task 시점에 green 이면 스텁이 아니라 실제가 된 것이니 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 겹침이 B 에서 이미 0 이면(확인 2 의 위치 수) V5 (2) 로 멈춘다. 앞 증분 i2 는 두 로캘의 고칠 위치를 각각 수백 개로 셌고(`.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json`) `TYPE_PAGE_FIXES_KO`·`_EN` 은 지금 비어 있다. 다시 세어 값이 크게 다르면 사유에 적는다.
- 남은 위험: 확인 8개·시험 도움·덤프 스크립트·기준 뽑기·스텁을 한 워커 세션(3600초)에 다 못 끝낼 수 있다. 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다. 공유 그림 sha256 은 `platform`·`arch`·Node 판이 같을 때만 같다. 기준을 뽑은 환경을 확인 기록에 적는다. `acceptance-diff.md` 는 ADR-0049 2.6 이 정한 경로이고 TASK-0d(QA)가 행을 더한다. 그 경로가 QA 쓰기 범위 밖이라 `foreign_owned` 가 나면 TASK-0d 가 `impossible` 사유로 보고하고 사람이 소유 경로를 정한다.

### blocked 사유 (2026-11-21)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: task V5 (4) — 기본 가지 B 의 기존 인수 시험에 알려진 여섯 밖 red 8개(`epic-20261119` 6, `epic-20261116-i2` 2)가 있다. · 세션 ed3b0fcf-b6b3-4aae-a05c-7fa8a7455144 · 기록: ultra_run_one (2026-11-21)

### blocked 사유 (2026-11-22)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: - 남은 임시 파일: `.worktrees/wt-epic-20261116-i3-TASK-0a.commitmsg`. · 세션 e82c7659-a0e9-47ff-8259-7dfd49fb81f7 · 기록: ultra_run_one (2026-11-22)

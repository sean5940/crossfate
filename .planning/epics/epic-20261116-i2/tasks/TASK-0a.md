<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: blocked
epic-key: epic-20261116-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i2-006]
decided-by: [ADR-0045]
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0045 N절 확인 항목을 답하고, 스텁·시험 도움을 두며, 회귀 기준 파일을 고정 Node 판(22.23.4)에서 B 기준으로 다시 뽑는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 사용자에게 보이는 동작은 바꾸지 않는다. 뒤 task 가 기댈 심볼과 시험 도움을 두고 Source 를 읽어야 아는 사실(ADR-0045 N절 확인 항목)을 답한다. 회귀 기준 파일을 고정 Node 판에서 다시 뽑아 공유 그림 해시 판 차이(REQ-epic-20261116-i2-006)를 닫는다.

- 연결되는 brief 능력 (Capability): ADR-0045 2.4(`typePageFixTargets`·`typePageSentences`·`typePageOverlaps`)·2.5(기준 파일·고정 Node 판)·2.6·6절 시그니처. REQ-epic-20261116-i2-006.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. `selectReactionItemsFor` 는 지금 규칙 그대로인 스텁이고 `typePageSentences` 는 공용 목록과 같다. 기준 파일이 `.nvmrc` 판에서 B 기준으로 새로 커밋돼 있고 확인 항목 답과 고칠 문장 위치 목록이 `impl/` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름과 자리는 `context/TASK-0a.md` 2·4절이다.
  - batch 1 (운영 파일을 고치기 전, 새 파일과 시험 도움·덤프 스크립트만):
    - 확인 항목 1~8(`context/TASK-0a.md` 4절)을 코드를 읽고 돌려 답한다. 멈춤 조건에 걸리면 batch 1 커밋과 확인 기록만 남기고 멈춘다.
    - 새 파일: `packages/narrate/src/subtypes/type-page-fixes.ts`(실제)·`type-page-fixes-ko.ts`·`type-page-fixes-en.ts`(빈 기록), `apps/web/server/metrics/subtype-tally.ts`(스텁). 패키지 `index.ts` 를 고치기 전이라 새 파일은 상대 경로로 import 한다.
    - `apps/web/test-support/subtype-regression.ts`: `PINNED_NODE_VERSION`·기준 파일 새 칸(`nodeVersion`·`platform`·`arch`·`typePageSentences`·`acceptanceTestSha256`)·`diffTypePageFixes`·`diffDividedSections`·`typePageBodyOutsideSections`·`changedAcceptanceTests`·`diffUndivided`·`diffUnchangedReactions` 바뀐 규칙·`diffOutsideSubtype` 유형 페이지 본문 대조를 두 절 밖으로 좁히기(`context/TASK-0a.md` 2절).
    - `apps/web/scripts/dump-subtype-regression.ts`: Node 판 가드·새 칸·`--base-commit` 가드 허용 경로.
    - 기준 파일 다시 뽑기: `apps/web/test-support/__fixtures__/subtype-regression-base.json`(같은 경로의 새 파일로 바꿔 쓴다. B 에서 고정 Node 판으로).
  - batch 2 (기존 운영 파일, 기준을 뽑은 뒤): `packages/narrate/src/index.ts`·`packages/narrate/src/subtypes/subtype-sentences.ts` 쪽 export, `apps/web/server/result-view/reaction-items.ts` 의 `selectReactionItemsFor` 스텁과 호출처 교체(`assemble.ts`·`timing-item.ts`·`apps/web/test-support/fixed-judgment-screen.ts`), `apps/web/lib/analytics/events.ts` 의 `ANALYTICS_PARAM_VALUES.variant` 를 `SUBTYPE_CODES` 로 넓히기.
  - 비인수 단위 시험(CIC-0001 에서 돈다): `typePageFixTargets` 가 손으로 만든 자료(겹침 묶음 둘, 겹침 없음, 한 절 안 겹침)에서 첫 위치만 남기고 나머지를 내는 시험, `typePageSentences` 가 빈 기록에서 공용 목록과 같고 칸이 있으면 그 자리만 바뀌는 시험, `typePageOverlaps` 가 겹치는 손 자료에서 `page`·`subtype` 쌍을 각각 내는 시험, `changedAcceptanceTests` 거짓 통과 시험(경로 하나 바꾼·지운·더한 사본 각각 그 경로 하나), `diffTypePageFixes`·`diffDividedSections` 한 칸을 바꾼 사본에서 빈 목록이 아닌 시험, `PINNED_NODE_VERSION` 이 `.nvmrc` 와 같은 시험, `select reaction items for stub equals select reaction items`(스텁 단계의 동치. TASK-1 이 이 시험을 새 규칙으로 바꾼다), 기준 파일 새 칸 존재 시험(`subtype-regression.test.ts` 확장).
  - 확인 기록: `.planning/epics/epic-20261116-i2/impl/TASK-0a.md`, `.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json`(ko·en 고칠 위치), PR 본문.
- 명시적 제외 (non-goals): 실제 반응 고르기 규칙·`reaction_view`·집계 로직·`applyTypePageSentences`·유형 페이지 변경·한국어·영어 새 문장(TASK-1·2·3), 인수 테스트와 앞 에픽 인수 시험(TASK-0d, QA 소유 경로 `test/acceptance/`·`integration_test/acceptance/`), `.github/workflows/ci.yml`(이미 `.nvmrc` 를 쓴다)·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 결과 문장과 결과 화면 HTML, 반응 항목과 항목 키, `computeAxes`, `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함), `sharedTypeSentences` 의 값, 유형 페이지 문장, `apps/web/server/results/__fixtures__/selection-base.json`, `pickReactionItems`·`selectReactionItems` 의 동작, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0045 2.4·2.5·2.6·6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node 22.23.4(`.nvmrc`). 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: `corepack pnpm test packages/narrate/src/subtypes apps/web/test-support/__tests__ apps/web/server/result-view apps/web/server/metrics` 가 통과하고 건너뜀이 0 이며 2절 「비인수 단위 시험」 이 모두 돈다. 6절 심볼(`context/TASK-0a.md` 2절)이 모두 그 경로에서 export 된다(`apps/web/test-support/__tests__/adr-0045-exports.test.ts` 를 선례 `adr-0039-exports.test.ts` 대로 더한다). PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다.
- [ ] V3: 기준 파일을 B 에서 고정 Node 판으로 뽑았다. `node --version` 이 `v22.23.4` 인 환경에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <B 의 40자 sha, git merge-base HEAD epic/epic-20261116-i2 로 확인> --out apps/web/test-support/__fixtures__/subtype-regression-base.json` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 파일의 `baseCommit` 이 그 sha 이고 `nodeVersion` 이 `22.23.4`, `referenceTime` 이 `2026-11-17T00:00:00+09:00` 이며 `platform`·`arch`·`typePageSentences`(ko·en × 32 유형)·`acceptanceTestSha256`(이 에픽 디렉터리 밖 인수 시험 파일 전부)·개인 `reactionItems`(항목 키·글·순서·`variant`)가 있다. Node 판이 다른 환경에서 같은 명령이 아무것도 쓰지 않고 종료 1 이다. 운영 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다).
- [ ] V4: 스텁을 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`·`diffTypePageFixes` 차이 0개, 모든 픽스처의 반응 항목이 기준과 같다). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116-i2 -- packages/engines packages/match apps/web/components apps/web/app` 출력이 비어 있다. `git grep -n "selectReactionItems(" -- apps/web/server apps/web/components apps/web/app` 의 결과가 `reaction-items.ts` 안과 `__tests__` 뿐이다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목 1~8 의 답이 한 줄씩 있고 `impl/type-page-fix-targets.json` 이 ko·en 위치 목록을 담는다. 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) 유형 페이지 문장이 공용 목록과 다른 자료이거나 순번이 맞지 않음, (2) `typePageFixTargets` 가 두 로캘 모두 0 개, (3) 나눌 수 있는 대유형 결과 가운데 반응 후보 `c` 가 없거나 `base` 가 빈 결과가 있음(수와 앞 다섯 id), (4) `subtype.code` 가 빈 결과가 있음, (5) 기본 가지(B)의 기존 인수 시험에 이 증분이 만들지 않은 red 가 있음(목록). 단 N절 「알려진 기준 red 여섯」 의 여섯 건은 이미 B 에서 red 로 확인했으므로 이 멈춤 조건에서 뺀다. 그 여섯 밖에 새 red 가 있거나 여섯이 B 와 다른 사유로 실패하면 그때 멈춘다. 워커 머신 Node 가 22.23.4 가 아니라 기준을 못 뽑으면 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 지금 Node 판을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- batch 순서를 지킨다: (1) 새 파일·시험 도움·덤프 스크립트만 고쳐 확인 항목을 답하고 기준을 뽑아 커밋 → (2) 기존 운영 파일에 export·스텁·호출처 교체. batch 2 가 끝나면 `--base-commit` 가드가 종료 1 이라 순서를 바꾸면 기준을 뽑을 수 없다. 앞 증분이 같은 순서를 썼다(`.planning/epics/epic-20261116/tasks/TASK-0a.md` N절).
- 이 task 가 `selectReactionItemsFor` 를 스텁으로 두는 까닭: TASK-0d 가 기존 인수 시험을 이 함수로 미리 고쳐야 TASK-1 뒤에도 그 시험이 선다. 스텁이 `selectReactionItems` 와 같은 값을 내므로 TC-001·002·003 은 red 로 남는다(red-first).
- `ANALYTICS_PARAM_VALUES.variant` 를 이 task 가 넓히는 까닭: TASK-0d 가 허용 셋을 통째로 견주는 앞 증분 시험을 `SUBTYPE_CODES` 로 미리 고친다. ADR-0045 는 TASK-1 몫으로 적었지만 `reaction_view` 이벤트 자체는 TASK-1 이 더한다.
- 알려진 기준 red 여섯(2026-11-20 수리 세션이 정했다): 앞 워커가 확인 7 에서 기본 가지 B 의 인수 시험 red 여섯을 이 증분 것이 아니라고 보고 멈췄다. 수리 세션이 epic root(`3a23c61c`, 앱 코드는 main `680b8fb8` 과 같다)를 새로 받아 설치하고 같은 여섯 파일을 돌렸더니 여섯 모두 이 증분 변경 없이 red 였다. 그래서 이 증분 밖의 알려진 red 로 보고 이어 간다. 여섯은 `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`(TC-035)·`integration_test/acceptance/epic-20261104/prior-acceptance.test.ts`(TC-034)·`integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts`(TC-004)·`test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(TC-002)·`test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts`(TC-003)·`test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(TC-007)다. 앞 증분(epic-20261116)도 같은 red 를 base 부터 red 로 적고 이어 갔다. 이 task·TASK-0d·TASK-3 은 이 여섯을 고치지 않고(QA 소유 경로, 범위 밖) 여섯 밖의 실패만 셈에 넣는다.
- 앞 워커의 브랜치에서 이어 간다: 앞 워커가 batch 1~5 를 로컬 브랜치 `feat/epic-20261116-i2-TASK-0a`(끝 `1e2cecbd`, worktree `wt-epic-20261116-i2-TASK-0a`)에 커밋해 두었고 수리 세션이 origin 에 push 했다. 새 브랜치를 만들지 말고 이 브랜치를 `git fetch origin feat/epic-20261116-i2-TASK-0a` 로 받아 이어 batch 6 부터 한다. batch 1~5 와 확인 항목 답(`impl/TASK-0a.md`·`impl/type-page-fix-targets.json`)은 이미 있다. 확인 7 의 답은 위 알려진 기준 red 여섯으로 「멈추지 않고 이어 감」 으로 고쳐 적는다.
- ADR-0045 6절 원문(앞 워커가 원문이 없어 추정해 두었다): batch 2 의 `apps/web/server/metrics/subtype-tally.ts` 타입은 아래 원문과 칸 이름·널 허용이 다르다. 원문대로 고친다(추정본은 묶음 칸이 `subtype`·`yesRatePercent` 가 `number | null` 이다).
  - `variantOfItemKey(itemKey: string): SubtypeCode | null`: `<system>:<verdict>:<slot>` 에서 system 이 `SUBTYPE_SYSTEM` 이고 verdict 가 `SUBTYPE_CODES` 안이면 verdict, 아니면 null. 이 task 의 스텁은 항상 null.
  - `interface SubtypeTallyItem { itemKey: string; yes: number; no: number; yesRatePercent: number }`
  - `interface SubtypeTallyGroup { variant: SubtypeCode; yes: number; no: number; yesRatePercent: number; items: SubtypeTallyItem[] }`(items 는 itemKey 오름차순)
  - `interface SubtypeTallyResult { period: Period; subtypes: SubtypeTallyGroup[]; unclassified: { yes: number; no: number; yesRatePercent: number | null; items: SubtypeTallyItem[] } }`(subtypes 는 variant 오름차순, 기간 안 행이 없는 코드는 없다. unclassified 는 variantOfItemKey 가 null 인 키의 행이고 행이 없으면 0·0·null·[])
  - `tallyReactionsBySubtype(records: readonly ReactionRecord[], period: Period): SubtypeTallyResult`: from <= reactedAt < to 인 행만, 읽는 칸은 itemKey·value·reactedAt 뿐, 비율은 `Math.round(yes / (yes + no) * 10000) / 100`. `formatSubtypeTally(result): string[]` 는 첫 줄 기간(`formatKst`), 세부형 묶음·unclassified 줄, 끝 JSON 한 줄. 이 task 는 둘 다 스텁이다.
- 이 계획이 ADR 위치와 다르게 정한 것: 유형 페이지 Key 도우미는 ADR 6절이 `apps/web/components/type-pages/ux-key.ts` 라 적었지만 Source 에서 본 실제 파일은 `apps/web/server/type-pages/ux-key.ts` 다(TASK-2 가 쓴다). 확인 1 에서 실제 위치를 적는다.
- 남은 위험: 확인 8개·시험 도움 넷·덤프 스크립트·기준 뽑기·스텁을 한 워커 세션(3600초)에 다 못 끝낼 수 있다. 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다. 공유 그림 sha256 은 글꼴·렌더러 판이 같은 환경에서만 같다. 기준을 뽑은 환경(`platform`·`arch`·Node 판)을 확인 기록에 적는다. 같은 판인데 macOS 와 Linux CI 의 해시가 갈리면 TASK-0d·TASK-3 이 멈추고 사람이 해시 칸 처리를 정한다(ADR-0045 2.5).

### blocked 사유 (2026-11-19)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 워커 머신 Node가 v22.19.0이라 고정 판 22.23.4가 필요한 기준 파일 뽑기(V3)를 할 수 없다. · 세션 d86285b3-3f02-4b8a-b703-8bee6694415b · 기록: ultra_run_one (2026-11-19)

### blocked 사유 (2026-11-19)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 기록은 worktree 의 `.planning/epics/epic-20261116-i2/impl/TASK-0a.md` 와 `impl/type-page-fix-targets.json` 에 있습니다. · 세션 8ba7bf0e-9596-4450-9d3e-41d988e560fc · 기록: ultra_run_one (2026-11-19)

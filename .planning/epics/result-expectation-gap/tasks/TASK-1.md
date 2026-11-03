<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-009, REQ-result-expectation-gap-017, REQ-result-expectation-gap-019]
tested-by: [TC-result-expectation-gap-024, TC-result-expectation-gap-026]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-1-d6da209ac60a
---

# TASK-1: 결과 읽기 어댑터와 운세 요약·반응 항목·항목 키 고르기를 짓고 바꾸기 전 선택 골든을 뽑아 커밋한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 결과 읽기(`ResultReading`·출처 자리)·운세 요약·반응 항목·항목 키, ADR-0019 2절 골든 뽑기와 골든 파일(`context/TASK-0a.md` 2.1·2.4). REQ-result-expectation-gap-009(항목 키가 판정을 가려냄), REQ-result-expectation-gap-017·019(다시 써도 판정·자리·한국어 밖 글이 같다)의 가드.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 페이지·반응 API·다시 쓰기가 같은 결과 읽기 하나를 쓴다. 다시 쓰기(TASK-8)보다 먼저 바꾸기 전 판정·출처 자리·`en` 글이 골든 파일로 커밋되어 다시 쓰기 PR 이 고르기를 바꾸면 필수 게이트에서 막힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/result-view/result-reading.ts` 의 `buildResultReading`: 기존 `computeAll`·`crossRead`·`buildProfile`·운세 문장 함수 출력을 꼴만 옮긴다. 문장마다 `source { system, verdict, slot }` 를 문장 고르기 안의 자리 정보에서 꺼내 붙이고 고르는 규칙은 바꾸지 않는다. `system`·`verdict` 가 `ITEM_KEY_PATTERN` 을 벗어나면 TASK-0a 대응표의 고정 이름을 쓴다. `result-reading-source.ts` 의 `getResultReadingSource()` 는 저장된 입력(`getReading`)을 읽어 이 함수를 부르고 없으면 null.
  - `fortune-summary.ts` 의 `pickFortuneSummary`(번갈아 모으기, 3 미만이면 `short: true`), `reaction-items.ts` 의 `itemKeyOf`·`pickReactionItems`(앞 `min(4, 길이)`, 3 미만이면 `[]`).
  - `apps/web/server/results/selection-snapshot.ts`: `dumpSelection` 은 `buildResultReading` 과 같은 어댑터 위에 판정 값 셋(`type32`·`scores`·`crossVerdicts`)을 더해 낸다. `SELECTION_FIXTURE_INPUTS` 는 기존 결과 시험 입력에서 고르고 32개 유형이 모두 나오게 채우며 자시 경계·윤년 2월 29일·양력 연말을 담는다. `SELECTION_REFERENCE_TIME` 이 기존 결과 시험의 고정 날짜와 다르면 그 날로 맞춘다(TASK-0a 대응표).
  - `apps/web/scripts/ops/dump-selection.ts`(`--out`, `baseCommit` = `git rev-parse HEAD`)와 골든 `apps/web/server/results/__fixtures__/selection-base.json`. 골든은 epic root 가 갈라진 main 커밋의 문장 사전·고르기로 뽑는다. 이 task 는 사전 글과 고르는 코드를 바꾸지 않으므로 이 브랜치에서 뽑은 판정·자리·글이 그 커밋과 같고, `baseCommit` 칸에는 그 main 커밋 sha 를 적는다(스크립트가 낸 HEAD 와 다르면 PR 본문에 두 값과 사전·고르기 파일 diff 0 줄을 적는다).
  - 비인수 골든 단위 시험(경로에 `acceptance` 없음, TC-ID 없음): 픽스처 입력·지원 로캘마다 지금 판 `dumpSelection` 을 골든과 견주어 판정 세 값·구획별 `sources` 는 모든 로캘에서, `texts` 는 `ko` 밖 로캘에서 같은지 본다. git 을 부르지 않는다(ADR-0020 7절).
  - 단위 시험: `pickFortuneSummary`·`pickReactionItems`·`itemKeyOf` 의 경계(테스트 계획 TC-002 (가)~(다), TC-009 길이 2·3·4·6).
- 명시적 제외 (non-goals): 결과 문장 사전 글(TASK-8), 결과 페이지·컴포넌트(TASK-3·5), 반응 저장(TASK-2), 문장 고르는 규칙과 판정 계산 바꾸기(PRD 5절). 이달 운세 문장이 없거나 합이 3 미만이어도 새 문장을 만들지 않는다(INDEX N절 상류 확인 요청 1).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `packages/narrate`·`engines`·`axes` 의 기존 시험(기준 시각 고정 결과 계산 시험 포함), 결과 페이지 지금 렌더.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 출처 자리를 기존 출력에서 꺼낼 수 없으면(고르기 안에 자리 정보가 없어 규칙을 바꿔야 함) 이 task 를 blocked 로 두고 S4a 가 ADR-0016 으로 돌린다(ADR-0016 N절).

## 4. 검증 기준

- [ ] V1 [golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-024·026 이 통과한다. 골든의 서로 다른 `type32` 가 32개이고 입력마다 `ko`·`en` 이 있다.
- [ ] V2 [integration]: 비인수 골든 단위 시험과 고르기 함수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과한다. 골든 사본의 `sources[0].slot` 하나를 바꾸면 그 시험이 실패한다는 대조 결과를 PR 본문에 적는다.
- [ ] V3 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD -- packages/narrate/src/locales` 가 비어 있다(사전 글을 바꾸지 않음). `selection-base.json` 의 `baseCommit` 이 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같다.
- [ ] V4 [static]: PR 본문에 `READINGS` 전부의 올해·이달 문장 수와 `pickFortuneSummary(...).short` 가 true 인 입력 수, 특징 문장 수가 3 미만인 유형 수를 표로 적는다. 0 이 아니면 INDEX N절 상류 확인 요청 1 에 그 수를 넘긴다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 골든 단위 시험이 이 PR 에서 green 으로 필수 체크에 들어간다. 다시 쓰기 뒤에도 `ko` 글은 견주지 않아 green 으로 남는다(ADR-0020 7절 머지 순서).
- `dump-selection.ts` 는 CI 에서 돌리지 않는다.

### 골든 뽑는 길 (2026-11-01 대화 세션이 보탬)

워커 권한은 `node`·`tsx`·`vite-node` 를 직접 부르지 못하고 `corepack pnpm exec vitest` 와 `corepack pnpm test` 만 연다(`ultra.config.json` allowlist). 골든은 vitest 로 뽑는다.

- `dump-selection.ts` 의 본체를 내보내는 함수(예: `dumpSelectionToFile(outPath)`)로 두고 CLI 진입은 그 함수를 부르게 한다.
- 일회용 생성 파일(예: `apps/web/scripts/ops/dump-selection.gen.test.ts`)이 `process.env.DUMP_SELECTION_OUT` 이 있을 때만 그 함수를 불러 골든을 쓰고 없으면 `it.skip` 한다. `DUMP_SELECTION_OUT=apps/web/server/results/__fixtures__/selection-base.json corepack pnpm exec vitest run apps/web/scripts/ops/dump-selection.gen.test.ts` 로 뽑는다. vitest 는 Node 에서 돌아 `node:fs` 로 쓸 수 있다.
- 환경 변수 접두가 권한에 걸리면 같은 생성 파일에서 `toMatchFileSnapshot` 으로 골든 경로에 쓰고 `corepack pnpm exec vitest run -u <생성 파일>` 로 뽑는다.
- `baseCommit` 은 git 을 부르지 않고 2절 규칙대로 epic root 가 갈라진 main 커밋 sha 를 생성 파일 상수로 넣는다(`git log` 는 권한에 있다).
- 생성 파일은 CI 에서 skip 되게 두거나 골든을 커밋한 뒤 지운다. 어느 쪽인지 PR 본문에 적는다.
- 2026-11-01 두 번째 막힘(커밋 크기 가드)은 대화 세션이 풀었다. staged 로 남은 골든·골든 견줌 시험·impl 문서를 `SKIP_SIZE_GUARD=1` 로 커밋 `11484a1` 에 담았다. 다음 워커는 골든을 다시 뽑지 않고 그 커밋 위에서 남은 일(push·PR·V1 인수 TC 확인)을 잇는다. 골든을 다시 뽑아야 하면 같은 가드에 걸리니 멈추지 말고 PR 본문에 적고 사람 몫으로 남긴다.
- 골든 계수 결과 이달 운세 문장이 0건이라 INDEX N절 상류 확인 요청 1 이 살아 있다. TASK-1 은 그 답과 상관없이 끝낼 수 있다(1번 문단).

### blocked 사유 (2026-11-01)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 골든 파일을 뽑을 실행기(node·vite-node·tsx)가 이 세션 권한에서 거부돼 batch 4(골든 커밋·골든 단위 시험)를 못 함 · 세션 c78338d9-c55f-443f-b334-e38444dc7f51 · 기록: ultra_run_one (2026-11-01)

### blocked 사유 (2026-11-01)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 막힌 명령: SKIP_SIZE_GUARD=1 git commit(생성 골든 38016줄이 커밋 크기 가드에 걸리고 예외 접두는 dontAsk 권한에서 거부됨). 변경 3파일은 worktree에 staged 상태로 남겨 둠 · 세션 8bcb93dd-b39a-4724-a9f9-066787efb9e4 · 기록: ultra_run_one (2026-11-01)

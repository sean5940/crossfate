<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: auto-deploy-s6
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-auto-deploy-s6-004, REQ-auto-deploy-s6-005, REQ-auto-deploy-s6-006, REQ-auto-deploy-s6-007]
tested-by: [TC-auto-deploy-s6-008, TC-auto-deploy-s6-009, TC-auto-deploy-s6-010, TC-auto-deploy-s6-011, TC-auto-deploy-s6-012]
decided-by: [ADR-0043]
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 스모크 판정·감시 루프·사전 점검·기록과 리포트 줄·비밀 가리기·AGENTS 규칙 검사를 채우고 AGENTS.md 에 2026-11-18 결정을 적으며 브라우저 스모크 드라이버를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-auto-deploy-s6-004(스모크 판정)·005(감시 상한 판정)·006(사전 점검)·007(저장소 규칙)과 2.7 기록·리포트 줄. 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 배포 차례가 쓰는 순수 함수가 정한 규칙대로 동작하고 AGENTS.md 가 새 규칙을 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 모두 TASK-0a 가 만든 스텁을 채운다.
  - `apps/web/scripts/release/preview-smoke.ts`: `evaluateSmoke`(2.4), `createBrowserSmokeDriver`(Playwright, 기존 `apps/web/scripts/smoke.mjs`·`smoke-lib.mjs` 의 기동·입력 단계를 다시 쓴다. 그 파일들의 인자·출력·표지 동작은 바꾸지 않는다. CI 에서 돌지 않는다).
  - `watch.ts`: `serverErrorRatio`·`watchProduction`(2.6 발췌). `doctor.ts`: `checkDeployCredentials`·`formatDoctor`(2.3). `records.ts`: `onTime`·`migrationSequence`·`formatRecordLine`·`renderReleaseReport`(2.7). `redact.ts`: `redactSecrets`. `agents-rules.ts`: `checkAgentsRules`(공백을 접어 견준다).
  - `AGENTS.md`(저장소 루트): 117행 옛 규칙 문장을 지우고 「2026-11-18 결정」 머리와 `AGENTS_RELEASE_RULES` 네 문장을 글자 그대로 적는다. 112행(되풀이한 문장)을 S6 밖 손 적용 안내로 좁힌다(`context/TASK-1.md` 5절).
  - 비인수 필수 게이트 시험 둘: `apps/web/scripts/release/__tests__/release-records.test.ts`(`release records never contain secrets`), `apps/web/scripts/release/__tests__/release-agents.test.ts`(`agents rules are present`).
- 명시적 제외 (non-goals): `runRelease`·`runMigrateStep`(TASK-2). wrangler 어댑터·CLI·`wrangler.jsonc`·`package.json`(TASK-3). 인수 테스트(QA 소유). 하네스. `AGENTS_RETIRED_RULE`·`AGENTS_RELEASE_RULES` 글자 바꾸기(TASK-0a 값이 정본이다. 바꾸지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/scripts/smoke.mjs`·`smoke-lib.mjs` 와 그 시험(`smoke-lib.test.mjs` 등), AGENTS.md 의 배포 절 나머지 줄(이관 번호·`.env` 규칙 등), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a·0d 머지).
- 외부 자원·결정: ADR-0043 2.3·2.4·2.6·2.7·2.8(`context/TASK-1.md`), 시그니처 `context/TASK-0a.md` 3절. TASK-2 가 이 task 의 함수를 부르므로 이 task 가 먼저 머지된다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).
- [ ] V2 [integration]: `corepack pnpm test test/acceptance/auto-deploy-s6/task1-pure.test.ts test/acceptance/auto-deploy-s6/task1-agents.test.ts` 에서 TC-auto-deploy-s6-008·009·010·011·012 가 각각 통과하고 건너뜀이 0 이다(게이트층 integration. 둘째 명령의 `--exclude` 가 인수 경로를 빼므로 이 명령으로 따로 돌린다).
- [ ] V3 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-records.test.ts apps/web/scripts/release/__tests__/release-agents.test.ts` 가 통과한다. `release records never contain secrets` 는 `CLOUDFLARE_API_TOKEN` 값이 든 글을 `redactSecrets` 가 `[redacted]` 로 바꾸고 `renderReleaseReport`·`formatRecordLine` 에 그 값이 든 사유를 넣어도 `redactSecrets` 를 거친 줄에 값이 없음을 단언한다. `agents rules are present` 는 저장소 루트 AGENTS.md 에 `checkAgentsRules` 가 `{ retiredPresent: false, datePresent: true, missingRules: [] }` 를 낸다는 단언이다.
- [ ] V4: `rg -n "2026-09-25" AGENTS.md` 가 0줄이다. `git diff --stat epic/auto-deploy-s6 -- AGENTS.md apps/web/scripts/smoke.mjs apps/web/scripts/smoke-lib.mjs` 에서 `smoke*.mjs` 가 나오지 않는다(기존 연기 테스트를 고치지 않았다).

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`
- 인수 시험 TC-008~012 는 TASK-0d 가 쓴다. 이 task 는 그 시험을 green 으로 만든다. 인수 시험을 고치지 않는다(QA 소유). 시험이 틀렸다고 보이면 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 2.6 의 「요청 하나의 일시 오류는 상한을 넘지 않는다」 는 `WATCH_MIN_REQUESTS` 6 과 바퀴마다 보는 규칙에서 첫 몇 바퀴 안의 오류 한 건에 맞지 않는다(1/6 이 상한 5% 를 넘는다). 규칙은 ADR 표의 값 그대로 구현한다. 어긋남은 PR 본문에 한 줄 적는다(TC-010 은 그 경우를 단언하지 않는다).
- 남은 위험: AGENTS.md 가 Source 루트 문서라 엔지니어 쓰기 범위에 드는지는 `task_owns_check` 가 계획 단계에서 본다. 막히면 S4b 검증이 `scope_violation` 으로 막으니 그때는 모델이 `owns` 를 조정한다.

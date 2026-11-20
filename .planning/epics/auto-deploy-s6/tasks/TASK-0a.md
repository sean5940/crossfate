<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: done
epic-key: auto-deploy-s6
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0043]
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0043 6절의 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 값(라벨·상수·감시 경로·구매 버튼 키·옛 규칙 문장)과 시험 세계(`createReleaseTestWorld`)는 실제로 채우며 ADR N절 확인 항목을 Source·하네스에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`)가 QA 소유라 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다(INDEX N절). 이 task 는 더하기만 한다.

- 연결되는 brief 능력 (Capability): REQ-auto-deploy-s6-001~007 의 인터페이스(ADR-0043 6절)와 ADR N절 「TASK-0a 확인 항목」.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 와 구현 task 셋이 6절 심볼을 import 해 컴파일할 수 있고 시험 머리 단언이 견줄 값과 시험 세계가 실제로 있다. 하네스 S6 가 이 실행기를 부를 수 있는지와 wrangler 출력 꼴이 기록으로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 심볼별 상태(실제 값·스텁)와 채울 task 는 `context/TASK-0a.md` 4절 표가 정본이다. 시그니처 원문은 같은 파일 3절이다.
  - 새 디렉토리 `apps/web/scripts/release/`: `types.ts`(실제), `doctor.ts`·`preview-smoke.ts`·`watch.ts`·`records.ts`·`redact.ts`·`agents-rules.ts`·`run.ts`·`cloudflare-target.ts`·`cli.ts`(상수는 실제 값, 함수는 타입 기본값을 돌려주는 스텁. 던지지 않는다).
  - 실제로 채운다(`plan-qa-07`: 두 구현 task 이상의 TC 가 함께 쓰는 값): `RELEASE_STEP_LABELS_KO`·`RELEASE_OUTCOME_LABELS_KO`, `SMOKE_CHECK_LABELS_KO`, `CHECKOUT_PURCHASE_BUTTON_KEY`, `WATCH_*` 상수 넷과 `WATCH_PATHS`, `ON_TIME_LIMIT_SECONDS`, `SECRET_ENV_NAMES`, `REQUIRED_BUILD_ENV`, `AGENTS_RULES_DECIDED_ON`·`AGENTS_RETIRED_RULE`·`AGENTS_RELEASE_RULES`.
    - `AGENTS_RETIRED_RULE` 은 지금 AGENTS.md 「배포」 절의 2026-09-25 규칙 문장(`context/TASK-0a.md` 5절, 117행)을 글자 그대로 옮긴다. AGENTS.md 자체는 고치지 않는다(TASK-1).
    - `CHECKOUT_PURCHASE_BUTTON_KEY`·`REQUIRED_BUILD_ENV`·`WATCH_PATHS` 는 5절 확인 (마)(바)(사)로 정한다. 모르면 지어내지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
  - `apps/web/release.config.json`: `productionOrigin` 은 `https://crossfate.app`, `previewEnv` 는 `preview`, 나머지는 `context/TASK-0a.md` 4절 표의 값(운영자가 채울 자리 표시 문자열 포함)으로 둔다.
  - 시험 진입점 `apps/web/test-support/release.ts`: `createReleaseTestWorld` 를 6절 그대로 **실제로 구현한다**(모든 인수 TC 가 쓴다). 포트 호출·`sleep` 마다 대역 시계가 앞으로 가서 단계 시각이 늘 커진다. `rewinds()` 는 늘 0 이다(ReleaseTarget 에 되감기가 없다). `FakeReleaseTarget.calls()` 는 `{ method, stage, at }` 를 호출 순서로 낸다. 운영 반영 뒤 활성 배포는 `{ versionId, commit: 병합 커밋 }` 이고 `activate(versionId)` 는 앞 배포로 돌린다. 감시 `prodStatus(path, round)` 의 `round` 는 그 경로 요청의 0부터 센 번호다. `Clock` 은 `rg "interface Clock"` 으로 찾은 ADR-0001 의 것을 import 한다.
  - 비인수 필수 게이트 시험 하나: `apps/web/scripts/release/__tests__/release-world.test.ts`. 시험 세계 단언(V2)이 든다.
- 명시적 제외 (non-goals): 인수 테스트(TASK-0d, QA 소유 경로). 순수 함수·AGENTS.md(TASK-1), `runRelease`(TASK-2), wrangler 어댑터·CLI·빌드 진입·`wrangler.jsonc`(TASK-3). `ultra.config.json`·CI workflow. 하네스(`~/.ai-config`) 고치기. 원격(Cloudflare·운영 D1)을 건드리는 모든 명령.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 다섯 명령, 기존 `apps/web/scripts/ops/**`, `apps/web/package.json` 의 기존 스크립트(이 task 는 스크립트를 더하지 않는다).

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0043 2.1·6절·N절 「TASK-0a 확인 항목」(`context/TASK-0a.md`). 확인한 값은 `impl/TASK-0a.md` 와 PR 본문에 적는다(이 task 는 Product ADR 을 쓰지 못한다). (가)에서 하네스 S6 가 Source 진입점을 부를 자리가 없다고 나오면 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX 사람 대기).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/auto-deploy-s6 -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-world.test.ts` 가 통과하고 건너뜀이 0 이다. 그 파일이 다음을 단언한다. 라벨 표(`RELEASE_STEP_LABELS_KO` 아홉·`RELEASE_OUTCOME_LABELS_KO` 넷·`SMOKE_CHECK_LABELS_KO` 넷)가 6절 글자와 같다. `WATCH_WINDOW_MS` 600000·`WATCH_INTERVAL_MS` 30000·`WATCH_MAX_5XX_RATIO` 0.05·`WATCH_MIN_REQUESTS` 6 이고 `WATCH_PATHS` 가 `/` 를 담은 셋 이상이다. `ON_TIME_LIMIT_SECONDS` 600, `SECRET_ENV_NAMES` `['CLOUDFLARE_API_TOKEN']`, `AGENTS_RULES_DECIDED_ON` `2026-11-18`, `AGENTS_RELEASE_RULES` 네 문장이 `context/TASK-0a.md` 3절 글자와 같고 `AGENTS_RETIRED_RULE` 이 빈 글이 아니다(AGENTS.md 안에 있는지는 보지 않는다. TASK-1 이 그 문장을 지운다). `createReleaseTestWorld()` 가 기본 옵션으로 `activeDeployment()` 가 `{ commit: 'before' }`, `listPendingMigrations('production')` 가 `[]` 이고 `rewinds()` 0 이다. `applyMigrations('production')` 뒤 미적용 이관이 줄고 `failMigration` 을 주면 거기서 멈춘다. `failRewindPoint` 면 `recordRewindPoint()` 가 throw 한다. `promote('c')` 뒤 `activate(앞 versionId)` 가 활성 배포를 앞 판으로 돌린다. 호출 기록 `at` 이 줄지 않는다.
- [ ] V3: ADR-0043 6절이 적은 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 `context/TASK-0a.md` 4절 표 차례로 심볼과 상태(실제 값·스텁)를 한 줄씩 적는다. 스텁이 던지지 않는다.
- [ ] V4: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 (가)~(자) 각각의 답이 한 줄씩 있다. (아)의 옛 규칙 문장은 AGENTS.md 에서 글자 그대로 옮긴다. 무인 권한으로 볼 수 없는 항목은 「확인 못함」 과 막힌 명령·까닭을 적은 줄이면 충족이다. 단 (가)가 「S6 가 부를 자리 없음」 이면 3절대로 멈춘다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/integrations.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절). 이 task 의 `authors` 는 비었다.
- 시험 세계를 이 task 가 실제로 채우는 까닭: TC-001~007 이 모두 `createReleaseTestWorld` 를 쓴다. 한 구현 task 에 두면 다른 task 가 그 task 에 매인다. 시험 세계만으로 green 이 되는 인수 TC 는 없다(`runRelease` 가 스텁이다).
- 남은 위험: wrangler 판의 명령·출력 꼴을 실제로 못 보면(원격 금지) TASK-3 이 `--help` 와 고정 출력 시험으로만 맞춘다. 그 한계를 (라)에 적는다.

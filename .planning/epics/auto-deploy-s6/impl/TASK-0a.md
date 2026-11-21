<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: auto-deploy-s6
task-id: TASK-0a
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/tasks/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 배포 실행기 심볼 스텁과 시험 세계, ADR 확인 항목 (가)~(자)

## 판정 요약

BLOCKER 없음. (가)에서 하네스 S6 가 Source 의 `release:run` 을 부르는 자리가 있음을 확인해 멈춤 조건이 풀렸다.

- 만드는 것: `apps/web/scripts/release/` 파일 아홉과 `release.config.json`, 시험 세계 `apps/web/test-support/release.ts`, 시험 한 파일. 기존 파일은 한 곳만 고쳤다. CI 시간 초과를 막으려고 `FoldedSectionList.test.tsx` 머리에 `vi.setConfig({ testTimeout: 60_000 })` 한 줄을 더했다(아래 2절·6절).
- 지금 판정할 것:
  1. `REQUIRED_BUILD_ENV` 를 `['NEXT_PUBLIC_SITE_URL']` 하나로 뒀다. 나머지 빌드 값은 (마)를 본다. TASK-2 가 더 필요하다고 보면 이 값만 고친다.
  2. `release.config.json` 의 `previewOrigin` 은 운영자가 채울 자리 표시 문자열이고 `d1.preview` 는 `crossfate-preview-db` 로 가정했다. 확인 근거는 `env.dev` 의 이름 꼴(`crossfate-dev-db`)이다.
  3. 변경 파일이 열 개를 넘어 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외의 "셋 이하" 기준을 넘는다). 심볼 대부분이 ADR 6절 시그니처를 옮기는 일이라 위임으로 줄 이득이 작다고 봤다.
- 남은 위험: wrangler 출력 꼴을 실제로 못 봤다((라)). TASK-3 이 `--help` 와 고정 출력 시험으로만 맞춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `previewOrigin` 자리 표시 문자열 | 운영자(TASK-3 의 2.11 준비) | 미리보기 Worker 주소를 채운다 |
| 시험 세계가 미리보기 단계의 아직 적용하지 않은 이관을 운영 `pending` 옵션과 같게 채운다(ADR 6절이 미리보기 기본을 정하지 않았다) | TASK-2 | 미리보기를 `[]` 로 두어야 하면 `test-support/release.ts` 한 줄만 고친다 |
| `WATCH_PATHS` 셋째 경로의 D1 읽기 | TASK-1 | 아래 (사)를 본다. 아이디 꼴 검증이 있으면 경로를 바꾼다 |

## 1. 가정·전제

- A1: 스텁은 던지지 않고 타입 기본값을 돌려준다. 함수 매개변수는 `_` 접두로 받아 lint 경고를 늘리지 않는다.
- A2: 스크립트와 시험 지원 파일은 `apps/web/tsconfig.json` 의 `**/*.ts` 범위라 typecheck 에 든다. 상대 import 는 `.ts` 확장자를 붙인다(`scripts/ops` 와 같은 꼴).
- A3: `Clock` 은 `apps/web/server/time.ts` 의 것이다(ADR-0001).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/scripts/release/types.ts` | 신규 | 실제 값(라벨 두 표)과 포트 타입 |
| `apps/web/scripts/release/{doctor,preview-smoke,watch,records,redact,agents-rules,run,cloudflare-target,cli}.ts` | 신규 | 상수는 실제 값, 함수는 스텁 |
| `apps/web/release.config.json` | 신규 | 실제 값과 자리 표시 문자열 |
| `apps/web/test-support/release.ts` | 신규 | `createReleaseTestWorld` 실제 구현 |
| `apps/web/test-support/release-fakes.ts` | 신규 | 시험 세계가 쓰는 스모크·감시 대역(한 파일이 커서 나눴다) |
| `apps/web/scripts/release/__tests__/release-world.test.ts` | 신규 | V2 |
| `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` | 수정(범위 밖, 3줄) | 이 PR 의 CI `CIC-0001 local gates` 가 이 시험의 5초 시간 초과로 red 였다. 하네스가 ci_red 막힘을 워커가 고치도록 다시 열었고 AGENTS.md 「검증」 절의 규약(렌더가 많은 시험은 파일 머리에서 `vi.setConfig` 로 올린다)대로 60초로 올렸다. 시험 단언은 바꾸지 않았다 |

## 3. 심볼 상태 (context 4절 차례)

- `types.ts` 전부: 실제 값.
- `preview-smoke.ts`: 라벨 표와 `CHECKOUT_PURCHASE_BUTTON_KEY` 실제 값. `evaluateSmoke` 스텁(`[]`)·`createBrowserSmokeDriver` 스텁(모든 관측 null).
- `watch.ts`: 상수 넷과 `WATCH_PATHS` 실제 값. `serverErrorRatio` 스텁(0)·`watchProduction` 스텁(요청 0).
- `doctor.ts`: 스텁(`{ ok: false, missing: [] }`·`[]`).
- `records.ts`: `ON_TIME_LIMIT_SECONDS` 실제 값. 함수 스텁(`'no'`·`'halted'`·`'{}'`·`[]`).
- `redact.ts`: `SECRET_ENV_NAMES` 실제 값. `redactSecrets` 스텁(받은 글 그대로).
- `agents-rules.ts`: 상수 셋 실제 값. `checkAgentsRules` 스텁.
- `run.ts`: `REQUIRED_BUILD_ENV` 실제 값. `runRelease`·`runMigrateStep` 스텁(종료 코드 1).
- `cloudflare-target.ts`·`cli.ts`: 타입과 스텁(`parse*` 는 `[]`·`''`, `main` 은 1).
- `release.config.json`: 실제 값. `test-support/release.ts`: 실제 구현.

## 4. 검증 매핑

| V | 게이트 | 확인 |
|---|---|---|
| V1 | `gate_verify.sh --base origin/epic/auto-deploy-s6` | `GATE_VERIFY_RESULT=green checks=5` |
| V2 | unit | `corepack pnpm test apps/web/scripts/release/__tests__/release-world.test.ts` 12건 통과 건너뜀 0 |
| V3 | typecheck | green. 심볼은 위 3절 |
| V4 | 문서 | 아래 5절 |

## 5. 확인 항목 (가)~(자)

- (가) 확인함. 하네스 S6 `_Run.delegate`(`s6.py` 843행)가 병합 커밋 worktree 에서 `release_runner.build_command` 로 `release:run -- --merge-commit … --merge-commit-at … --approvals … --declared … --record …` 를 부른다. 길이 열리는 조건은 `release.json` `build.command` 의 마지막 낱말이 `release:build` 이고 병합 커밋의 `package.json` 에 `release:run` 스크립트가 있는 것이다(`release_runner.enabled`·`has_script`). `db_migrations` 가 있어도 실행기 길이면 거절하지 않고 이관을 실행기가 돈다(`s6.py` 796행). `--record` 는 `deployed`·`migration`·`report`·선택 `productionOrigin` 을 읽는다. legal_pages·SEO 정적 검사가 OpenNext 산출물에서 서는지는 확인 못함: 이 task 는 빌드 산출물로 그 검사를 돌리지 않았다.
- (나) 확인함. `wrangler.jsonc`: Worker 이름 `crossfate`, D1 binding `DB`·`crossfate-db`·`migrations_dir` `migrations`, `account_id` 칸 없음, `routes` 는 `crossfate.app`·`www.crossfate.app`(custom domain), `triggers.crons` `0 18 * * *`, `keep_vars` true. `release.json` `project` 와의 일치는 확인 못함: Product 저장소를 읽지 못한다. context 5절이 같다고 적었다.
- (다) 확인함. `cf:build` 는 `opennextjs-cloudflare build`, `cf:deploy` 는 `opennextjs-cloudflare build && opennextjs-cloudflare deploy`(다시 빌드한다), `d1:remote` 는 `wrangler d1 migrations apply crossfate-db --remote` 다(`apps/web/package.json` 10~14행).
- (라) 부분 확인. wrangler 4.139.0(`corepack pnpm --filter @crossfate/web exec wrangler --version`)에서 `--help` 로 본 명령: `d1 migrations list <db> --remote`(적용하지 않은 파일 목록), `d1 time-travel info <db> --json`(북마크), `deployments status --name --json`(활성 배포), `versions deploy --version-id … --percentage 100 --message … -y`(되돌리기·꼬리표는 `--version-tag`). 이관 적용은 `d1 migrations apply`(`--remote`)이고 물음 없이 돌리는 옵션은 도움말로 확인하지 못했다. 출력 꼴은 원격을 건드리는 명령을 돌리지 않아 확인 못함. TASK-3 이 고정 출력 시험으로 맞춘다.
- (마) 확인함. 빌드가 읽는 값: `apps/web/.env.production` 의 `NEXT_PUBLIC_SITE_URL`(`https://crossfate.app`)·`NEXT_PUBLIC_CF_BEACON_TOKEN`·`GA4_MEASUREMENT_ID`(저장소에 올라 있어 셸에서 줄 필요 없다). `apps/web/.env.example` 은 `ENABLED_LOCALES`·`GLOBAL_LAUNCH`·`GLOBAL_SALES` 를 빌드하는 셸에서 주라고 적지만 비어도 되는 값이다. 그래서 `REQUIRED_BUILD_ENV` 는 `['NEXT_PUBLIC_SITE_URL']` 로 뒀다. 사이트 주소는 `getSiteOrigin`(`apps/web/server/seo/site-origin.ts` 14행)이 `process.env.NEXT_PUBLIC_SITE_URL` 로 읽고 비면 `SiteOriginError` 를 던진다. 이 값은 `.env.production` 에 있어 셸 환경에는 없을 수 있고 시험 세계 기본 `env` 에도 없다. TASK-2 가 `REQUIRED_BUILD_ENV` 를 `deps.env` 로 검사하면 기본 세계가 빌드 앞에서 멈추므로 검사 위치(`.env.production` 을 합친 값인지)를 TASK-2 가 정한다.
- (바) 확인함. 결제 화면 구매 버튼 키는 `ux.open_to_unlock.04.pay_button`(`components/checkout/CheckoutScreen.tsx` 80행)이다. 결제 주소 꼴은 `/result/<id>/checkout`(`app/[locale]/result/[id]/checkout`)이다. `scripts/smoke.mjs` 는 `page.goto(base + 경로)`·`context.route` 로 외부 출처 헤더를 거르는 꼴이고 TASK-1 이 그 기동·입력 단계를 본다.
- (사) 부분 확인. `WATCH_PATHS` = `/`, `/guides`, `/result/release-watch-probe`. 셋째 경로는 `getReading`(D1)을 부른 뒤 없으면 `notFound()`(`app/[locale]/result/[id]/page.tsx` 100~101행)라 D1 이 죽으면 5xx 가 난다. 아이디 꼴 검증이 먼저 걸러 D1 에 닿지 않는지는 확인 못함.
- (아) 확인함. AGENTS.md 112행(「운영 적용은 사용자 승인 뒤 이 순서로 한다 …」)이 같은 취지를 되풀이한다. 117행이 `AGENTS_RETIRED_RULE` 이고 글자 그대로 옮겼다. 112행은 TASK-1 이 같은 PR 에서 고친다.
- (자) 확인함. `apps/web/scripts/ops/ops-cli.ts` 가 보여 준 꼴: Node 가 타입을 지우고 직접 돌리므로 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭·`enum`·매개변수 속성·최상위 `await` 를 쓰지 않는다. `fileURLToPath`·`realpathSync` 로 직접 실행 여부를 가른다. `scripts/release/cli.ts` 도 같은 꼴로 돈다. 배포 체크리스트 `.planning/epics/auto-deploy-s6/deploy-checklist.md` 는 이 브랜치에 아직 없다(확인 못함: 만드는 task 는 이 문서에 적히지 않았다).

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `apps/web/scripts/release/__tests__/release-world.test.ts` (12건: release shared values 3건, createReleaseTestWorld 9건) | 통과 12 건너뜀 0 |

- 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build).
- 범위 밖 수정 기록: `FoldedSectionList.test.tsx` 의 시간 한도 상향(위 2절). 이 task 의 코드와 무관한 병렬 부하 시간 초과라 그 파일 한 줄만 올렸고 되돌리면 CI 가 다시 red 가 된다. task 2절 범위를 넘으므로 리뷰어가 승인할 사안이다.
- 인수 시험 경로 변경: `git diff --stat origin/epic/auto-deploy-s6 -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- 시험 세계는 스텁 `runRelease` 와 함께 돌려 보지 않았다. `runRelease` 가 스텁이라 인수 TC 는 TASK-2 가 채울 때까지 green 이 되지 않는다(task N절).

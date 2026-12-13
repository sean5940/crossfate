<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0064, UXDR-0059]
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0a.md
related:
  - .planning/epics/ko-omikuji-2026-11/tasks/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0064 확인 항목을 답하고 6절 새 심볼을 스텁으로 둔다

## 1. 목적

진입 웨이브의 첫 task 다. 화면과 응답은 바꾸지 않는다. Source 를 읽어야 아는 사실(ADR-0064 N절 확인 1~5와 2.3 의 앱 쪽 원인)을 답해 뒤 task 가 쓰게 한다. 6절 새 심볼을 스텁으로 두어 인수 시험(TASK-0d)이 import 오류가 아니라 assertion 으로 red 가 되게 한다.

- 연결되는 brief 능력 (Capability): ADR-0064 6절 시그니처와 N절 확인 항목. 사본은 `context/TASK-0a.md` 3·4절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 가 6절 심볼을 import 해 시험을 쓸 수 있다. 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - batch 1 (아무것도 고치기 전): 확인 1~6 을 코드를 읽고 답한다(`context/TASK-0a.md` 4절). 답과 고른 기본 갈래(같은 파일 5절)를 `.planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0a.md` 「확인 기록」 에 한 줄씩 적는다.
  - batch 2 (스텁): 새 파일 `apps/web/server/seo/indexability.ts`, `apps/web/scripts/release/site-verification-check.ts`, `apps/web/scripts/ops/seo-index-check.ts`. `apps/web/server/seo/verification.ts` 에 `siteVerificationValues` 를 더한다. 실제·스텁 구분은 `context/TASK-0a.md` 6절 표대로다. `scripts/` 아래 두 파일은 `@/` 별칭 대신 상대 경로로 import 한다(같은 폴더 `measurement-id-check.ts`·`seo-records-check.ts` 와 같은 꼴. `node` 로 바로 돈다).
  - batch 3 (export 시험): `apps/web/test-support/__tests__/adr-0064-exports.test.ts`(선례 `adr-0055-exports.test.ts` 가 있으면 그 꼴). 6절 새 심볼이 export 되고 함수인지·`NOINDEX_ROBOTS` 값이 `{ index: false, follow: true }` 인지만 본다. 스텁의 반환값을 단언하지 않는다.
- 명시적 제외 (non-goals): 페이지 metadata 에 `NOINDEX_ROBOTS` 달기, `build.mjs`·`run.ts`(`REQUIRED_BUILD_ENV`)·`measurement-id-check.ts`(`ReleaseBuildEnvError`)·`seo-records-check.ts` 변경, 6절 필수 게이트 시험 셋(모두 TASK-1). `integration_test/acceptance/`·`test/acceptance/`(QA 소유, TASK-0d). `.github/`. `ultra.config.json`. `.planning/epics/seo-geo-aeo/ops-log.md`(운영자 몫). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 사이트맵·robots.txt·첫 화면 렌더와 소유 확인 `<meta>`(`siteVerificationMetadata`), 운영 빌드 `release:build`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0064 6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node(`.nvmrc`).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`~/.ai-config/rust-bin/aic-gate-verify run`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다. 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 `--exclude '**/acceptance/**'` 가 같은 일을 한다(`plan-infra-07`, `.github/workflows/ci.yml` 49행).
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__/adr-0064-exports.test.ts` 가 통과하고 건너뜀이 0 이다. PR 본문에 6절 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. 상태가 `context/TASK-0a.md` 6절 표와 같다.
- [ ] V3: 응답과 빌드가 그대로다. `git diff --stat epic/ko-omikuji-2026-11-i2-redo...HEAD -- apps/web/app apps/web/components apps/web/scripts/release/build.mjs apps/web/scripts/release/run.ts apps/web/scripts/release/measurement-id-check.ts apps/web/scripts/ops/seo-records-check.ts apps/web/server/seo/sitemap-entries.ts apps/web/server/seo/robots-rules.ts` 출력이 비어 있다. `git grep -n "NOINDEX_ROBOTS" -- apps/web/app` 출력이 비어 있다(아직 어느 페이지도 달지 않는다).
- [ ] V4: `.planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0a.md` 「확인 기록」 에 확인 1~6 의 답이 한 줄씩 있고 줄마다 근거 파일 경로(와 줄 번호)가 있다. 확인 1 은 경로마다 등록표에 있는지·지금 robots metadata 값·이 증분에서 `NOINDEX_ROBOTS` 를 달 대상인지를 표로 적는다. 확인 1·2·5·6 은 답에 따라 고른 기본 갈래(`context/TASK-0a.md` 5절)를 함께 적는다.
- [ ] V5: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/ko-omikuji-2026-11-i2-redo...HEAD` 가 `apps/web/server/seo/indexability.ts`·`apps/web/server/seo/verification.ts`·`apps/web/scripts/release/site-verification-check.ts`·`apps/web/scripts/ops/seo-index-check.ts`·`apps/web/test-support/__tests__/adr-0064-exports.test.ts`·`.planning/epics/ko-omikuji-2026-11-i2-redo/impl/` 아래만 낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 확인 답이 ADR 전제와 달라도 멈추지 않는다. `context/TASK-0a.md` 5절의 기본 갈래를 고르고 「판정 요약」 에 근거 절(ADR-0064 N절 확인 항목 번호)과 함께 적는다. 뒤 task 가 그 기록을 읽는다.
- 확인 1 은 한국어 첫 화면 렌더 HTML 을 시험 안에서 만들어 뽑아도 되고 `HomeDashboard`·바닥·해설 묶음 코드의 `href` 를 읽어 모아도 된다. 어느 방법을 썼는지 적는다. 서버를 띄울 필요는 없다.
- 스텁 `checkHomeVerification` 은 빈 배열이 아니라 `[{ url: '', reason: 'verification' }]` 를 돌려준다. 지금 첫 화면이 이미 두 `<meta>` 를 내므로 빈 배열 스텁이면 TC-006 이 처음부터 green 이 된다. 테스트 계획은 TC-006 에 `baseline: green` 을 달지 않았으므로 red-first 를 지키려고 문제 하나를 내는 스텁으로 둔다(INDEX N절 상류 확인 요청 2).
- 남은 위험: 인수 시험 파일(루트 `integration_test/`)은 `tsconfig` 참조 밖이라 CIC-0001 `typecheck` 가 보지 않는다. 6절 이름과 다르게 export 하면 TASK-0d 시험이 런타임 import 오류로 red 가 되어 red-first 판정(assertion 실패)이 깨진다. V2 가 이름을 본다.

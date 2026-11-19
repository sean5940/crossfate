<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: auto-deploy-s6
task-id: TASK-3
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-auto-deploy-s6-001, REQ-auto-deploy-s6-002]
tested-by: [TC-auto-deploy-s6-013, TC-auto-deploy-s6-014]
decided-by: [ADR-0043]
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/context/TASK-3.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: wrangler 위의 실제 배포 대상 `createCloudflareReleaseTarget` 과 명령줄 진입(`release:run`·`release:doctor`·`release:migrate`)·`release:build`·미리보기 Worker 환경 `env.preview` 와 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-auto-deploy-s6-001(S6 가 부르는 이음매 한 줄)과 002(되감기 지점·이관 적용을 wrangler 로 하는 어댑터). 원문 사본은 `context/TASK-3.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 운영자가 미리보기 D1 값을 채우고 S6 가 `release:run` 을 부르면 실제 Cloudflare 위에서 같은 차례가 돈다. 이 task 의 코드는 CI 에서 어떤 원격에도 닿지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/scripts/release/cloudflare-target.ts`: `createCloudflareReleaseTarget`·`parsePendingMigrations`·`parseBookmark`(`CommandRunner` 주입, 시험은 고정 출력). 운영 반영은 빌드 없는 `opennextjs-cloudflare deploy`, 이관은 `CI=true` 로 `wrangler d1 migrations apply`, 되감기 메서드는 없다. `parseBookmark` 는 북마크가 없으면 throw.
  - `apps/web/scripts/release/cli.ts`: `run`·`doctor`·`migrate`(6절 인자·종료 코드·`--record` JSON). `apps/web/scripts/ops/` 의 실행 꼴(`node-entry`·`alias-hook.mjs`)을 따른다. stdin 을 읽지 않는다. 실제 `CommandRunner`·시계·`createBrowserSmokeDriver` 를 이으며 `release.config.json` 을 읽는다.
  - `apps/web/package.json`: 스크립트 `release:build`·`release:run`·`release:doctor`·`release:migrate` 를 더한다. 기존 스크립트는 바꾸지 않는다. `release:build` 는 의존 없는 진입 스크립트(예: `scripts/release/build.mjs`)가 `corepack pnpm install --frozen-lockfile --prefer-offline` 뒤 `cf:build` 를 돈다(2.9). 사이트 주소 변수가 비면 `SDLC_SITE_URL` 로 채운다.
  - `apps/web/wrangler.jsonc`: `env.preview` 를 더한다(`context/TASK-3.md` 1절 S4a 주. 운영 설정 칸은 바꾸지 않는다).
  - `.planning/epics/auto-deploy-s6/deploy-checklist.md`: 준비 네 줄과 첫 자동 배포 확인 줄(`context/TASK-3.md` 4절 S4a 주).
  - 비인수 필수 게이트 시험 하나: `apps/web/scripts/release/__tests__/release-target.test.ts`(`cloudflare target parses pending migrations and bookmark`). 고정 출력으로 두 파서와 대역 `CommandRunner` 가 받은 명령 줄(운영 반영에 `build` 가 없다, 이관에 `--remote`, 되감기 명령 0)을 단언한다.
- 명시적 제외 (non-goals): 원격 명령 실행(`wrangler`·`opennextjs-cloudflare deploy` 를 직접 돌리지 않는다). 시험·인수 테스트에서 실제 target 이나 브라우저 부르기. 차례 로직(TASK-2). 미리보기 D1 만들기·시크릿 넣기·API 토큰 권한(2.11 준비, 운영자 몫). 기존 `cf:deploy`·`d1:remote` 바꾸기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 운영 `wrangler.jsonc` 칸 전부, `package.json` 기존 스크립트, 기존 결제 화면·GA4 이벤트(TC-013), CIC-0001 다섯 명령(특히 `corepack pnpm build`: `scripts/release/` 가 운영 번들에 들지 않아야 한다).

## 3. 의존성

- 선행 task: TASK-0m. TASK-1·TASK-2 에는 기대지 않는다(TASK-0a 스텁 타입만 import).
- 외부 자원·결정: ADR-0043 2.1·2.4·2.5·2.6·2.9·2.11(`context/TASK-3.md`). 미리보기 D1 id·미리보기 주소는 운영자가 채운다(2.11 준비 2). 비어 있는 동안 S6 첫 실행은 미리보기 단계에서 멈추고 그것이 안전한 쪽이다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 다섯째 `corepack pnpm build` 가 `apps/web/scripts/release/` 를 번들에 넣지 않는다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` 의 TC-auto-deploy-s6-013 이 통과한다(baseline green 이라 이 PR 전후 모두 통과. 이 task 가 결제 화면·GA4 를 바꾸지 않았다는 확인이다).
- [ ] V3 [unit]: `corepack pnpm test apps/web/scripts/release/__tests__/release-target.test.ts` 가 통과하고 건너뜀이 0 이다. `rg -n "time-travel restore|timeTravel.*restore" apps/web/scripts/release` 가 0줄이다(되감기 명령이 없다).
- [ ] V4 [device]: TC-auto-deploy-s6-014(device_manual, `phase: post_deploy`)는 운영 배포 뒤 S5 서명이다. 이 PR 에서는 `apps/web/package.json` 의 `release:run` 스크립트가 `scripts/release/cli.ts` 를 가리키는지(`rg -n "release:run" apps/web/package.json`)와 `deploy-checklist.md` 에 준비 네 줄이 `미확인` 으로 있는지만 본다.
- [ ] V5: `git diff epic/auto-deploy-s6 -- apps/web/wrangler.jsonc` 의 변경이 `env.preview` 추가뿐이고 운영 칸(`d1_databases`·`routes`·`triggers`·`name`·`limits`·`env.dev`)이 그대로다. PR 본문에 `env.preview` 의 자리 표시 값 목록(운영자가 채울 것)을 적는다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/integrations.md`
- 이 task 의 `tested-by` 는 TC-013(회귀, baseline green)과 TC-014(device_manual 서명)다. 실제 Cloudflare 위 동작은 CI 로 볼 수 없어 TASK-0a 확인 (라)와 첫 자동 배포 뒤 TC-014 가 본다.
- 웹 venture 기본 task 셋(SEO 파일·지표 동의 배너·바닥 법적 링크)을 두지 않은 까닭은 INDEX N절을 본다.
- 남은 위험: wrangler 출력 꼴을 고정 출력으로만 맞춘 파서가 실제 판의 출력과 다르면 첫 자동 배포가 미리보기·이관 단계에서 멈춘다(안전한 쪽). 그때는 `parse*` 를 고치는 새 병합으로 맞춘다.
